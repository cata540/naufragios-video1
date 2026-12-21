import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { AirGauge } from "./components/AirGauge";
import { LevelHud } from "./components/LevelHud";
import { DepthRuler } from "./components/DepthRuler";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "./theme";

const TextPill: React.FC<{
  text: string;
  color: string;
  x: number;
  y: number;
  startFrame: number;
  endFrame: number;
}> = ({ text, color, x, y, startFrame, endFrame }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(
    frame,
    [startFrame, startFrame + 8, endFrame - 8, endFrame],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        opacity,
        background: color,
        borderRadius: 24,
        padding: "10px 24px",
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: 26,
        color: "#FFFFFF",
        letterSpacing: 0.5,
      }}
    >
      {text}
    </div>
  );
};

// Momento de entrada: video generado y animado en Flow (buzo + pecio),
// con los overlays de HUD (AIR, regla "5 M", nivel) montados encima en
// codigo, igual que el HUD del canal real.
export const DiveEntry: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <OffthreadVideo
        src={staticFile("dive_entry_flow.mp4")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      />

      <AirGauge x={1120} y={140} startFrame={10} durationFrames={200} />
      <DepthRuler x={180} y={160} height={170} startFrame={15} />
      <TextPill text="CASCO BOCA ABAJO" color="#1A1E23" x={400} y={380} startFrame={30} endFrame={140} />
      <TextPill text="A PULMÓN LIBRE" color="#2E6FE8" x={420} y={620} startFrame={150} endFrame={235} />

      <LevelHud index={1} total={17} name="USS Monitor" currentLevel={1} />
    </AbsoluteFill>
  );
};
