import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import rough from "roughjs";
import "@fontsource/zcool-kuaile";

// ========== Design Tokens ==========
const C = {
  bg: "#F5F5F0",
  grid: "#E0DDD5",
  pink: { bg: "#FDE8E8", border: "#E8A0A0" },
  blue: { bg: "#E0EEFF", border: "#8BB8E8" },
  yellow: { bg: "#FFF5E0", border: "#E8C878" },
  dark: { bg: "#2D3748", border: "#1A202C" },
  title: "#2D3748",
  body: "#4A5568",
  accent: "#C05050",
  white: "#FFFFFF",
  arrow: "#6B7280",
};
const F = "'ZCOOL KuaiLe', sans-serif";
const FPS = 30;

// ========== Scene durations ==========
const dur = [10.8, 16.3, 12.4, 15.4, 13.8];
const PAD = 0.3; // 极短间隔，几乎无缝衔接
const frames = dur.map(d => Math.ceil((d + PAD) * FPS));
const total = frames.reduce((a, b) => a + b, 0);

// ========== Primitives ==========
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

const Badge: React.FC<{ n: number; x: number; y: number; color: string }> = ({ n, x, y, color }) => (
  <div style={{
    position: "absolute", left: x, top: y, width: 50, height: 50, borderRadius: "50%",
    backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: F, fontSize: 28, color: C.white,
  }}>{n}</div>
);

const NetIllust: React.FC<{ x: number; y: number; size: number; seed?: number }> = ({ x, y, size, seed = 700 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current?.getContext("2d");
    if (!c || !ref.current) return;
    c.clearRect(0, 0, size, size);
    const rc = rough.canvas(ref.current);
    const cx = size / 2, cy = size / 2, r = size * 0.3;
    const nodes: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
      nodes.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    for (let i = 0; i < 6; i++)
      for (let j = i + 2; j < 6; j++)
        rc.line(nodes[i][0], nodes[i][1], nodes[j][0], nodes[j][1], {
          stroke: C.dark.bg, strokeWidth: 2.5, roughness: 0.5, seed: seed + i * 10 + j,
        });
    nodes.forEach((nd, i) =>
      rc.circle(nd[0], nd[1], 22, {
        fill: i % 2 === 0 ? C.pink.border : C.blue.border, fillStyle: "solid",
        stroke: C.dark.bg, strokeWidth: 2, roughness: 0.8, seed: seed + 100 + i,
      })
    );
    rc.circle(cx, cy, 28, {
      fill: C.yellow.bg, fillStyle: "solid",
      stroke: C.dark.bg, strokeWidth: 2.5, roughness: 0.8, seed: seed + 200,
    });
  }, [size, seed]);
  return <canvas ref={ref} width={size} height={size} style={{ position: "absolute", left: x, top: y }} />;
};

// ========== T1/T2/T3 text helpers ==========
const T1: React.FC<{ children: string; x: number; y: number; color?: string }> = ({ children, x, y, color = C.title }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 64, color, lineHeight: 1.3 }}>{children}</div>
);
const T2: React.FC<{ children: string; x: number; y: number; color?: string; maxW?: number }> = ({ children, x, y, color = C.title, maxW }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 40, color, lineHeight: 1.4, maxWidth: maxW }}>{children}</div>
);
const T3: React.FC<{ children: string; x: number; y: number; color?: string; maxW?: number }> = ({ children, x, y, color = C.body, maxW }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 26, color, lineHeight: 1.5, maxWidth: maxW }}>{children}</div>
);

// ===================================================================
// Scene 1: 问题 — Demo惊艳，上线即崩 (10.8s)
// 动画分布: 0s → 2.5s → 5.5s → 7.5s (铺满10.8s)
// ===================================================================
const S1: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene1.wav")} />

    <Fade delay={0}>
      <T1 x={80} y={80}>你遇到过这种情况吗?</T1>
    </Fade>

    <Pop delay={1}>
      <NetIllust x={340} y={220} size={380} seed={701} />
    </Pop>

    <Fade delay={3.5}>
      <Box x={60} y={650} w={960} h={160} fill={C.pink.bg} stroke={C.pink.border} seed={101} />
      <T2 x={100} y={670} color={C.accent}>Demo 惊艳，上线即崩</T2>
      <T3 x={100} y={730}>循环卡死 · 工具乱用 · 任务半途而废</T3>
    </Fade>

    <Fade delay={6}>
      <Arrow x={480} y={850} w={120} h={90} seed={501} />
    </Fade>

    <Fade delay={7.5}>
      <Box x={60} y={980} w={960} h={200} fill={C.blue.bg} stroke={C.blue.border} seed={102} />
      <T2 x={100} y={1010}>问题不在模型</T2>
      <T2 x={100} y={1070} color={C.accent}>在模型外面，缺了一层东西</T2>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 2: 命名 — 这层东西叫 Harness (16.3s)
// 动画分布: 0s → 2s → 6s → 9s → 12.5s (铺满16.3s)
// ===================================================================
const S2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene2.wav")} />

    <Fade delay={0}>
      <T1 x={80} y={80}>这层东西叫 Harness</T1>
    </Fade>

    <Fade delay={2}>
      <Box x={60} y={250} w={960} h={280} fill={C.yellow.bg} stroke={C.yellow.border} seed={201} />
      <T2 x={100} y={280}>Harness = 马具</T2>
      <T3 x={100} y={340} maxW={860}>不是马本身</T3>
      <T3 x={100} y={380} maxW={860}>而是让马力可控、可用、可持续</T3>
      <T3 x={100} y={420} maxW={860}>输出在车上的那套结构</T3>
    </Fade>

    <Fade delay={6}>
      <Arrow x={480} y={570} w={120} h={90} seed={502} />
    </Fade>

    <Pop delay={7}>
      <Box x={100} y={700} w={880} h={140} fill={C.dark.bg} stroke={C.dark.border} seed={202} />
      <div style={{
        position: "absolute", left: 160, top: 725,
        fontFamily: F, fontSize: 52, color: C.white,
      }}>
        Agent = Model + Harness
      </div>
    </Pop>

    <Fade delay={11}>
      <Box x={60} y={920} w={960} h={200} fill={C.pink.bg} stroke={C.pink.border} dash seed={203} />
      <T2 x={100} y={945}>Model 决定上限</T2>
      <T2 x={100} y={1005} color={C.accent}>Harness 决定实际能做成多少</T2>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 3: 核心架构 — 确定性外壳包裹非确定性内核 (12.4s)
// 动画分布: 0s → 1s → 3s → 6s → 9s (铺满12.4s)
// ===================================================================
const S3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene3.wav")} />

    <Fade delay={0}>
      <T1 x={80} y={80}>核心架构</T1>
    </Fade>

    <Fade delay={1}>
      <Box x={60} y={250} w={960} h={650} fill={C.blue.bg} stroke={C.blue.border} seed={301} />
      <T3 x={100} y={270} color={C.blue.border}>确定性外壳</T3>
    </Fade>

    <Pop delay={3}>
      <Box x={200} y={380} w={680} h={280} fill={C.yellow.bg} stroke={C.yellow.border} seed={302} />
      <T1 x={350} y={460} color={C.title}>LLM 内核</T1>
      <T3 x={340} y={550} color={C.body}>非确定性 · 创造力 · 决策</T3>
    </Pop>

    <Fade delay={6}>
      <T3 x={100} y={720} maxW={860}>状态机 · 检查点 · 幂等 · 错误恢复 · Token预算</T3>
    </Fade>

    <Fade delay={9}>
      <Box x={60} y={970} w={960} h={250} fill={C.pink.bg} stroke={C.pink.border} seed={303} />
      <T2 x={100} y={1000} color={C.accent}>就像操作系统管理 CPU</T2>
      <T3 x={100} y={1060} maxW={860}>CPU = Model · 内存 = 上下文窗口</T3>
      <T3 x={100} y={1100} maxW={860}>操作系统 = Harness Runtime</T3>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 4: 拆解 — 五大子系统 (15.4s)
// 动画分布: 0s → 1s → 4s → 7s → 10s → 13s (铺满15.4s)
// ===================================================================
const S4: React.FC = () => {
  const items = [
    { n: 1, t: "环境层", d: "文件系统 · 终端 · 运行时", c: C.blue, delay: 1 },
    { n: 2, t: "工具层", d: "连接外部 API · MCP", c: C.yellow, delay: 4 },
    { n: 3, t: "控制层", d: "执行顺序 · 中止条件 · 配额", c: C.pink, delay: 7 },
    { n: 4, t: "记忆层", d: "持久化状态 · 日志 · Git", c: C.blue, delay: 10 },
    { n: 5, t: "评估层", d: "测试 · 监控 · 审计", c: C.yellow, delay: 13 },
  ];
  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene4.wav")} />

      <Fade delay={0}>
        <T1 x={80} y={80}>五大子系统</T1>
      </Fade>

      {items.map(({ n, t, d, c, delay }, i) => (
        <Fade key={n} delay={delay}>
          <Box x={60} y={240 + i * 300} w={960} h={240} fill={c.bg} stroke={c.border} seed={400 + i} />
          <Badge n={n} x={100} y={280 + i * 300} color={c.border} />
          <T2 x={170} y={275 + i * 300}>{t}</T2>
          <T3 x={170} y={335 + i * 300}>{d}</T3>
        </Fade>
      ))}
    </AbsoluteFill>
  );
};

// ===================================================================
// Scene 5: 升维 — Prompt → Context → Harness (13.8s)
// 动画分布: 0s → 1.5s → 4s → 5.5s → 8s → 9.5s (铺满13.8s)
// ===================================================================
const S5: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene5.wav")} />

    <Fade delay={0}>
      <T1 x={80} y={80}>一次维度升级</T1>
    </Fade>

    <Fade delay={1.5}>
      <Box x={60} y={280} w={960} h={200} fill={C.pink.bg} stroke={C.pink.border} seed={501} />
      <T2 x={100} y={310}>Prompt Engineering</T2>
      <T3 x={100} y={370}>2022-2024 · "这句话怎么说更好?"</T3>
    </Fade>

    <Fade delay={4}>
      <Arrow x={480} y={490} w={120} h={70} seed={601} />
    </Fade>

    <Fade delay={5.5}>
      <Box x={60} y={580} w={960} h={200} fill={C.yellow.bg} stroke={C.yellow.border} seed={502} />
      <T2 x={100} y={610}>Context Engineering</T2>
      <T3 x={100} y={670}>2025 · "模型该看什么信息?"</T3>
    </Fade>

    <Fade delay={8}>
      <Arrow x={480} y={790} w={120} h={70} seed={602} />
    </Fade>

    <Pop delay={9.5}>
      <Box x={40} y={880} w={1000} h={340} fill={C.blue.bg} stroke={C.blue.border} seed={503} />
      <div style={{
        position: "absolute", left: 80, top: 910,
        fontFamily: F, fontSize: 52, color: C.accent,
      }}>
        Harness Engineering
      </div>
      <T3 x={80} y={990} maxW={900}>2026 起 · "整个系统怎么运行?"</T3>
      <T2 x={80} y={1060} color={C.title}>从对话工程</T2>
      <T2 x={80} y={1120} color={C.accent}>到运营一个长期工作的数字员工</T2>
    </Pop>
  </AbsoluteFill>
);

// ========== Main Composition ==========
export const HarnessVideoV2: React.FC = () => {
  let offset = 0;
  const scenes = [S1, S2, S3, S4, S5];
  return (
    <AbsoluteFill>
      {scenes.map((Scene, i) => {
        const from = frames.slice(0, i).reduce((a, b) => a + b, 0);
        return (
          <Sequence key={i} from={from} durationInFrames={frames[i]}>
            <Scene />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
