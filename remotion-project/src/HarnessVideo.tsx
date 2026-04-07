import React, { useEffect, useRef } from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";
import rough from "roughjs";
import "@fontsource/zcool-kuaile";

// ========== Design Tokens ==========
const colors = {
  background: "#F5F5F0",
  gridLine: "#E0DDD5",
  pink: { bg: "#FDE8E8", border: "#E8A0A0" },
  blue: { bg: "#E0EEFF", border: "#8BB8E8" },
  yellow: { bg: "#FFF5E0", border: "#E8C878" },
  darkBlue: { bg: "#2D3748", border: "#1A202C" },
  text: { title: "#2D3748", body: "#4A5568", emphasis: "#C05050", white: "#FFFFFF" },
  arrow: "#6B7280",
};
const ff = "'ZCOOL KuaiLe', sans-serif";

// ========== Audio durations (from TTS) ==========
const sceneDurations = {
  scene1: 16.1,
  scene2: 14.5,
  scene3: 16.4,
  scene4: 15.7,
};
const FPS = 30;
const TRANSITION = 1; // 1s transition between scenes

const toFrames = (sec: number) => Math.ceil(sec * FPS);
const scene1Frames = toFrames(sceneDurations.scene1 + TRANSITION);
const scene2Frames = toFrames(sceneDurations.scene2 + TRANSITION);
const scene3Frames = toFrames(sceneDurations.scene3 + TRANSITION);
const scene4Frames = toFrames(sceneDurations.scene4 + TRANSITION);
const totalFrames = scene1Frames + scene2Frames + scene3Frames + scene4Frames;

// ========== Grid Paper Background ==========
const GridPaper: React.FC = () => {
  const gridSize = 100;
  const lines: React.ReactNode[] = [];
  for (let x = 0; x <= 1080; x += gridSize) {
    lines.push(<line key={`v${x}`} x1={x} y1={0} x2={x} y2={1920} stroke={colors.gridLine} strokeWidth={0.5} />);
  }
  for (let y = 0; y <= 1920; y += gridSize) {
    lines.push(<line key={`h${y}`} x1={0} y1={y} x2={1080} y2={y} stroke={colors.gridLine} strokeWidth={0.5} />);
  }
  return <svg width={1080} height={1920} style={{ position: "absolute", top: 0, left: 0 }}>{lines}</svg>;
};

// ========== FadeIn wrapper ==========
const FadeIn: React.FC<{ delay?: number; children: React.ReactNode }> = ({ delay = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [delay * fps, delay * fps + 15], [0, 1], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  const y = interpolate(frame, [delay * fps, delay * fps + 15], [30, 0], { extrapolateRight: "clamp", extrapolateLeft: "clamp" });
  return <div style={{ opacity, transform: `translateY(${y}px)` }}>{children}</div>;
};

// ========== SpringIn wrapper ==========
const SpringIn: React.FC<{ delay?: number; children: React.ReactNode }> = ({ delay = 0, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const delayFrames = Math.floor(delay * fps);
  const s = spring({ frame: frame - delayFrames, fps, config: { stiffness: 100, damping: 15 } });
  const scale = frame < delayFrames ? 0 : s;
  return <div style={{ transform: `scale(${scale})`, transformOrigin: "center center" }}>{children}</div>;
};

// ========== HandDrawnBox ==========
const HandDrawnBox: React.FC<{
  x: number; y: number; width: number; height: number;
  fillColor: string; strokeColor: string;
  dashed?: boolean; seed?: number;
}> = ({ x, y, width, height, fillColor, strokeColor, dashed, seed }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const rc = rough.canvas(canvas);
    rc.rectangle(10, 10, width - 20, height - 20, {
      fill: fillColor, fillStyle: "solid", stroke: strokeColor, strokeWidth: 2,
      roughness: 1.5, bowing: 1, seed: seed || 42,
      strokeLineDash: dashed ? [8, 4] : undefined,
    });
  }, [width, height, fillColor, strokeColor, dashed, seed]);
  return <canvas ref={canvasRef} width={width} height={height} style={{ position: "absolute", left: x, top: y }} />;
};

// ========== HandDrawnArrow ==========
const HandDrawnArrow: React.FC<{
  x: number; y: number; width: number; height: number;
  direction?: "down" | "right"; seed?: number; color?: string;
}> = ({ x, y, width, height, direction = "down", seed = 500, color = colors.arrow }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const rc = rough.canvas(canvas);
    if (direction === "down") {
      const cx = width / 2;
      rc.rectangle(cx - width * 0.175, 4, width * 0.35, height * 0.5, {
        fill: color, fillStyle: "solid", stroke: color, strokeWidth: 1.5, roughness: 0.8, seed,
      });
      rc.polygon([[cx - width * 0.4, height * 0.5], [cx + width * 0.4, height * 0.5], [cx, height - 4]], {
        fill: color, fillStyle: "solid", stroke: color, strokeWidth: 1.5, roughness: 0.8, seed: seed + 1,
      });
    } else {
      const cy = height / 2;
      rc.rectangle(4, cy - height * 0.175, width * 0.5, height * 0.35, {
        fill: color, fillStyle: "solid", stroke: color, strokeWidth: 1.5, roughness: 0.8, seed,
      });
      rc.polygon([[width * 0.5, cy - height * 0.4], [width * 0.5, cy + height * 0.4], [width - 4, cy]], {
        fill: color, fillStyle: "solid", stroke: color, strokeWidth: 1.5, roughness: 0.8, seed: seed + 1,
      });
    }
  }, [width, height, direction, seed, color]);
  return <canvas ref={canvasRef} width={width} height={height} style={{ position: "absolute", left: x, top: y }} />;
};

// ========== NumberBadge ==========
const NumberBadge: React.FC<{ num: number; x: number; y: number; color: string }> = ({ num, x, y, color }) => (
  <div style={{
    position: "absolute", left: x, top: y, width: 50, height: 50, borderRadius: "50%",
    backgroundColor: color, display: "flex", alignItems: "center", justifyContent: "center",
    fontFamily: ff, fontSize: 28, fontWeight: 700, color: "white",
  }}>{num}</div>
);

// ========== Network Illustration (roughjs) ==========
const NetworkIllustration: React.FC<{ x: number; y: number; size: number; seed?: number }> = ({ x, y, size, seed = 700 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, size, size);
    const rc = rough.canvas(canvas);
    const cx = size / 2, cy = size / 2, r = size * 0.3;
    // Outer ring of nodes
    const nodes: [number, number][] = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
      nodes.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
    }
    // Connect nodes
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (Math.random() > 0.4) {
          rc.line(nodes[i][0], nodes[i][1], nodes[j][0], nodes[j][1], {
            stroke: "#2D3748", strokeWidth: 2.5, roughness: 0.5, seed: seed + i * 10 + j,
          });
        }
      }
    }
    // Draw nodes
    nodes.forEach((n, i) => {
      rc.circle(n[0], n[1], 24, {
        fill: i % 2 === 0 ? "#E8A0A0" : "#8BB8E8", fillStyle: "solid",
        stroke: "#2D3748", strokeWidth: 2, roughness: 0.8, seed: seed + 100 + i,
      });
    });
    // Center node
    rc.circle(cx, cy, 30, {
      fill: "#FFF5E0", fillStyle: "solid",
      stroke: "#2D3748", strokeWidth: 2.5, roughness: 0.8, seed: seed + 200,
    });
  }, [size, seed]);
  return <canvas ref={canvasRef} width={size} height={size} style={{ position: "absolute", left: x, top: y }} />;
};

// ========== Scene 1: What is Harness ==========
const Scene1: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.background }}>
    <GridPaper />
    <Audio src={staticFile("audio/scene1.wav")} />

    <FadeIn delay={0}>
      <div style={{ position: "absolute", left: 80, top: 80, fontFamily: ff, fontSize: 64, fontWeight: 700, color: colors.text.title }}>
        什么是 Harness?
      </div>
    </FadeIn>

    {/* 插图区域 */}
    <SpringIn delay={0.5}>
      <NetworkIllustration x={340} y={200} size={400} seed={701} />
    </SpringIn>

    {/* 公式 */}
    <FadeIn delay={1.5}>
      <HandDrawnBox x={120} y={650} width={840} height={120}
        fillColor={colors.darkBlue.bg} strokeColor={colors.darkBlue.border} seed={111} />
      <div style={{
        position: "absolute", left: 160, top: 670,
        fontFamily: ff, fontSize: 52, color: colors.text.white,
      }}>
        Agent = Model + Harness
      </div>
    </FadeIn>

    {/* 要点 */}
    <FadeIn delay={3}>
      <HandDrawnBox x={60} y={850} width={960} height={420}
        fillColor={colors.pink.bg} strokeColor={colors.pink.border} dashed seed={112} />
      <div style={{ position: "absolute", left: 100, top: 880, fontFamily: ff, fontSize: 40, color: colors.text.title }}>
        Demo 惊艳，上线即崩
      </div>
      <div style={{ position: "absolute", left: 100, top: 950, fontFamily: ff, fontSize: 26, color: colors.text.body, maxWidth: 860 }}>
        问题不在模型，在模型外面的工程系统
      </div>
      <div style={{ position: "absolute", left: 100, top: 1020, fontFamily: ff, fontSize: 40, color: colors.text.emphasis }}>
        像马具一样
      </div>
      <div style={{ position: "absolute", left: 100, top: 1090, fontFamily: ff, fontSize: 26, color: colors.text.body, maxWidth: 860 }}>
        让 AI 的能力可控、可用、可持续地输出
      </div>
    </FadeIn>
  </AbsoluteFill>
);

// ========== Scene 2: Core Architecture ==========
const Scene2: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.background }}>
    <GridPaper />
    <Audio src={staticFile("audio/scene2.wav")} />

    <FadeIn delay={0}>
      <div style={{ position: "absolute", left: 80, top: 80, fontFamily: ff, fontSize: 64, fontWeight: 700, color: colors.text.title }}>
        核心架构
      </div>
    </FadeIn>

    {/* 外壳 */}
    <FadeIn delay={0.8}>
      <HandDrawnBox x={60} y={250} width={960} height={700}
        fillColor={colors.blue.bg} strokeColor={colors.blue.border} seed={201} />
      <div style={{ position: "absolute", left: 100, top: 270, fontFamily: ff, fontSize: 40, color: colors.text.title }}>
        确定性外壳
      </div>
    </FadeIn>

    {/* 内核 */}
    <SpringIn delay={1.5}>
      <HandDrawnBox x={200} y={420} width={680} height={300}
        fillColor={colors.yellow.bg} strokeColor={colors.yellow.border} seed={202} />
      <div style={{ position: "absolute", left: 340, top: 510, fontFamily: ff, fontSize: 52, color: colors.text.title }}>
        LLM 内核
      </div>
      <div style={{ position: "absolute", left: 310, top: 580, fontFamily: ff, fontSize: 26, color: colors.text.body }}>
        非确定性 · 创造力 · 决策
      </div>
    </SpringIn>

    {/* 外壳要素 */}
    <FadeIn delay={3}>
      <div style={{ position: "absolute", left: 100, top: 780, fontFamily: ff, fontSize: 26, color: colors.text.body }}>
        状态机 · 检查点 · 幂等 · 错误恢复 · Token 预算
      </div>
    </FadeIn>

    {/* 类比 */}
    <FadeIn delay={4.5}>
      <HandDrawnBox x={60} y={1020} width={960} height={250}
        fillColor={colors.pink.bg} strokeColor={colors.pink.border} seed={203} />
      <HandDrawnArrow x={480} y={950} width={120} height={80} direction="down" seed={501} />
      <div style={{ position: "absolute", left: 100, top: 1050, fontFamily: ff, fontSize: 40, color: colors.text.emphasis }}>
        就像操作系统管理 CPU
      </div>
      <div style={{ position: "absolute", left: 100, top: 1120, fontFamily: ff, fontSize: 26, color: colors.text.body, maxWidth: 860, lineHeight: 1.6 }}>
        CPU = Model（算力与决策）{"\n"}
        内存 = 上下文窗口（短时工作区）{"\n"}
        操作系统 = Harness Runtime
      </div>
    </FadeIn>
  </AbsoluteFill>
);

// ========== Scene 3: Five Subsystems ==========
const Scene3: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.background }}>
    <GridPaper />
    <Audio src={staticFile("audio/scene3.wav")} />

    <FadeIn delay={0}>
      <div style={{ position: "absolute", left: 80, top: 80, fontFamily: ff, fontSize: 64, fontWeight: 700, color: colors.text.title }}>
        五大子系统
      </div>
    </FadeIn>

    {/* 5 cards */}
    {[
      { num: 1, title: "执行环境", desc: "文件系统 · 终端 · 运行时", color: colors.blue, delay: 0.5 },
      { num: 2, title: "工具层", desc: "连接外部 API · MCP", color: colors.yellow, delay: 1.5 },
      { num: 3, title: "控制层", desc: "调用顺序 · 中止条件 · 配额", color: colors.pink, delay: 2.5 },
      { num: 4, title: "记忆层", desc: "持久化状态 · 日志 · Git", color: colors.blue, delay: 3.5 },
      { num: 5, title: "评估层", desc: "测试 · 监控 · 审计", color: colors.yellow, delay: 4.5 },
    ].map(({ num, title, desc, color, delay }, i) => (
      <FadeIn key={num} delay={delay}>
        <HandDrawnBox x={60} y={250 + i * 300} width={960} height={240}
          fillColor={color.bg} strokeColor={color.border} seed={300 + i} />
        <NumberBadge num={num} x={100} y={290 + i * 300} color={color.border} />
        <div style={{ position: "absolute", left: 170, top: 285 + i * 300, fontFamily: ff, fontSize: 40, color: colors.text.title }}>
          {title}
        </div>
        <div style={{ position: "absolute", left: 170, top: 345 + i * 300, fontFamily: ff, fontSize: 26, color: colors.text.body }}>
          {desc}
        </div>
      </FadeIn>
    ))}
  </AbsoluteFill>
);

// ========== Scene 4: Evolution ==========
const Scene4: React.FC = () => (
  <AbsoluteFill style={{ backgroundColor: colors.background }}>
    <GridPaper />
    <Audio src={staticFile("audio/scene4.wav")} />

    <FadeIn delay={0}>
      <div style={{ position: "absolute", left: 80, top: 80, fontFamily: ff, fontSize: 64, fontWeight: 700, color: colors.text.title }}>
        维度升级
      </div>
    </FadeIn>

    {/* 三个阶段 */}
    <FadeIn delay={0.8}>
      <HandDrawnBox x={60} y={260} width={960} height={240}
        fillColor={colors.pink.bg} strokeColor={colors.pink.border} seed={401} />
      <div style={{ position: "absolute", left: 100, top: 290, fontFamily: ff, fontSize: 40, color: colors.text.title }}>
        Prompt Engineering
      </div>
      <div style={{ position: "absolute", left: 100, top: 350, fontFamily: ff, fontSize: 26, color: colors.text.body }}>
        2022-2024 · "这句话怎么说更好?"
      </div>
    </FadeIn>

    <FadeIn delay={2}>
      <HandDrawnArrow x={480} y={500} width={120} height={80} direction="down" seed={502} />
    </FadeIn>

    <FadeIn delay={2.5}>
      <HandDrawnBox x={60} y={600} width={960} height={240}
        fillColor={colors.yellow.bg} strokeColor={colors.yellow.border} seed={402} />
      <div style={{ position: "absolute", left: 100, top: 630, fontFamily: ff, fontSize: 40, color: colors.text.title }}>
        Context Engineering
      </div>
      <div style={{ position: "absolute", left: 100, top: 690, fontFamily: ff, fontSize: 26, color: colors.text.body }}>
        2025 · "模型该看什么信息?"
      </div>
    </FadeIn>

    <FadeIn delay={4}>
      <HandDrawnArrow x={480} y={840} width={120} height={80} direction="down" seed={503} />
    </FadeIn>

    <FadeIn delay={4.5}>
      <HandDrawnBox x={60} y={940} width={960} height={280}
        fillColor={colors.blue.bg} strokeColor={colors.blue.border} seed={403} />
      <div style={{ position: "absolute", left: 100, top: 970, fontFamily: ff, fontSize: 52, color: colors.text.emphasis }}>
        Harness Engineering
      </div>
      <div style={{ position: "absolute", left: 100, top: 1050, fontFamily: ff, fontSize: 26, color: colors.text.body, maxWidth: 860, lineHeight: 1.6 }}>
        2026 起 · "整个系统怎么运行?"{"\n"}
        从对话工程，到运营一个长期工作的数字员工
      </div>
    </FadeIn>
  </AbsoluteFill>
);

// ========== Main Composition ==========
export const HarnessVideo: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={scene1Frames}>
        <Scene1 />
      </Sequence>
      <Sequence from={scene1Frames} durationInFrames={scene2Frames}>
        <Scene2 />
      </Sequence>
      <Sequence from={scene1Frames + scene2Frames} durationInFrames={scene3Frames}>
        <Scene3 />
      </Sequence>
      <Sequence from={scene1Frames + scene2Frames + scene3Frames} durationInFrames={scene4Frames}>
        <Scene4 />
      </Sequence>
    </AbsoluteFill>
  );
};
