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
// Scene 1: 26.13s, Scene 2: 32.80s, Scene 3: 34.53s, Scene 4: 31.87s, Scene 5: 26.93s
const COVER_SEC = 0.5;
const coverFrames = Math.ceil(COVER_SEC * FPS);
const dur = [26.13, 32.80, 34.53, 31.87, 26.93];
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

const T1: React.FC<{ children: string; x?: number; y?: number; color?: string; center?: boolean }> = ({ children, x = 0, y = 0, color = C.title, center = false }) => (
  <div style={{
    position: "absolute", left: center ? 0 : x, top: y, fontFamily: F, fontSize: 64, color, lineHeight: 1.3,
    width: center ? 1080 : "auto", textAlign: center ? "center" : "left"
  }}>{children}</div>
);

const T2: React.FC<{ children: string; x?: number; y?: number; color?: string; maxW?: number; center?: boolean }> = ({ children, x = 0, y = 0, color = C.title, maxW, center = false }) => (
  <div style={{
    position: "absolute", left: center ? 0 : x, top: y, fontFamily: F, fontSize: 40, color, lineHeight: 1.4, maxWidth: maxW,
    width: center ? 1080 : "auto", textAlign: center ? "center" : "left"
  }}>{children}</div>
);

const T3: React.FC<{ children: string; x?: number; y?: number; color?: string; maxW?: number; center?: boolean }> = ({ children, x = 0, y = 0, color = C.body, maxW, center = false }) => (
  <div style={{
    position: "absolute", left: center ? 0 : x, top: y, fontFamily: F, fontSize: 26, color, lineHeight: 1.5, maxWidth: maxW,
    width: center ? 1080 : "auto", textAlign: center ? "center" : "left"
  }}>{children}</div>
);

const A: React.FC<{ src: string; x: number; y: number; size: number }> = ({ src, x, y, size }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", left: x, top: y, width: size, height: size, objectFit: "contain" }} />
);

// ========== Scene 1: Skill是什么——新人变老手 (26.13s) ==========
const S1: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(5 * FPS), text: "你有没有这种感觉? 让AI写代码,每次都得从头教它各种上下文。" },
    { startFrame: Math.ceil(5 * FPS), endFrame: Math.ceil(10 * FPS), text: "就像带一个永远记不住事的新人。" },
    { startFrame: Math.ceil(10 * FPS), endFrame: Math.ceil(14 * FPS), text: "Skill就是解决这个问题的。" },
    { startFrame: Math.ceil(14 * FPS), endFrame: Math.ceil(19 * FPS), text: "说白了,它就是一个操作手册,把你的经验打包成AI能理解的指令集。" },
    { startFrame: Math.ceil(19 * FPS), endFrame: Math.ceil(26 * FPS), text: "装了Skill之后,AI就从新人,变成了照着手册就能干的老手。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene1.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      {/* 标题 */}
      <Fade delay={0}>
        <T1 y={100} center>Skill是什么?</T1>
      </Fade>

      {/* 迷茫小人 */}
      <Pop delay={2}>
        <A src="assets/confused.svg" x={100} y={350} size={250} />
        <T2 y={650} x={80} color={C.title}>裸AI = 新人</T2>
      </Pop>

      {/* 箭头 */}
      <Fade delay={5}>
        <div style={{ position: "absolute", top: 480, left: 450, width: 180, height: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontFamily: F, fontSize: 56, color: C.arrow }}>→</span>
        </div>
      </Fade>

      {/* 自信小人 */}
      <Pop delay={8}>
        <A src="assets/confident.svg" x={730} y={350} size={250} />
        <T2 y={650} x={730} color={C.accent}>装了Skill = 老手</T2>
      </Pop>

      {/* 底部文字 */}
      <Fade delay={11}>
        <T2 y={1100} center>把经验打包成</T2>
        <T2 y={1170} center color={C.accent}>AI能理解的指令集</T2>
      </Fade>
    </AbsoluteFill>
  );
};

// ========== Scene 2: 三层加载机制 (32.80s) ==========
const S2: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(3 * FPS), text: "知道了Skill是什么,那它底层是怎么运作的?" },
    { startFrame: Math.ceil(3 * FPS), endFrame: Math.ceil(6 * FPS), text: "这个机制决定了你该怎么写。" },
    { startFrame: Math.ceil(6 * FPS), endFrame: Math.ceil(10 * FPS), text: "Anthropic设计了三层渐进加载。" },
    { startFrame: Math.ceil(10 * FPS), endFrame: Math.ceil(15 * FPS), text: "第一层是元数据,name加description,始终驻留在上下文里。" },
    { startFrame: Math.ceil(15 * FPS), endFrame: Math.ceil(19 * FPS), text: "第二层是SKILL.md正文,触发时才加载,是核心指令。" },
    { startFrame: Math.ceil(19 * FPS), endFrame: Math.ceil(23 * FPS), text: "第三层是脚本和参考资料,执行中按需读取。" },
    { startFrame: Math.ceil(23 * FPS), endFrame: Math.ceil(28 * FPS), text: "记住一个原则:第一层越精准越好,第二层越精简越好,第三层放心放。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene2.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      {/* 标题 */}
      <Fade delay={0}>
        <T1 y={80} center>三层渐进加载</T1>
      </Fade>

      {/* L1 - 蓝色Box */}
      <Pop delay={2.5}>
        <Box x={80} y={280} w={920} h={140} fill={C.blue.bg} stroke={C.blue.border} seed={101} />
        <T2 y={300} center color={C.title}>L1: 元数据 (常驻)</T2>
        <T3 y={360} center color={C.body}>name + description</T3>
      </Pop>

      {/* 箭头1 */}
      <Fade delay={5.5}>
        <div style={{ position: "absolute", top: 450, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.arrow }}>↓</div>
      </Fade>

      {/* L2 - 黄色Box */}
      <Pop delay={6}>
        <Box x={80} y={530} w={920} h={140} fill={C.yellow.bg} stroke={C.yellow.border} seed={102} />
        <T2 y={550} center color={C.title}>L2: SKILL.md (触发时)</T2>
        <T3 y={610} center color={C.body}>核心指令</T3>
      </Pop>

      {/* 箭头2 */}
      <Fade delay={9.5}>
        <div style={{ position: "absolute", top: 700, width: 1080, textAlign: "center", fontFamily: F, fontSize: 40, color: C.arrow }}>↓</div>
      </Fade>

      {/* L3 - 粉色Box */}
      <Pop delay={10}>
        <Box x={80} y={780} w={920} h={140} fill={C.pink.bg} stroke={C.pink.border} seed={103} />
        <T2 y={800} center color={C.title}>L3: 脚本/资料 (按需)</T2>
        <T3 y={860} center color={C.body}>执行时读取</T3>
      </Pop>

      {/* 原则 */}
      <Fade delay={12}>
        <T1 y={1050} center color={C.accent}>L1精准</T1>
        <T1 y={1140} center color={C.accent}>L2精简</T1>
        <T1 y={1230} center color={C.accent}>L3放心放</T1>
      </Fade>
    </AbsoluteFill>
  );
};

// ========== Scene 3: 写好Skill的四个关键 (34.53s) ==========
const S3: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(3 * FPS), text: "理解了加载机制,咱们来看写好Skill的四个关键技巧。" },
    { startFrame: Math.ceil(3 * FPS), endFrame: Math.ceil(8 * FPS), text: "第一,Description写好了就成功了一半。AI靠它判断该不该触发。" },
    { startFrame: Math.ceil(8 * FPS), endFrame: Math.ceil(12 * FPS), text: "第二,开头就说清楚做什么,为什么,怎么判断要不要做。" },
    { startFrame: Math.ceil(12 * FPS), endFrame: Math.ceil(18 * FPS), text: "第三,多给Before和After的对比,AI看代码示例比看文字描述准确得多。" },
    { startFrame: Math.ceil(18 * FPS), endFrame: Math.ceil(24 * FPS), text: "第四,每个关键步骤之间加检查点,别一口气跑完才验证。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene3.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      {/* 标题 */}
      <Fade delay={0}>
        <T1 y={80} center>四个关键技巧</T1>
      </Fade>

      {/* ① Description决定触发 */}
      <Pop delay={2}>
        <Box x={80} y={220} w={920} h={130} fill={C.blue.bg} stroke={C.blue.border} seed={201} />
        <T2 y={235} center color={C.title}>① Description决定触发</T2>
        <T3 y={285} center color={C.body}>写得好就成功一半</T3>
      </Pop>

      {/* ② 开头说清 */}
      <Pop delay={5}>
        <Box x={80} y={390} w={920} h={130} fill={C.yellow.bg} stroke={C.yellow.border} seed={202} />
        <T2 y={405} center color={C.title}>② 开头说清做什么/为什么</T2>
        <T3 y={455} center color={C.body}>判断要不要做</T3>
      </Pop>

      {/* ③ Before/After对比 */}
      <Pop delay={8}>
        <Box x={80} y={560} w={920} h={130} fill={C.pink.bg} stroke={C.pink.border} seed={203} />
        <T2 y={575} center color={C.title}>③ Before/After代码对比</T2>
        <T3 y={625} center color={C.body}>代码示例准确得多</T3>
      </Pop>

      {/* ④ 关键步骤加检查点 */}
      <Pop delay={11}>
        <Box x={80} y={730} w={920} h={130} fill={C.blue.bg} stroke={C.blue.border} seed={204} />
        <T2 y={745} center color={C.title}>④ 关键步骤加检查点</T2>
        <T3 y={795} center color={C.body}>别一口气跑完才验证</T3>
      </Pop>
    </AbsoluteFill>
  );
};

// ========== Scene 4: 别踩这些坑 (31.87s) ==========
const S4: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(3 * FPS), text: "知道怎么写对了,还得知道怎么写错的。" },
    { startFrame: Math.ceil(3 * FPS), endFrame: Math.ceil(6 * FPS), text: "这几个坑我见过太多人踩了。" },
    { startFrame: Math.ceil(6 * FPS), endFrame: Math.ceil(10 * FPS), text: "第一个,大杂烩。一个Skill塞三四件不相关的事。" },
    { startFrame: Math.ceil(10 * FPS), endFrame: Math.ceil(14 * FPS), text: "第二个,Description全是内部黑话,AI完全匹配不上。" },
    { startFrame: Math.ceil(14 * FPS), endFrame: Math.ceil(18 * FPS), text: "第三个,只有文字描述没有代码示例,AI全靠猜。" },
    { startFrame: Math.ceil(18 * FPS), endFrame: Math.ceil(22 * FPS), text: "第四个,步骤之间没有验证点,跑到最后才发现中间早就偏了。" },
    { startFrame: Math.ceil(22 * FPS), endFrame: Math.ceil(28 * FPS), text: "记住,一个Skill只管一件事,这是最核心的原则。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene4.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      {/* 标题 */}
      <Fade delay={0}>
        <T1 y={80} center>别踩这些坑</T1>
      </Fade>

      {/* ❌ 大杂烩 */}
      <Pop delay={2}>
        <Box x={80} y={220} w={920} h={130} fill={C.pink.bg} stroke={C.pink.border} seed={301} />
        <T2 y={235} center color={C.title}>❌ 大杂烩</T2>
        <T3 y={285} center color={C.body}>一个Skill塞三四件事</T3>
      </Pop>

      {/* ❌ Description黑话 */}
      <Pop delay={4}>
        <Box x={80} y={390} w={920} h={130} fill={C.pink.bg} stroke={C.pink.border} seed={302} />
        <T2 y={405} center color={C.title}>❌ Description全是黑话</T2>
        <T3 y={455} center color={C.body}>AI完全匹配不上</T3>
      </Pop>

      {/* ❌ 没有代码示例 */}
      <Pop delay={6}>
        <Box x={80} y={560} w={920} h={130} fill={C.pink.bg} stroke={C.pink.border} seed={303} />
        <T2 y={575} center color={C.title}>❌ 没有代码示例</T2>
        <T3 y={625} center color={C.body}>AI全靠猜</T3>
      </Pop>

      {/* ❌ 没有验证点 */}
      <Pop delay={8}>
        <Box x={80} y={730} w={920} h={130} fill={C.pink.bg} stroke={C.pink.border} seed={304} />
        <T2 y={745} center color={C.title}>❌ 步骤间没有验证点</T2>
        <T3 y={795} center color={C.body}>跑到最后才发现早就偏了</T3>
      </Pop>

      {/* 核心原则 */}
      <Fade delay={12}>
        <T1 y={1100} center color={C.accent}>一个Skill</T1>
        <T1 y={1190} center color={C.accent}>只管一件事</T1>
      </Fade>
    </AbsoluteFill>
  );
};

// ========== Scene 5: 一句话总结 (26.93s) ==========
const S5: React.FC = () => {
  const subtitles: SubtitleEntry[] = [
    { startFrame: 0, endFrame: Math.ceil(2 * FPS), text: "最后总结一下,写好Skill的三个核心。" },
    { startFrame: Math.ceil(2 * FPS), endFrame: Math.ceil(5 * FPS), text: "第一,Description决定触发,所以要写得清楚。" },
    { startFrame: Math.ceil(5 * FPS), endFrame: Math.ceil(8 * FPS), text: "第二,代码示例决定质量,对着例子写总比对着文字写准。" },
    { startFrame: Math.ceil(8 * FPS), endFrame: Math.ceil(11 * FPS), text: "第三,检查点决定可靠性,不要指望一把梭哈能对。" },
    { startFrame: Math.ceil(11 * FPS), endFrame: Math.ceil(19 * FPS), text: "记住最后这句话:写Skill不是写文档,是在做知识工程。" },
    { startFrame: Math.ceil(19 * FPS), endFrame: Math.ceil(27 * FPS), text: "把你的经验编码成机器能执行的指令,这才是Skill的价值。" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg }}>
      <Grid />
      <Audio src={staticFile("audio/scene5.wav")} volume={3.0} />
      <Subtitle entries={subtitles} />

      {/* 标题 */}
      <Fade delay={0}>
        <T1 y={80} center>一句话总结</T1>
      </Fade>

      {/* 三个要点 */}
      <Pop delay={1.5}>
        <Badge n={1} x={495} y={200} color={C.accent} />
        <T2 y={270} center>Description决定触发</T2>
      </Pop>

      <Pop delay={3}>
        <Badge n={2} x={495} y={360} color={C.accent} />
        <T2 y={430} center>示例决定质量</T2>
      </Pop>

      <Pop delay={4.5}>
        <Badge n={3} x={495} y={520} color={C.accent} />
        <T2 y={590} center>检查点决定可靠性</T2>
      </Pop>

      {/* 金句 */}
      <Fade delay={7}>
        <T1 y={900} center color={C.accent}>写Skill不是</T1>
        <T1 y={990} center color={C.accent}>写文档</T1>
        <T2 y={1100} center>是在做知识工程</T2>
      </Fade>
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
      position: "absolute", bottom: 50, left: 0, right: 0, textAlign: "center",
      backgroundColor: "rgba(45, 55, 72, 0.85)", paddingY: 12, paddingX: 20,
      opacity: o,
    }}>
      <div style={{
        fontFamily: F, fontSize: 28, color: C.white, lineHeight: 1.5,
        maxWidth: 1000, margin: "0 auto",
      }}>{current.text}</div>
    </div>
  );
};

// ========== Watermark Component ==========
const Watermark: React.FC = () => (
  <div style={{
    position: "absolute", right: 20, top: 30,
    fontFamily: F, fontSize: 28, color: C.title,
    opacity: 0.5, fontWeight: "bold"
  }}>0x00AI</div>
);

const ProgressBar: React.FC<{ scene: number; totalScenes: number }> = ({ scene, totalScenes }) => {
  const progress = scene / totalScenes;
  return (
    <div style={{
      position: "absolute", bottom: 20, left: 0, right: 0, height: 8,
      backgroundColor: "rgba(0,0,0,0.1)", overflow: "hidden"
    }}>
      <div style={{
        height: "100%", width: `${progress * 100}%`, backgroundColor: C.accent,
        transition: "width 0.3s ease"
      }} />
      <div style={{
        position: "absolute", bottom: 15, left: 20, fontFamily: F, fontSize: 22,
        color: C.body, fontWeight: "bold"
      }}>{scene}/{totalScenes}</div>
    </div>
  );
};

// ========== Main Composition ==========
export const SkillVideo: React.FC = () => {
  const config = useVideoConfig();

  return (
    <AbsoluteFill>
      {/* Cover */}
      <Sequence from={0} durationInFrames={coverFrames}>
        <AbsoluteFill style={{
          backgroundColor: C.bg,
          backgroundImage: `url(${staticFile("assets/cover_skill.png")})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}>
          <Grid />
          <Watermark />
        </AbsoluteFill>
      </Sequence>

      {/* Scene 1 */}
      <Sequence from={coverFrames} durationInFrames={frames[0]}>
        <S1 />
        <Watermark />
        <ProgressBar scene={1} totalScenes={5} />
      </Sequence>

      {/* Scene 2 */}
      <Sequence from={coverFrames + frames[0]} durationInFrames={frames[1]}>
        <S2 />
        <Watermark />
        <ProgressBar scene={2} totalScenes={5} />
      </Sequence>

      {/* Scene 3 */}
      <Sequence from={coverFrames + frames[0] + frames[1]} durationInFrames={frames[2]}>
        <S3 />
        <Watermark />
        <ProgressBar scene={3} totalScenes={5} />
      </Sequence>

      {/* Scene 4 */}
      <Sequence from={coverFrames + frames[0] + frames[1] + frames[2]} durationInFrames={frames[3]}>
        <S4 />
        <Watermark />
        <ProgressBar scene={4} totalScenes={5} />
      </Sequence>

      {/* Scene 5 */}
      <Sequence from={coverFrames + frames[0] + frames[1] + frames[2] + frames[3]} durationInFrames={frames[4]}>
        <S5 />
        <Watermark />
        <ProgressBar scene={5} totalScenes={5} />
      </Sequence>

      {/* BGM */}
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
