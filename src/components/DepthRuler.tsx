import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

// Regla de profundidad: poste vertical fino desde la superficie, con la
// etiqueta "5 M" al lado, tal y como aparece en el video real cuando el
// narrador dice "only about 5 meters below you".
export const DepthRuler: React.FC<{
  x: number;
  y: number;
  height?: number;
  startFrame?: number;
}> = ({ x, y, height = 170, startFrame = 0 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "absolute", left: x, top: y, opacity }}>
      <div
        style={{
          width: 5,
          height,
          background: "#D7DEE0",
          margin: "0 auto",
        }}
      />
      <div
        style={{
          width: 26,
          height: 5,
          background: "#D7DEE0",
          position: "relative",
          top: -height,
          left: -10,
        }}
      />
      <div
        style={{
          position: "relative",
          top: -height * 0.55,
          left: 16,
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: 32,
          color: "#FFFFFF",
          textShadow:
            "-2px 0 #161616, 2px 0 #161616, 0 -2px #161616, 0 2px #161616, -2px -2px #161616, 2px 2px #161616, -2px 2px #161616, 2px -2px #161616",
          whiteSpace: "nowrap",
        }}
      >
        5 M
      </div>
    </div>
  );
};
