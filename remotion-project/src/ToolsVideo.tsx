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

// ========== Durations (from actual TTS) ==========
const COVER_SEC = 0.5;
const coverFrames = Math.ceil(COVER_SEC * FPS);
const dur = [19.2, 21.7, 33.0, 26.9, 31.7];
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

const Badge: React.FC<{ n: number; x: number; y: number; color?: string }> = ({ n, x, y, color = C.accent }) => (
  <div style={{
    position: "absolute", left: x, top: y, width: 50, height: 50,
    borderRadius: "50%", backgroundColor: color,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: F, fontSize: 28, color: C.white, fontWeight: "bold",
  }}>{n}</div>
);

const T1: React.FC<{ children: string; x: number; y: number; color?: string }> = ({ children, x, y, color = C.title }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 64, color, lineHeight: 1.3 }}>{children}</div>
);
const T2: React.FC<{ children: string; x: number; y: number; color?: string; maxW?: number }> = ({ children, x, y, color = C.title, maxW }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 40, color, lineHeight: 1.4, maxWidth: maxW }}>{children}</div>
);
const T3: React.FC<{ children: string; x: number; y: number; color?: string; maxW?: number }> = ({ children, x, y, color = C.body, maxW }) => (
  <div style={{ position: "absolute", left: x, top: y, fontFamily: F, fontSize: 26, color, lineHeight: 1.5, maxWidth: maxW }}>{children}</div>
);

const A: React.FC<{ src: string; x: number; y: number; size: number }> = ({ src, x, y, size }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: size, height: size, objectFit: "contain" }} />
);

// ===================================================================
// Scene 1: 源码泄露,AI圈炸了 (19.2s)
// ===================================================================
const S1: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene1.wav")} volume={3.0} />

    {/* 标题：源码泄露 */}
    <Fade delay={0}>
      <T1 x={80} y={120}>源码泄露</T1>
    </Fade>

    {/* AI圈炸了 - 红色大字 */}
    <Pop delay={2}>
      <T1 x={80} y={210} color={C.accent}>AI圈炸了</T1>
    </Pop>

    {/* 冰山插图 */}
    <Pop delay={4}>
      <A src="assets/iceberg.svg" x={250} y={340} size={500} />
    </Pop>

    {/* 39个内置工具 */}
    <Fade delay={8}>
      <div style={{ position: "absolute", top: 900, width: 1080, textAlign: "center", fontFamily: F, fontSize: 52, color: C.title }}>
        39个内置工具
      </div>
    </Fade>

    {/* 设计秘密藏在prompt和注释里 */}
    <Fade delay={11}>
      <div style={{ position: "absolute", top: 1000, width: 1080, textAlign: "center", fontFamily: F, fontSize: 36, color: C.body }}>
        设计秘密藏在
      </div>
      <div style={{ position: "absolute", top: 1060, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.accent }}>
        prompt 和注释里
      </div>
    </Fade>

    {/* 生产级Agent */}
    <Fade delay={14}>
      <div style={{ position: "absolute", top: 1180, width: 1080, textAlign: "center", fontFamily: F, fontSize: 44, color: C.title }}>
        生产级 Agent 内部
      </div>
      <div style={{ position: "absolute", top: 1240, width: 1080, textAlign: "center", fontFamily: F, fontSize: 36, color: C.body }}>
        到底长什么样?
      </div>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 2: 39个工具全景地图 (21.7s)
// ===================================================================
const S2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene2.wav")} volume={3.0} />

    <Fade delay={0}>
      <T1 x={80} y={80}>7大类 39个工具</T1>
    </Fade>

    {/* 前四类 - 蓝色Box */}
    <Pop delay={2.5}>
      <Box x={80} y={220} w={920} h={90} fill={C.blue.bg} stroke={C.blue.border} seed={101} />
      <T2 x={120} y={240}>📁 文件系统  ×4</T2>
    </Pop>

    <Pop delay={5}>
      <Box x={80} y={330} w={920} h={90} fill={C.blue.bg} stroke={C.blue.border} seed={102} />
      <T2 x={120} y={350}>🔍 搜索  ×2</T2>
    </Pop>

    <Pop delay={7}>
      <Box x={80} y={440} w={920} h={90} fill={C.blue.bg} stroke={C.blue.border} seed={103} />
      <T2 x={120} y={460}>💻 Shell执行  ×2</T2>
    </Pop>

    <Pop delay={9}>
      <Box x={80} y={550} w={920} h={90} fill={C.blue.bg} stroke={C.blue.border} seed={104} />
      <T2 x={120} y={570}>🌐 网络访问  ×2</T2>
    </Pop>

    {/* 分隔线 */}
    <Fade delay={11}>
      <div style={{ position: "absolute", top: 670, left: 80, width: 920, height: 2, backgroundColor: C.grid }} />
    </Fade>

    {/* 后三类 - 黄色Box 半透明 */}
    <Fade delay={11.5}>
      <Box x={80} y={700} w={920} h={280} fill={C.yellow.bg} stroke={C.yellow.border} dash seed={105} />
      <T2 x={120} y={720} color={C.body}>🔧 开发者工具  ×5</T2>
      <T2 x={120} y={780} color={C.body}>🤖 多Agent协作  ×8</T2>
      <T2 x={120} y={840} color={C.body}>⚙️ 工作流控制  ×16</T2>
    </Fade>

    {/* 今天聚焦 */}
    <Fade delay={16}>
      <div style={{ position: "absolute", top: 1050, width: 1080, textAlign: "center", fontFamily: F, fontSize: 48, color: C.accent }}>
        今天聚焦: 15个工具
      </div>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 3: 文件系统四件套 (33.0s)
// ===================================================================
const S3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene3.wav")} volume={3.0} />

    <Fade delay={0}>
      <T1 x={80} y={80}>文件系统四件套</T1>
    </Fade>

    {/* Read - 粉色Box */}
    <Pop delay={2}>
      <Box x={80} y={220} w={440} h={280} fill={C.pink.bg} stroke={C.pink.border} seed={201} />
      <A src="assets/eye.svg" x={160} y={240} size={120} />
      <T2 x={120} y={380}>Read</T2>
      <T3 x={120} y={430}>读万物: 文本/图片</T3>
      <T3 x={120} y={460}>PDF/截图/Notebook</T3>
    </Pop>

    {/* 缓存标签 */}
    <Fade delay={7}>
      <div style={{
        position: "absolute", left: 330, top: 240,
        backgroundColor: C.yellow.bg, border: `2px solid ${C.yellow.border}`,
        borderRadius: 8, padding: "4px 12px",
        fontFamily: F, fontSize: 22, color: C.accent,
      }}>💰 省token</div>
    </Fade>

    {/* Write - 蓝色Box */}
    <Pop delay={9}>
      <Box x={560} y={220} w={440} h={280} fill={C.blue.bg} stroke={C.blue.border} seed={202} />
      <A src="assets/pencil.svg" x={640} y={240} size={120} />
      <T2 x={600} y={380}>Write</T2>
      <T3 x={600} y={430}>强制先读后写</T3>
      <T3 x={600} y={460}>防止AI盲覆盖</T3>
    </Pop>

    {/* Edit - 黄色Box */}
    <Pop delay={13}>
      <Box x={80} y={540} w={440} h={280} fill={C.yellow.bg} stroke={C.yellow.border} seed={203} />
      <A src="assets/scalpel.svg" x={160} y={560} size={120} />
      <T2 x={120} y={700}>Edit</T2>
      <T3 x={120} y={750}>外科手术式修改</T3>
      <T3 x={120} y={780}>精准替换</T3>
    </Pop>

    {/* Glob - 蓝色Box */}
    <Pop delay={18}>
      <Box x={560} y={540} w={440} h={280} fill={C.blue.bg} stroke={C.blue.border} seed={204} />
      <A src="assets/search.svg" x={640} y={560} size={120} />
      <T2 x={600} y={700}>Glob</T2>
      <T3 x={600} y={750}>模式匹配找文件</T3>
      <T3 x={600} y={780}>按修改时间排序</T3>
    </Pop>

    {/* 核心原则 - 纯文字 */}
    <Fade delay={24}>
      <div style={{ position: "absolute", top: 900, width: 1080, textAlign: "center" }}>
        <span style={{ fontFamily: F, fontSize: 48, color: C.accent }}>💡 能用Edit</span>
      </div>
      <div style={{ position: "absolute", top: 970, width: 1080, textAlign: "center" }}>
        <span style={{ fontFamily: F, fontSize: 48, color: C.title }}>就别用Write</span>
      </div>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Scene 4: 搜索和Shell的秘密 (26.9s)
// ===================================================================
const S4: React.FC = () => {
  const f = useCurrentFrame();
  // 盾牌放大动画 13-15s
  const shieldScale = interpolate(f, [18 * FPS, 20 * FPS], [1, 1.3], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene4.wav")} volume={3.0} />

      <Fade delay={0}>
        <T1 x={80} y={80}>搜索 + Shell</T1>
      </Fade>

      {/* Grep - 蓝色Box */}
      <Pop delay={3}>
        <Box x={80} y={220} w={920} h={230} fill={C.blue.bg} stroke={C.blue.border} seed={301} />
        <A src="assets/ripgrep.svg" x={100} y={240} size={140} />
        <T2 x={260} y={250}>Grep</T2>
        <T3 x={260} y={300}>基于 ripgrep 的内容搜索</T3>
        <div style={{
          position: "absolute", left: 260, top: 345, fontFamily: F, fontSize: 30, color: C.accent,
        }}>⚠️ 禁止在Bash里跑grep</div>
      </Pop>

      {/* LSP - 黄色Box */}
      <Pop delay={7.5}>
        <Box x={80} y={490} w={920} h={230} fill={C.yellow.bg} stroke={C.yellow.border} seed={302} />
        <A src="assets/ide.svg" x={100} y={510} size={140} />
        <T2 x={260} y={520}>LSP</T2>
        <T3 x={260} y={570}>像IDE一样理解代码结构</T3>
        <div style={{
          position: "absolute", left: 260, top: 615, fontFamily: F, fontSize: 30, color: C.accent,
        }}>语义搜索 &gt; 文本搜索</div>
      </Pop>

      {/* Bash - 粉色Box */}
      <Pop delay={13}>
        <Box x={80} y={760} w={920} h={260} fill={C.pink.bg} stroke={C.pink.border} seed={303} />
        <A src="assets/terminal.svg" x={100} y={790} size={130} />
        <T2 x={260} y={790}>Bash</T2>
        <T3 x={260} y={840}>最强大也最"危险"的工具</T3>
      </Pop>

      {/* 盾牌+300KB - 放大动画 */}
      <Fade delay={16}>
        <div style={{ position: "absolute", left: 260, top: 890, transform: `scale(${shieldScale})`, transformOrigin: "left center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
            <Img src={staticFile("assets/shield.svg")} style={{ width: 60, height: 60 }} />
            <span style={{ fontFamily: F, fontSize: 36, color: C.accent }}>安全代码 &gt; 300KB</span>
          </div>
        </div>
      </Fade>
    </AbsoluteFill>
  );
};

// ===================================================================
// Scene 5: 四大设计哲学 (31.7s)
// ===================================================================
const S5: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: C.bg }}>
    <Grid />
    <Audio src={staticFile("audio/scene5.wav")} volume={3.0} />

    <Fade delay={0}>
      <T1 x={80} y={80}>四大设计哲学</T1>
    </Fade>

    {/* ① 工具专一 */}
    <Pop delay={2.5}>
      <Badge n={1} x={100} y={250} />
      <T2 x={170} y={255}>工具专一,禁止跨界</T2>
      <T3 x={170} y={305}>Bash里不能grep,不能cat,不能curl</T3>
    </Pop>

    {/* ② 先读后写 */}
    <Pop delay={7}>
      <Badge n={2} x={100} y={400} />
      <T2 x={170} y={405}>强制先读后写</T2>
      <T3 x={170} y={455}>不允许AI盲写,防止搞坏代码库</T3>
    </Pop>

    {/* ③ 安全 > 功能 */}
    <Pop delay={11}>
      <Badge n={3} x={100} y={550} />
      <T2 x={170} y={555}>安全 &gt; 功能</T2>
      <T3 x={170} y={605}>光Bash的安全文件就超过300KB</T3>
    </Pop>

    {/* ④ Token节省 */}
    <Pop delay={15}>
      <Badge n={4} x={100} y={700} />
      <T2 x={170} y={705}>Token节省是一等公民</T2>
      <T3 x={170} y={755}>文件缓存/内容预处理/到处都在省钱</T3>
    </Pop>

    {/* 收尾金句 */}
    <Fade delay={22}>
      <div style={{ position: "absolute", top: 920, width: 1080, textAlign: "center", fontFamily: F, fontSize: 52, color: C.accent }}>
        生产级Agent
      </div>
      <div style={{ position: "absolute", top: 1000, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.title }}>
        不是模型多聪明
      </div>
      <div style={{ position: "absolute", top: 1060, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.title }}>
        是工程纪律有多严
      </div>
    </Fade>
  </AbsoluteFill>
);

// ===================================================================
// Cover
// ===================================================================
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

// ========== Subtitle ==========
const OFS = COVER_SEC;
const subtitles = [
  // Scene 1 (19.2s)
  { text: "前几天,Claude Code的源码被意外泄露了", start: OFS + 0, end: OFS + 3.0 },
  { text: "整个AI圈都炸锅了", start: OFS + 3.0, end: OFS + 4.5 },
  { text: "我第一时间拿到了这份源码", start: OFS + 4.5, end: OFS + 7.0 },
  { text: "拆开一看 好家伙", start: OFS + 7.0, end: OFS + 8.5 },
  { text: "里面藏了39个内置工具", start: OFS + 8.5, end: OFS + 11.0 },
  { text: "Anthropic的工程师把设计秘密", start: OFS + 11.0, end: OFS + 13.5 },
  { text: "全写在了prompt和注释里", start: OFS + 13.5, end: OFS + 15.5 },
  { text: "今天就带你扒一扒", start: OFS + 15.5, end: OFS + 17.0 },
  { text: "这个生产级Agent内部到底长什么样", start: OFS + 17.0, end: OFS + 19.2 },
  // Scene 2 (21.7s) offset = 0.5 + 19.2 + 0.3 = 20.0
  { text: "那Claude Code到底藏了多少工具", start: OFS + 19.5, end: OFS + 22.0 },
  { text: "咱们先看全貌", start: OFS + 22.0, end: OFS + 23.2 },
  { text: "39个工具分成7大类", start: OFS + 23.2, end: OFS + 25.5 },
  { text: "文件系统4个 搜索2个", start: OFS + 25.5, end: OFS + 28.0 },
  { text: "Shell执行2个 网络访问2个", start: OFS + 28.0, end: OFS + 30.5 },
  { text: "这是基础层 今天重点讲这些", start: OFS + 30.5, end: OFS + 33.0 },
  { text: "另外还有开发者工具5个", start: OFS + 33.0, end: OFS + 35.0 },
  { text: "多Agent协作8个 工作流控制16个", start: OFS + 35.0, end: OFS + 38.0 },
  { text: "今天咱们聚焦前四类 一共15个工具", start: OFS + 38.0, end: OFS + 41.2 },
  // Scene 3 (33.0s) offset = 20.0 + 21.7 + 0.3 = 42.0
  { text: "七大类里面 用得最多的是文件系统", start: OFS + 41.5, end: OFS + 44.5 },
  { text: "咱们拆开看", start: OFS + 44.5, end: OFS + 45.8 },
  { text: "第一个Read 不只是读文本", start: OFS + 45.8, end: OFS + 48.5 },
  { text: "还能看图片 读PDF 甚至直接看截图", start: OFS + 48.5, end: OFS + 52.0 },
  { text: "而且有个隐藏优化", start: OFS + 52.0, end: OFS + 53.5 },
  { text: "同一个文件没改过的话 直接返回缓存", start: OFS + 53.5, end: OFS + 57.0 },
  { text: "帮你省token", start: OFS + 57.0, end: OFS + 58.5 },
  { text: "第二个Write 必须先读后写", start: OFS + 58.5, end: OFS + 61.5 },
  { text: "防止AI盲目覆盖你的代码", start: OFS + 61.5, end: OFS + 64.0 },
  { text: "第三个Edit 外科手术式修改 精准替换", start: OFS + 64.0, end: OFS + 68.0 },
  { text: "第四个Glob 按模式找文件", start: OFS + 68.0, end: OFS + 71.0 },
  { text: "记住一个原则 能用Edit就别用Write", start: OFS + 71.0, end: OFS + 74.5 },
  // Scene 4 (26.9s) offset = 42.0 + 33.0 + 0.3 = 75.3
  { text: "文件搞定了 搜索和执行命令呢", start: OFS + 75.0, end: OFS + 77.5 },
  { text: "这里面坑更多", start: OFS + 77.5, end: OFS + 79.0 },
  { text: "Grep基于ripgrep做内容搜索", start: OFS + 79.0, end: OFS + 82.0 },
  { text: "但源码里有一条硬规定", start: OFS + 82.0, end: OFS + 84.0 },
  { text: "Claude不能在Bash里直接跑grep命令", start: OFS + 84.0, end: OFS + 87.0 },
  { text: "必须用专用工具", start: OFS + 87.0, end: OFS + 88.5 },
  { text: "还有个被低估的神器 LSP", start: OFS + 88.5, end: OFS + 91.0 },
  { text: "让Claude像IDE一样理解代码结构", start: OFS + 91.0, end: OFS + 94.0 },
  { text: "不是文本搜索 是语义搜索", start: OFS + 94.0, end: OFS + 96.5 },
  { text: "再说Bash 安全代码超过300KB", start: OFS + 96.5, end: OFS + 99.5 },
  { text: "比很多独立项目都大", start: OFS + 99.5, end: OFS + 101.0 },
  { text: "Anthropic把安全当成了第一优先级", start: OFS + 101.0, end: OFS + 102.2 },
  // Scene 5 (31.7s) offset = 75.3 + 26.9 + 0.3 = 102.5
  { text: "看完这些工具", start: OFS + 102.2, end: OFS + 103.8 },
  { text: "你会发现Anthropic的工程师藏了四个设计原则", start: OFS + 103.8, end: OFS + 107.5 },
  { text: "第一 工具专一 禁止跨界", start: OFS + 107.5, end: OFS + 110.5 },
  { text: "Bash里不能grep 不能cat 不能curl", start: OFS + 110.5, end: OFS + 114.0 },
  { text: "第二 强制先读后写 不允许盲写", start: OFS + 114.0, end: OFS + 117.5 },
  { text: "第三 安全代码量远超功能代码", start: OFS + 117.5, end: OFS + 120.5 },
  { text: "光Bash的安全文件就300KB", start: OFS + 120.5, end: OFS + 123.0 },
  { text: "第四 Token节省是一等公民 到处都在省钱", start: OFS + 123.0, end: OFS + 127.0 },
  { text: "拆完这些你就明白了", start: OFS + 127.0, end: OFS + 129.0 },
  { text: "生产级的Agent不是模型多聪明", start: OFS + 129.0, end: OFS + 131.5 },
  { text: "而是工程纪律有多严", start: OFS + 131.5, end: OFS + 133.0 },
  { text: "这才是Anthropic真正的护城河", start: OFS + 133.0, end: OFS + 134.2 },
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

// ========== Progress Bar ==========
const ProgressBar: React.FC = () => {
  const f = useCurrentFrame();
  const totalF = coverFrames + frames.reduce((a, b) => a + b, 0);
  const progress = f / totalF;

  let currentScene = -1;
  let accumulated = coverFrames;
  if (f >= coverFrames) {
    currentScene = 0;
    for (let i = 0; i < frames.length; i++) {
      if (f < accumulated + frames[i]) { currentScene = i; break; }
      accumulated += frames[i];
      if (i === frames.length - 1) currentScene = frames.length - 1;
    }
  }

  if (currentScene < 0) return null;

  return (
    <div style={{ position: "absolute", bottom: 120, left: 60, width: 960 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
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
      <div style={{ width: "100%", height: 6, borderRadius: 3, backgroundColor: "rgba(0,0,0,0.1)" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 3, backgroundColor: C.accent }} />
      </div>
    </div>
  );
};

// ========== Watermark ==========
const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", top: 30, right: 40,
    fontFamily: F, fontSize: 28, color: C.body, opacity: 0.5,
  }}>
    0x00AI
  </div>
);

// ========== Main Composition ==========
export const ToolsVideo: React.FC = () => {
  const f = useCurrentFrame();
  const totalF = coverFrames + frames.reduce((a, b) => a + b, 0);

  // BGM duration in seconds, need to loop
  const BGM_DUR = 109.14;
  const BGM_FRAMES = Math.ceil(BGM_DUR * FPS);
  const bgmLoops = Math.ceil(totalF / BGM_FRAMES);

  const bgmVolume = (frame: number) => {
    const fadeIn = interpolate(frame, [0, 30], [0, 0.06], { extrapolateRight: "clamp" });
    const fadeOut = interpolate(frame, [totalF - 30, totalF], [0.06, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return Math.min(fadeIn, fadeOut);
  };

  return (
    <AbsoluteFill>
      {/* BGM 循环：多段 Audio 首尾相接，衔接处无淡入淡出 */}
      {Array.from({ length: bgmLoops }, (_, i) => {
        const segStart = i * BGM_FRAMES;
        const segDur = Math.min(BGM_FRAMES, totalF - segStart);
        const segVolume = (localFrame: number) => {
          const globalFrame = segStart + localFrame;
          // 只在视频最开头1秒淡入，最结尾1秒淡出，中间恒定0.06
          const fadeIn = globalFrame < 30
            ? interpolate(globalFrame, [0, 30], [0, 0.06], { extrapolateRight: "clamp" })
            : 0.06;
          const fadeOut = globalFrame > totalF - 30
            ? interpolate(globalFrame, [totalF - 30, totalF], [0.06, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
            : 0.06;
          return Math.min(fadeIn, fadeOut);
        };
        return (
          <Sequence key={`bgm-${i}`} from={segStart} durationInFrames={segDur}>
            <Audio src={staticFile("bgm.mp3")} volume={segVolume} />
          </Sequence>
        );
      })}
      <Sequence from={0} durationInFrames={coverFrames}>
        <Cover />
      </Sequence>
      {[S1, S2, S3, S4, S5].map((Scene, i) => (
        <Sequence key={i} from={coverFrames + frames.slice(0, i).reduce((a, b) => a + b, 0)} durationInFrames={frames[i]}>
          <Scene />
        </Sequence>
      ))}
      <Subtitle />
      <ProgressBar />
      <Watermark />
    </AbsoluteFill>
  );
};
