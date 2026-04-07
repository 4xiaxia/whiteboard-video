import React from "react";
import { Composition, registerRoot } from "remotion";
import { ToolsVideo } from "./ToolsVideo";
import { SkillVideo } from "./SkillVideo";
import { SdVideo } from "./SdVideo";

const FPS = 30;
const PAD = 0.3;
const COVER_SEC = 0.5;

// ToolsVideo timing
const toolsDur = [19.2, 21.7, 33.0, 26.9, 31.7];
const toolsFrames = Math.ceil(COVER_SEC * FPS) + toolsDur.map(s => Math.ceil((s + PAD) * FPS)).reduce((a, b) => a + b, 0);

// SkillVideo timing (actual TTS durations)
const skillDur = [26.13, 32.80, 34.53, 31.87, 26.93];
const skillFrames = Math.ceil(COVER_SEC * FPS) + skillDur.map(s => Math.ceil((s + PAD) * FPS)).reduce((a, b) => a + b, 0);

// SdVideo timing (actual TTS durations): 23.1, 24.2, 21.1, 33.6, 28.8
const sdDur = [23.1, 24.2, 21.1, 33.6, 28.8];
const sdFrames = Math.ceil(COVER_SEC * FPS) + sdDur.map(s => Math.ceil((s + PAD) * FPS)).reduce((a, b) => a + b, 0);

const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="ToolsVideo"
      component={ToolsVideo}
      durationInFrames={toolsFrames}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SkillVideo"
      component={SkillVideo}
      durationInFrames={skillFrames}
      fps={FPS}
      width={1080}
      height={1920}
    />
    <Composition
      id="SdVideo"
      component={SdVideo}
      durationInFrames={sdFrames}
      fps={FPS}
      width={1080}
      height={1920}
    />
  </>
);

registerRoot(RemotionRoot);
