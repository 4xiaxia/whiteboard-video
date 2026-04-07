import React, { useEffect, useRef } from "react";
import {
  AbsoluteFill, Audio, Img, Sequence, staticFile,
  useCurrentFrame, interpolate, spring, useVideoConfig,
} from "remotion";
import rough from "roughjs";
import "@fontsource/zcool-kuaile";

// ========== Design Tokens ==========
const C = {
  bg: "#F5F5F0", grid: "#E0DDD5",
  pink: { bg: "#FDE8E8", border: "#E8A0A0" },
  blue: { bg: "#E0EEFF", border: "#8BB8E8" },
  yellow: { bg: "#FFF5E0", border: "#E8C878" },
  dark: { bg: "#2D3748", border: "#1A202C" },
  title: "#2D3748", body: "#4A5568", accent: "#C05050",
  white: "#FFFFFF", arrow: "#6B7280",
};
const F = "'ZCOOL KuaiLe', sans-serif";
const FPS = 30;

// ========== Durations ==========
const COVER_SEC = 0.5;
const coverFrames = COVER_SEC * FPS;
const dur = [10.8, 16.3, 12.4, 15.4, 13.8];
const PAD = 0.3;
const frames = dur.map(d => Math.ceil((d + PAD) * FPS));

// ========== Helpers ==========
const Grid: React.FC = () => {
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= 1080; x += 100)
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={1920} stroke={C.grid} strokeWidth={0.5} />);
  for (let y = 0; y <= 1920; y += 100)
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke={C.grid} strokeWidth={0.5} />);
  return <svg width={1080} height={1920} style={{ position: "absolute" }}>{lines}</svg>;
};

const Fade: React.FC<{ delay?: number; children: React.ReactNode }> = ({ delay = 0, children }) => {
  const f = useCurrentFrame();
  const d = delay * FPS;
  const o = interpolate(f, [d, d + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const y = interpolate(f, [d, d + 12], [40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return <div style={{ opacity: o, transform: `translateY(${y}px)` }}>{children}</div>;
};

const Pop: React.FC<{ delay?: number; children: React.ReactNode }> = ({ delay = 0, children }) => {
  const f = useCurrentFrame();
  const d = Math.floor(delay * FPS);
  const s = spring({ frame: f - d, fps: FPS, config: { stiffness: 120, damping: 14 } });
  return <div style={{ transform: `scale(${f < d ? 0 : s})`, transformOrigin: "center" }}>{children}</div>;
};

// Collapse: standing blocks → swap to fallen blocks image
const CollapseSwap: React.FC<{ trigger: number; standing: string; fallen: string; x: number; y: number; size: number }> =
  ({ trigger, standing, fallen, x, y, size }) => {
  const f = useCurrentFrame();
  const t = trigger * FPS;
  const elapsed = f - t;

  if (f < t) {
    // Before trigger: show standing
    return <A src={standing} x={x} y={y} size={size} />;
  }

  // Shake phase (0-15 frames)
  if (elapsed < 15) {
    const shake = Math.sin(elapsed * 3) * (8 + elapsed * 0.5);
    return <div style={{ transform: `translateX(${shake}px)` }}>
      <A src={standing} x={x} y={y} size={size} />
    </div>;
  }

  // Swap to fallen + scatter pieces
  const scatterProgress = interpolate(elapsed, [15, 40], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "relative" }}>
      {/* Fallen blocks with bounce */}
      <div style={{
        transform: `translateY(${scatterProgress * 30}px)`,
        opacity: interpolate(elapsed, [15, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      }}>
        <A src={fallen} x={x} y={y} size={size} />
      </div>
    </div>
  );
};

const Box: React.FC<{
  x: number; y: number; w: number; h: number;
  fill: string; stroke: string; dash?: boolean; seed?: number;
}> = ({ x, y, w, h, fill, stroke, dash, seed = 42 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !ref.current) return;
    c.clearRect(0, 0, w, h);
    rough.canvas(ref.current).rectangle(8, 8, w - 16, h - 16, {
      fill, fillStyle: "solid", stroke, strokeWidth: 2.5,
      roughness: 1.5, bowing: 1, seed,
      strokeLineDash: dash ? [8, 4] : undefined,
    });
  }, [w, h, fill, stroke, dash, seed]);
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: x, top: y }} />;
};

const Arrow: React.FC<{ x: number; y: number; w: number; h: number; seed?: number }> = ({ x, y, w, h, seed = 500 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !ref.current) return;
    c.clearRect(0, 0, w, h);
    const rc = rough.canvas(ref.current);
    const cx = w / 2;
    rc.rectangle(cx - w * 0.17, 4, w * 0.34, h * 0.5, {
      fill: C.arrow, fillStyle: "solid", stroke: C.arrow, strokeWidth: 1.5, roughness: 0.8, seed,
    });
    rc.polygon([[cx - w * 0.4, h * 0.5], [cx + w * 0.4, h * 0.5], [cx, h - 4]], {
      fill: C.arrow, fillStyle: "solid", stroke: C.arrow, strokeWidth: 1.5, roughness: 0.8, seed: seed + 1,
    });
  }, [w, h, seed]);
  return <canvas ref={ref} width={w} height={h} style={{ position: "absolute", left: x, top: y }} />;
};

const T1: React.FC<{ children: string; x: number; y: number; color?: string }> = ({ children, x, y, color = C.title }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 64, color, lineHeight: 1.3 }}>{children}</div>
);
const T2: React.FC<{ children: string; x: number; y: number; color?: string }> = ({ children, x, y, color = C.title }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 40, color, lineHeight: 1.4 }}>{children}</div>
);
const T3: React.FC<{ children: string; x: number; y: number; color?: string; maxW?: number }> = ({ children, x, y, color = C.body, maxW }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 26, color, lineHeight: 1.5, maxWidth: maxW }}>{children}</div>
);

// Asset image helper
const A: React.FC<{ src: string; x: number; y: number; size: number }> = ({ src, x, y, size }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: size, height: size, objectFit: "contain" }} />
);

// ===================================================================
// Scene 1: Demo惊艳，上线即崩 (10.8s)
// 0s标题 → 1s积木搭好 → 4s积木崩塌+红× → 6s/7.5s/9s文字递进
// ===================================================================
const S1: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene1.wav")} volume={3.5} />

    <Fade delay={0}>
      <T1 x={80} y={80}>你遇到过这种情况吗?</T1>
    </Fade>

    {/* 积木搭好 → 崩塌 */}
    <Pop delay={1}>
      <CollapseSwap
        trigger={4}
        standing="assets/blocks-standing.svg"
        fallen="assets/blocks-fallen.svg"
        x={300} y={200} size={420}
      />
    </Pop>

    {/* 崩塌后的红× */}
    <Fade delay={5}>
      <A src="assets/red-x.svg" x={180} y={320} size={120} />
      <A src="assets/red-x.svg" x={520} y={250} size={100} />
      <A src="assets/red-x.svg" x={720} y={380} size={110} />
    </Fade>

    {/* 纯文字层层递进（居中） */}
    <Fade delay={6}>
      <div style={{ position: "absolute", top: 700, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.accent }}>
        循环卡死
      </div>
    </Fade>

    <Fade delay={7}>
      <div style={{ position: "absolute", top: 780, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.accent }}>
        工具乱用
      </div>
    </Fade>

    <Fade delay={8}>
      <div style={{ position: "absolute", top: 860, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.accent }}>
        任务做到一半就放弃
      </div>
    </Fade>

    <Fade delay={9}>
      <div style={{ position: "absolute", top: 1000, width: 1080, textAlign: "center", fontFamily: F, fontSize: 64, color: C.title }}>
        这不是模型不行
      </div>
      <div style={{ position: "absolute", top: 1090, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.body }}>
        是模型外面，缺了一层东西
      </div>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 2: Harness = 马具 (16.3s)
// 0s标题 → 2s马 → 4s马具套上 → 6s马车 → 10s公式 → 13s上限/产出
// ===================================================================
const S2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene2.wav")} volume={3.5} />

    <Fade delay={0}>
      <T1 x={80} y={80}>这层东西叫 Harness</T1>
    </Fade>

    {/* 马出现 */}
    <Pop delay={2}>
      <A src="assets/horse.svg" x={100} y={220} size={350} />
    </Pop>

    {/* 马具套上 */}
    <Fade delay={4}>
      <A src="assets/harness.svg" x={200} y={280} size={200} />
    </Fade>

    {/* 马车 */}
    <Pop delay={6}>
      <A src="assets/carriage.svg" x={550} y={250} size={400} />
    </Pop>

    {/* 公式：图形版 */}
    <Fade delay={10}>
      <Box x={60} y={680} w={960} h={250} fill={C.blue.bg} stroke={C.blue.border} seed={202} />
      <A src="assets/horse.svg" x={80} y={710} size={100} />
      <T2 x={190} y={720} color={C.title}>Model</T2>
      <T1 x={360} y={700} color={C.accent}>+</T1>
      <A src="assets/harness.svg" x={420} y={710} size={100} />
      <T2 x={530} y={720} color={C.title}>Harness</T2>
      <T1 x={730} y={700} color={C.accent}>=</T1>
      <A src="assets/carriage.svg" x={790} y={700} size={120} />
      <T2 x={800} y={830} color={C.title}>Agent</T2>
    </Fade>

    {/* 上限 vs 产出 */}
    <Fade delay={13}>
      <Box x={60} y={1000} w={460} h={160} fill={C.yellow.bg} stroke={C.yellow.border} seed={203} />
      <T2 x={100} y={1030}>Model = 上限</T2>
      <Box x={560} y={1000} w={460} h={160} fill={C.pink.bg} stroke={C.pink.border} seed={204} />
      <T2 x={600} y={1030} color={C.accent}>Harness = 产出</T2>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 3: 确定性外壳包裹内核 (12.4s)
// 0s标题 → 1s蛋壳(外壳) → 3s发光核心(内核) → 6s三要素图标 → 9s类比CPU
// ===================================================================
const S3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene3.wav")} volume={3.5} />

    <Fade delay={0}>
      <T1 x={80} y={80}>核心架构</T1>
    </Fade>

    {/* 蛋壳外壳 */}
    <Pop delay={1}>
      <A src="assets/egg-shell.svg" x={250} y={200} size={550} />
    </Pop>

    {/* 发光内核 */}
    <Pop delay={3}>
      <A src="assets/glowing-core.svg" x={380} y={340} size={280} />
      <T2 x={440} y={520} color={C.accent}>LLM</T2>
    </Pop>

    {/* 三要素 */}
    <Fade delay={6}>
      <A src="assets/gear.svg" x={100} y={800} size={130} />
      <T3 x={110} y={940}>状态机</T3>
      <A src="assets/shield.svg" x={420} y={800} size={130} />
      <T3 x={430} y={940}>检查点</T3>
      <A src="assets/wrench.svg" x={740} y={800} size={130} />
      <T3 x={740} y={940}>错误恢复</T3>
    </Fade>

    {/* 类比 - 纯文字一行 */}
    <Fade delay={9}>
      <div style={{
        position: "absolute", top: 1060, width: 1080, textAlign: "center",
        fontFamily: F, fontSize: 36, color: C.title,
      }}>
        操作系统管理 CPU ≈ Harness 管理 LLM
      </div>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 4: 五大子系统 (15.4s)
// 0s标题 → 1/4/7/10/13s 五个图标围环形依次弹入
// ===================================================================
const S4: React.FC = () => {
  // 5个点均匀分布在圆上
  const cx = 540, cy = 750, r = 400;
  const items = [
    { icon: "terminal.svg", label: "环境", delay: 1, angle: -90 },
    { icon: "plug.svg", label: "工具", delay: 4, angle: -18 },
    { icon: "switch.svg", label: "控制", delay: 7, angle: 54 },
    { icon: "brain-disk.svg", label: "记忆", delay: 10, angle: 126 },
    { icon: "magnifier-check.svg", label: "评估", delay: 13, angle: 198 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene4.wav")} volume={3.5} />

      <Fade delay={0}>
        <T1 x={80} y={80}>五大子系统</T1>
      </Fade>

      {/* 中心圆环(roughjs) */}
      <Fade delay={0.5}>
        <RingBg cx={cx} cy={cy} r={r} />
      </Fade>

      {items.map(({ icon, label, delay, angle }) => {
        const rad = (angle * Math.PI) / 180;
        const ix = cx + r * 0.65 * Math.cos(rad) - 65;
        const iy = cy + r * 0.65 * Math.sin(rad) - 65;
        return (
          <Pop key={label} delay={delay}>
            <A src={`assets/${icon}`} x={ix} y={iy} size={130} />
            <T3 x={ix + 20} y={iy + 135} color={C.title}>{label}</T3>
          </Pop>
        );
      })}
    </AbsoluteFill>
  );
};

// Ring background
const RingBg: React.FC<{ cx: number; cy: number; r: number }> = ({ cx: centerX, cy: centerY, r }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !ref.current) return;
    c.clearRect(0, 0, 1080, 1920);
    const rc = rough.canvas(ref.current);
    rc.circle(centerX, centerY, r * 1.3, {
      stroke: C.blue.border, strokeWidth: 2, roughness: 1.2, seed: 888,
      fill: "transparent",
    });
    // connecting lines placeholder
    for (let i = 0; i < 5; i++) {
      const a1 = ((i * 72 - 90) * Math.PI) / 180;
      const a2 = (((i + 1) * 72 - 90) * Math.PI) / 180;
      rc.line(
        centerX + r * 0.65 * Math.cos(a1), centerY + r * 0.65 * Math.sin(a1),
        centerX + r * 0.65 * Math.cos(a2), centerY + r * 0.65 * Math.sin(a2),
        { stroke: C.grid, strokeWidth: 1.5, roughness: 0.8, seed: 900 + i }
      );
    }
  }, [centerX, centerY, r]);
  return <canvas ref={ref} width={1080} height={1920} style={{ position: "absolute" }} />;
};

// ===================================================================
// Scene 5: 维度升级 — 楼层 (13.8s)
// 0s标题 → 1.5s底层Prompt → 5.5s中层Context → 9.5s顶层Harness+旗帜
// ===================================================================
const S5: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene5.wav")} volume={3.5} />

    <Fade delay={0}>
      <T1 x={80} y={80}>一次维度升级</T1>
    </Fade>

    {/* 底层：Prompt */}
    <Fade delay={1.5}>
      <Box x={140} y={1200} w={800} h={300} fill={C.pink.bg} stroke={C.pink.border} seed={501} />
      <A src="assets/chat-bubble.svg" x={180} y={1240} size={120} />
      <T2 x={320} y={1260}>Prompt</T2>
      <T3 x={320} y={1320}>"这句话怎么说更好?"</T3>
      <T3 x={320} y={1360} color={C.body}>2022-2024</T3>
    </Fade>

    {/* 中层：Context */}
    <Fade delay={5.5}>
      <Box x={100} y={800} w={880} h={340} fill={C.yellow.bg} stroke={C.yellow.border} seed={502} />
      <A src="assets/document.svg" x={140} y={850} size={120} />
      <T2 x={280} y={860}>Context</T2>
      <T3 x={280} y={920}>"模型该看什么信息?"</T3>
      <T3 x={280} y={960} color={C.body}>2025</T3>
    </Fade>

    {/* 顶层：Harness */}
    <Pop delay={9.5}>
      <Box x={60} y={320} w={960} h={420} fill={C.blue.bg} stroke={C.blue.border} seed={503} />
      <A src="assets/factory.svg" x={100} y={370} size={130} />
      <div style={{ position: "absolute", left: 260, top: 370, fontFamily: F, fontSize: 52, color: C.accent }}>
        Harness
      </div>
      <T3 x={260} y={450}>"整个系统怎么运行?"</T3>
      <T3 x={260} y={500} color={C.body}>2026 起</T3>
      <T2 x={260} y={560} color={C.title}>运营一个长期工作的数字员工</T2>
      <A src="assets/flag.svg" x={880} y={330} size={100} />
    </Pop>
  </AbsoluteFill>
);

// ===================================================================
// Cover: 封面 (2s, 纯图片)
// ===================================================================
// Cover: 0.5秒，纯模糊过渡
const Cover: React.FC = () => {
  const f = useCurrentFrame();
  const blur = interpolate(f, [0, coverFrames], [0, 12], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Img src={staticFile("assets/cover.png")} style={{
        width: 1080, height: 1920, objectFit: "cover",
        filter: `blur(${blur}px)`,
      }} />
    </AbsoluteFill>
  );
};

// ========== Subtitle (字幕) ==========
// 精确时间轴：+2s cover offset
// Scene1: 2-12.85  Scene2: 13.15-29.41  Scene3: 29.71-42.07  Scene4: 42.37-57.74  Scene5: 58.04-71.79
const OFS = COVER_SEC;
const subtitles = [
  // Scene 1 (+2s offset)
  { text: "你有没有这样的经历?", start: OFS + 0, end: OFS + 1.8 },
  { text: "用AI写了一段代码 Demo很惊艳", start: OFS + 1.8, end: OFS + 4.2 },
  { text: "但一上线就崩了", start: OFS + 4.2, end: OFS + 5.8 },
  { text: "循环卡死 工具乱用 任务做到一半就放弃", start: OFS + 5.8, end: OFS + 8.5 },
  { text: "这不是模型不行 是模型外面缺了一层东西", start: OFS + 8.5, end: OFS + 10.85 },
  // Scene 2 (+2s offset, +0.3 pad)
  { text: "这层东西 行业里叫它Harness", start: OFS + 11.15, end: OFS + 13.8 },
  { text: "这个词来自马具 不是马本身", start: OFS + 13.8, end: OFS + 16.5 },
  { text: "而是让马力可控输出在车上的那套结构", start: OFS + 16.5, end: OFS + 19.8 },
  { text: "Agent等于Model加Harness", start: OFS + 19.8, end: OFS + 22.5 },
  { text: "模型决定上限能做什么", start: OFS + 22.5, end: OFS + 24.8 },
  { text: "Harness决定实际能做成多少 能撑多久", start: OFS + 24.8, end: OFS + 27.41 },
  // Scene 3
  { text: "Harness的核心思想", start: OFS + 27.71, end: OFS + 29.5 },
  { text: "用确定性的外壳 包裹非确定性的内核", start: OFS + 29.5, end: OFS + 32.5 },
  { text: "外壳是状态机 检查点 错误恢复", start: OFS + 32.5, end: OFS + 35.5 },
  { text: "内核就是大模型", start: OFS + 35.5, end: OFS + 37.5 },
  { text: "就像操作系统管理CPU一样", start: OFS + 37.5, end: OFS + 40.07 },
  // Scene 4
  { text: "五个子系统让Harness运转起来", start: OFS + 40.37, end: OFS + 42.8 },
  { text: "环境层提供文件系统和终端", start: OFS + 42.8, end: OFS + 45.3 },
  { text: "工具层连接外部API", start: OFS + 45.3, end: OFS + 47.5 },
  { text: "控制层管理执行顺序", start: OFS + 47.5, end: OFS + 49.8 },
  { text: "记忆层持久化状态", start: OFS + 49.8, end: OFS + 52 },
  { text: "评估层验证结果 缺一不可", start: OFS + 52, end: OFS + 55.74 },
  // Scene 5
  { text: "这其实是一次维度升级", start: OFS + 56.04, end: OFS + 58.2 },
  { text: "Prompt Engineering", start: OFS + 58.2, end: OFS + 59.8 },
  { text: "问的是这句话怎么说更好", start: OFS + 59.8, end: OFS + 62 },
  { text: "Context Engineering", start: OFS + 62, end: OFS + 63.5 },
  { text: "问的是模型该看什么信息", start: OFS + 63.5, end: OFS + 65.8 },
  { text: "而Harness Engineering问的是", start: OFS + 65.8, end: OFS + 67.5 },
  { text: "整个系统怎么运行 才能让AI长期稳定地工作", start: OFS + 67.5, end: OFS + 69.79 },
];

const Subtitle: React.FC = () => {
  const f = useCurrentFrame();
  const currentTime = f / FPS;
  const current = subtitles.find(s => currentTime >= s.start && currentTime < s.end);
  if (!current) return null;
  return (
    <div style={{
      position: "absolute", bottom: 180, left: 0, width: 1080,
      display: "flex", justifyContent: "center",
    }}>
      <div style={{
        backgroundColor: "rgba(45, 55, 72, 0.85)",
        padding: "12px 32px", borderRadius: 12,
        fontFamily: F, fontSize: 30, color: C.white,
        maxWidth: 900, textAlign: "center", lineHeight: 1.5,
      }}>
        {current.text}
      </div>
    </div>
  );
};

// ========== Progress Bar (进度条) ==========
const ProgressBar: React.FC = () => {
  const f = useCurrentFrame();
  const totalF = coverFrames + frames.reduce((a, b) => a + b, 0);
  const progress = f / totalF;

  // 计算当前场景（cover = -1）
  let currentScene = -1;
  let accumulated = coverFrames;
  if (f >= coverFrames) {
    currentScene = 0;
    for (let i = 0; i < frames.length; i++) {
      if (f < accumulated + frames[i]) { currentScene = i; break; }
      accumulated += frames[i];
    }
  }

  // 封面期间不显示进度条
  if (currentScene < 0) return null;

  return (
    <div style={{ position: "absolute", bottom: 120, left: 60, width: 960 }}>
      {/* 场景指示 */}
      <div style={{
        display: "flex", justifyContent: "space-between", marginBottom: 8,
      }}>
        {[1, 2, 3, 4, 5].map(n => (
          <div key={n} style={{
            fontFamily: F, fontSize: 20,
            color: n - 1 === currentScene ? C.accent : C.body,
            opacity: n - 1 <= currentScene ? 1 : 0.3,
          }}>
            {n}/5
          </div>
        ))}
      </div>
      {/* 进度条背景 */}
      <div style={{
        width: "100%", height: 6, borderRadius: 3,
        backgroundColor: "rgba(0,0,0,0.1)",
      }}>
        {/* 进度条填充 */}
        <div style={{
          width: `${progress * 100}%`, height: "100%", borderRadius: 3,
          backgroundColor: C.accent,
        }} />
      </div>
    </div>
  );
};

// ========== Watermark (品牌) ==========
const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", top: 30, right: 40,
    fontFamily: F, fontSize: 28, color: C.body,
    opacity: 0.5,
  }}>
    0x00AI
  </div>
);

// ========== Main Composition ==========
export const HarnessVideoV3: React.FC = () => {
  const f = useCurrentFrame();
  const totalF = coverFrames + frames.reduce((a, b) => a + b, 0);

  // BGM 音量回调：10%，开头1秒淡入，结尾1秒淡出
  const bgmVolume = (frame: number) => {
    const fadeIn = interpolate(frame, [0, 30], [0, 0.08], { extrapolateRight: "clamp" });
    const fadeOut = interpolate(frame, [totalF - 30, totalF], [0.08, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return Math.min(fadeIn, fadeOut);
  };

  return (
    <AbsoluteFill>
      {/* BGM 全局背景音乐 */}
      <Audio src={staticFile("bgm.mp3")} volume={bgmVolume} />
      {/* 封面 */}
      <Sequence from={0} durationInFrames={coverFrames}>
        <Cover />
      </Sequence>
      {/* 5个场景 */}
      {[S1, S2, S3, S4, S5].map((Scene, i) => (
        <Sequence key={i} from={coverFrames + frames.slice(0, i).reduce((a, b) => a + b, 0)} durationInFrames={frames[i]}>
          <Scene />
        </Sequence>
      ))}
      {/* 全局覆盖层 */}
      <Subtitle />
      <ProgressBar />
      <Watermark />
    </AbsoluteFill>
  );
};
