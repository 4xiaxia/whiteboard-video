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
const dur = [23.1, 24.2, 21.1, 33.6, 28.8];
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

const T1: React.FC<{ children: string; x?: number; y?: number; color?: string; center?: boolean }> = ({ children, x = 0, y = 0, color = C.title, center = false }) => (
  <div style={{
    position: "absolute", left: center ? 0 : x, top: y, fontFamily: F, fontSize: 64, color, lineHeight: 1.2,
    width: center ? 1080 : "auto", textAlign: center ? "center" : "left"
  }}>{children}</div>
);

const T2: React.FC<{ children: string; x?: number; y?: number; color?: string; maxW?: number; center?: boolean; w?: number }> = ({ children, x = 0, y = 0, color = C.title, maxW, center = false, w }) => (
  <div style={{
    position: "absolute", left: x, top: y, fontFamily: F, fontSize: 40, color, lineHeight: 1.3, maxWidth: maxW,
    width: center ? (w ?? 1080) : "auto", textAlign: center ? "center" : "left"
  }}>{children}</div>
);

const T3: React.FC<{ children: string; x?: number; y?: number; color?: string; maxW?: number; center?: boolean; w?: number }> = ({ children, x = 0, y = 0, color = C.body, maxW, center = false, w }) => (
  <div style={{
    position: "absolute", left: x, top: y, fontFamily: F, fontSize: 26, color, lineHeight: 1.4, maxWidth: maxW,
    width: center ? (w ?? 1080) : "auto", textAlign: center ? "center" : "left"
  }}>{children}</div>
);

const A: React.FC<{ src: string; x: number; y: number; size: number }> = ({ src, x, y, size }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: size, height: size, objectFit: "contain" }} />
);

// ========== Scene 1: 你见过魔法去噪吗？ (23.1s) ==========
const S1: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(4 * FPS), text: "你用过AI画图吗？输入一行文字，几秒钟就能出来一张图。" },
    { startFrame: Math.ceil(4 * FPS), endFrame: Math.ceil(9 * FPS), text: "很多人觉得这像魔法，但其实背后的原理用一个词就能说清楚——去噪。" },
    { startFrame: Math.ceil(9 * FPS), endFrame: Math.ceil(14 * FPS), text: "对，你没听错。AI画图的过程，本质上就是从噪声图像里一点点把噪声去掉。" },
    { startFrame: Math.ceil(14 * FPS), endFrame: Math.ceil(18 * FPS), text: "直到一张清晰的图露出来。" },
    { startFrame: Math.ceil(18 * FPS), endFrame: Math.ceil(23 * FPS), text: "核心就两个字——扩散。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene1.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      <Fade delay={0}>
        <T1 y={60} center>AI画图=?</T1>
      </Fade>

      <Fade delay={2}>
        <Box x={190} y={160} w={700} h={80} fill={C.blue.bg} stroke={C.blue.border} seed={11} />
        <T2 y={175} center>输入文字 → 几秒出图</T2>
      </Fade>

      <Pop delay={4.5}>
        <A src="assets/noise.svg" x={140} y={280} size={260} />
        <T3 y={560} x={140} w={260} center color={C.body}>噪声图</T3>
      </Pop>

      <Fade delay={7.5}>
        <div style={{ position: "absolute", top: 380, left: 430, width: 120, height: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: F, fontSize: 48, color: C.arrow }}>→</span>
        </div>
      </Fade>

      <Pop delay={9.5}>
        <A src="assets/cat.svg" x={570} y={280} size={260} />
        <T3 y={560} x={570} w={260} center color={C.body}>清晰图</T3>
      </Pop>

      <Pop delay={14}>
        <T1 y={640} center color={C.accent}>去噪!</T1>
      </Pop>
    </AbsoluteFill>
  );
};

// ========== Scene 2: 扩散模型的逆向思维 (24.2s) ==========
const S2: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(4 * FPS), text: "扩散模型这个名字听着玄乎，但思路特别直观。" },
    { startFrame: Math.ceil(4 * FPS), endFrame: Math.ceil(9 * FPS), text: "想象一下，如果你有一张照片，然后一步步往上面撒盐——也就是加噪声。" },
    { startFrame: Math.ceil(9 * FPS), endFrame: Math.ceil(14 * FPS), text: "最终这张图会变成一团看不清的杂讯。这叫前向扩散。" },
    { startFrame: Math.ceil(14 * FPS), endFrame: Math.ceil(19 * FPS), text: "而AI做的事情完全反过来，从杂讯里一步一步往回推，还原出清晰的图像。" },
    { startFrame: Math.ceil(19 * FPS), endFrame: Math.ceil(24 * FPS), text: "这就是反向扩散，也是Diffusion的来源。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene2.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      <Fade delay={0}>
        <T1 y={55} center>扩散模型</T1>
      </Fade>

      <Pop delay={2}>
        <A src="assets/cat.svg" x={80} y={160} size={140} />
        <T3 y={320} x={80} w={140} center>原图</T3>
      </Pop>

      <Fade delay={4}>
        <div style={{ position: "absolute", top: 210, left: 250, width: 80, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: F, fontSize: 28, color: C.arrow }}>加噪→</span>
        </div>
      </Fade>

      <Pop delay={4.5}>
        <A src="assets/noise.svg" x={360} y={160} size={140} />
        <T3 y={320} x={360} w={140} center>杂讯</T3>
      </Pop>

      <Pop delay={7}>
        <Box x={560} y={160} w={440} h={140} fill={C.pink.bg} stroke={C.pink.border} seed={21} />
        <T2 y={185} x={560} w={440} center color={C.title}>前向扩散</T2>
        <T3 y={245} x={560} w={440} center>加噪/破坏</T3>
      </Pop>

      <Fade delay={10}>
        <div style={{ position: "absolute", top: 340, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.arrow }}>↓ 完全反转 ↓</div>
      </Fade>

      <Pop delay={12}>
        <Box x={80} y={440} w={920} h={150} fill={C.blue.bg} stroke={C.blue.border} seed={22} />
        <T2 y={465} x={80} w={920} center color={C.title}>反向扩散 (去噪/创造)</T2>
        <T3 y={525} x={80} w={920} center>从纯噪声一步步还原出清晰图像</T3>
      </Pop>

      <Fade delay={17}>
        <T2 y={650} center color={C.accent}>Stable Diffusion 的核心</T2>
      </Fade>
    </AbsoluteFill>
  );
};

// ========== Scene 3: 潜空间魔法 (21.1s) ==========
const S3: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(4 * FPS), text: "直接在像素上做扩散太慢了，一张高清图几百万个像素。" },
    { startFrame: Math.ceil(4 * FPS), endFrame: Math.ceil(8 * FPS), text: "顶级显卡也扛不住。工程师想了个绝妙的办法：" },
    { startFrame: Math.ceil(8 * FPS), endFrame: Math.ceil(13 * FPS), text: "先把图片压缩到更小的空间，这个压缩后的空间就叫潜空间（隐空间）。" },
    { startFrame: Math.ceil(13 * FPS), endFrame: Math.ceil(17 * FPS), text: "维度只有原图几十分之一，计算量降了一个数量级。" },
    { startFrame: Math.ceil(17 * FPS), endFrame: Math.ceil(21 * FPS), text: "普通显卡也能跑起来。这个压缩和解压靠VAE完成。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene3.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      <Fade delay={0}>
        <T1 y={55} center>为什么能跑这么快</T1>
      </Fade>

      <Pop delay={2}>
        <Box x={70} y={160} w={420} h={240} fill={C.pink.bg} stroke={C.pink.border} seed={31} />
        <T2 y={185} x={70} w={420} center>图片空间</T2>
        <T3 y={250} x={70} w={420} center>512 × 512 × 3</T3>
        <T3 y={295} x={70} w={420} center color={C.accent}>几百万维度</T3>
        <T3 y={355} x={70} w={420} center color={C.accent}>计算慢!</T3>
      </Pop>

      <Fade delay={5}>
        <div style={{ position: "absolute", top: 260, left: 510, width: 60, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: F, fontSize: 24, color: C.arrow }}>VAE<br/>↓↑</span>
        </div>
      </Fade>

      <Pop delay={5.5}>
        <Box x={590} y={180} w={420} h={200} fill={C.blue.bg} stroke={C.blue.border} seed={32} />
        <T2 y={205} x={590} w={420} center>潜空间</T2>
        <T3 y={255} x={590} w={420} center>64 × 64 × 4</T3>
        <T3 y={300} x={590} w={420} center color={C.accent}>~1.6万维度</T3>
        <T3 y={345} x={590} w={420} center color="#2D8B57">计算快!</T3>
      </Pop>

      <Pop delay={9}>
        <Box x={140} y={480} w={800} h={90} fill={C.yellow.bg} stroke={C.yellow.border} seed={33} />
        <T2 y={500} center color={C.title}>维度缩小约 48 倍! 普通显卡也能跑</T2>
      </Pop>

      <Fade delay={14}>
        <T2 y={630} center color={C.body}>VAE 编码器 = 压缩 / 解压器</T2>
      </Fade>
    </AbsoluteFill>
  );
};

// ========== Scene 4: 三大组件协同作战 (33.6s) ==========
const S4: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(4 * FPS), text: "潜空间里面具体发生了什么呢？靠三套班子配合工作。" },
    { startFrame: Math.ceil(4 * FPS), endFrame: Math.ceil(9 * FPS), text: "第一套是VAE，负责把图片压缩进潜空间，再把结果解压回来。" },
    { startFrame: Math.ceil(9 * FPS), endFrame: Math.ceil(15 * FPS), text: "第二套是U-Net，这是整个系统的核心大脑。它的工作是在潜空间里预测噪声。" },
    { startFrame: Math.ceil(15 * FPS), endFrame: Math.ceil(21 * FPS), text: "告诉你哪些像素该去掉多少。第三套是文本编码器。" },
    { startFrame: Math.ceil(21 * FPS), endFrame: Math.ceil(27 * FPS), text: "把你输入的文字变成AI能理解的数学表示，指导U-Net往哪个方向去噪。" },
    { startFrame: Math.ceil(27 * FPS), endFrame: Math.ceil(33 * FPS), text: "文字描述越精准，去噪方向就越准确，出来的图就越符合要求。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene4.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      <Fade delay={0}>
        <T1 y={50} center>三大组件</T1>
      </Fade>

      <Pop delay={2.5}>
        <Box x={140} y={140} w={800} h={200} fill={C.blue.bg} stroke={C.blue.border} seed={41} />
        <T2 y={165} x={140} w={800} center color={C.title}>② U-Net — 核心大脑</T2>
        <T3 y={225} x={140} w={800} center>在潜空间中 预测并去除噪声</T3>
        <T3 y={275} x={140} w={800} center color={C.body}>判断每个位置该减多少噪声</T3>
      </Pop>

      <Pop delay={7}>
        <Box x={70} y={400} w={300} h={140} fill={C.pink.bg} stroke={C.pink.border} seed={42} />
        <T2 y={420} x={70} w={300} center color={C.title}>① VAE</T2>
        <T3 y={470} x={70} w={300} center>压缩 ↔ 解压</T3>
        <T3 y={510} x={70} w={300} center color={C.body}>进出潜空间</T3>
      </Pop>

      <Pop delay={10}>
        <Box x={710} y={400} w={300} h={140} fill={C.yellow.bg} stroke={C.yellow.border} seed={43} />
        <T2 y={420} x={710} w={300} center color={C.title}>③ 文本编码器</T2>
        <T3 y={470} x={710} w={300} center>文字 → 数学向量</T3>
        <T3 y={510} x={710} w={300} center color={C.body}>指导去噪方向</T3>
      </Pop>

      <Fade delay={17}>
        <T2 y={600} center color={C.accent}>三套班子配合</T2>
        <T2 y={660} center color={C.accent}>文字越精准 → 图越符合预期</T2>
      </Fade>
    </AbsoluteFill>
  );
};

// ========== Scene 5: AI不是在创造,是在猜 (28.8s) — 收尾 ==========
const S5: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(5 * FPS), text: "说到这里，你应该明白了。AI画图这件事，本质上不是一个创造过程。" },
    { startFrame: Math.ceil(5 * FPS), endFrame: Math.ceil(11 * FPS), text: "而是一个超级复杂的猜的过程。给你一堆雪花点，让你猜它原本是什么图。" },
    { startFrame: Math.ceil(11 * FPS), endFrame: Math.ceil(17 * FPS), text: "而且要猜得跟训练数据里的某张图很像。Stable Diffusion厉害的地方不在于它会思考。" },
    { startFrame: Math.ceil(17 * FPS), endFrame: Math.ceil(23 * FPS), text: "而在于它在几十亿张图片上学到了人类视觉世界的规律，所以它能猜得很准。" },
    { startFrame: Math.ceil(23 * FPS), endFrame: Math.ceil(29 * FPS), text: "下次再用AI画图的时候你就知道啦——它不是魔法师，是个记性超好的猜测高手。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene5.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      <Fade delay={0}>
        <T1 y={60} center>本质是什么?</T1>
      </Fade>

      <Pop delay={2.5}>
        <Box x={100} y={160} w={400} h={120} fill={C.pink.bg} stroke={C.pink.border} seed={51} />
        <T2 y={185} x={100} w={400} center>❌ 创造</T2>
        <T3 y={235} x={100} w={400} center>AI不会凭空想象</T3>
      </Pop>

      <Pop delay={4.5}>
        <Box x={580} y={160} w={400} h={120} fill={C.blue.bg} stroke={C.blue.border} seed={52} />
        <T2 y={185} x={580} w={400} center>✅ 猜测</T2>
        <T3 y={235} x={580} w={400} center>从噪声中还原</T3>
      </Pop>

      <Pop delay={7}>
        <A src="assets/noise.svg" x={220} y={330} size={180} />
        <div style={{ position: "absolute", top: 400, left: 430, width: 80, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: F, fontSize: 32, color: C.arrow }}>→</span>
        </div>
        <A src="assets/cat.svg" x={550} y={330} size={180} />
      </Pop>

      <Pop delay={14}>
        <Box x={100} y={570} w={880} h={180} fill={C.dark.bg} stroke={C.dark.border} seed={53} />
        <T2 y={600} x={100} w={880} center color={C.white}>不是魔法师</T2>
        <T2 y={660} x={100} w={880} center color="#E8C878">是记性超好的猜测高手</T2>
        <T3 y={710} x={100} w={880} center color="#A0AEC0">在几十亿张图上学会了视觉规律</T3>
      </Pop>
    </AbsoluteFill>
  );
};

// ========== Subtitle Component ==========
interface SubtitleEntry {
  startFrame: number;
  endFrame: number;
  text: string;
}

const Subtitle: React.FC<{ entries: SubtitleEntry[] }> = ({ entries }) => {
  const f = useCurrentFrame();
  const current = entries.find(e => f >= e.startFrame && f < e.endFrame);

  if (!current) return null;

  const o = interpolate(f, [current.startFrame, current.startFrame + 6, current.endFrame - 6, current.endFrame],
    [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{
      position: "absolute", bottom: 80, left: 40, right: 40, textAlign: "center",
      backgroundColor: "rgba(45, 55, 72, 0.9)", padding: "16px 24px", borderRadius: 12,
      opacity: o,
    }}>
      <div style={{
        fontFamily: F, fontSize: 28, color: C.white, lineHeight: 1.5,
      }}>{current.text}</div>
    </div>
  );
};

// ========== Watermark Component ==========
const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", right: 20, top: 20,
    fontFamily: F, fontSize: 24, color: C.title,
    opacity: 0.5, fontWeight: "bold"
  }}>0x00AI</div>
);

const ProgressBar: React.FC<{ scene: number; totalScenes: number }> = ({ scene, totalScenes }) => {
  const progress = scene / totalScenes;
  return (
    <div style={{
      position: "absolute", bottom: 16, left: 0, right: 0, height: 6,
      backgroundColor: "rgba(0,0,0,0.1)", overflow: "hidden"
    }}>
      <div style={{
        height: "100%", width: `${progress * 100}%`, backgroundColor: C.accent,
        transition: "width 0.3s ease"
      }} />
      <div style={{
        position: "absolute", bottom: 12, left: 16, fontFamily: F, fontSize: 20,
        color: C.body, fontWeight: "bold"
      }}>{scene}/{totalScenes}</div>
    </div>
  );
};

// ========== Main Composition ==========
export const SdVideo: React.FC = () => {
  const config = useVideoConfig();

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={coverFrames}>
        <AbsoluteFill style={{ backgroundColor: C.bg }}>
          <Grid />
          <Watermark />
        </AbsoluteFill>
      </Sequence>

      <Sequence from={coverFrames} durationInFrames={frames[0]}>
        <S1 />
        <Watermark />
        <ProgressBar scene={1} totalScenes={5} />
      </Sequence>

      <Sequence from={coverFrames + frames[0]} durationInFrames={frames[1]}>
        <S2 />
        <Watermark />
        <ProgressBar scene={2} totalScenes={5} />
      </Sequence>

      <Sequence from={coverFrames + frames[0] + frames[1]} durationInFrames={frames[2]}>
        <S3 />
        <Watermark />
        <ProgressBar scene={3} totalScenes={5} />
      </Sequence>

      <Sequence from={coverFrames + frames[0] + frames[1] + frames[2]} durationInFrames={frames[3]}>
        <S4 />
        <Watermark />
        <ProgressBar scene={4} totalScenes={5} />
      </Sequence>

      <Sequence from={coverFrames + frames[0] + frames[1] + frames[2] + frames[3]} durationInFrames={frames[4]}>
        <S5 />
        <Watermark />
        <ProgressBar scene={5} totalScenes={5} />
      </Sequence>

      <Audio
        src={staticFile("bgm.mp3")}
        volume={(frame: number) => {
          const totalF = config.durationInFrames;
          const fadeIn = interpolate(frame, [0, 30], [0, 0.06], { extrapolateRight: "clamp" });
          const fadeOut = interpolate(frame, [totalF - 30, totalF], [0.06, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          return Math.min(fadeIn, fadeOut);
        }}
      />
    </AbsoluteFill>
  );
};
