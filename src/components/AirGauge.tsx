import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

// Medidor de aire vertical (como en @oynxgates): capsula oscura con relleno
// cian que baja con el tiempo, etiqueta "AIR" en blanco encima.
export const AirGauge: React.FC<{
  x: number;
  y: number;
  height?: number;
  startFrame?: number;
  durationFrames?: number;
}> = ({ x, y, height = 190, startFrame = 0, durationFrames = 80 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fillPct = interpolate(
    frame,
    [startFrame, startFrame + durationFrames],
    [1, 0.18],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );
  // Empieza cian (aire lleno) y vira a amarillo de aviso segun se vacia,
  // igual que en el video real.
  const warnMix = interpolate(fillPct, [0.2, 0.6], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fillTop = warnMix < 0.5 ? "#5FD8F2" : "#F6D264";
  const fillBottom = warnMix < 0.5 ? "#2BB4D8" : "#F3C032";

  const width = 52;

  return (
    <div style={{ position: "absolute", left: x, top: y, opacity }}>
      <div
        style={{
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: 20,
          color: "#FFFFFF",
          textAlign: "center",
          marginBottom: 8,
          letterSpacing: 1,
        }}
      >
        AIRE
      </div>
      <div
        style={{
          width,
          height,
          borderRadius: width / 2,
          background: "#12343F",
          border: "4px solid #0A1E24",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 6,
            right: 6,
            bottom: 6,
            height: (height - 12) * fillPct,
            borderRadius: (width - 12) / 2,
            background: `linear-gradient(180deg, ${fillTop} 0%, ${fillBottom} 100%)`,
          }}
        />
      </div>
    </div>
  );
};
