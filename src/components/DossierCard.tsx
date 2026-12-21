import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

// Ficha/expediente: hoja de papel con el nombre del naufragio y lineas
// tachadas simulando texto censurado, apoyada en una mesa oscura.
export const DossierCard: React.FC<{
  title: string;
  lineLengths?: number[];
}> = ({ title, lineLengths = [92, 78, 85, 60, 70, 55] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  const rise = interpolate(enter, [0, 1], [40, 0]);
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const sway = Math.sin(frame / 34) * 1.4;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(180deg, #1c2733 0%, #1c2733 58%, #3a2a20 58%, #3a2a20 100%)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, calc(-50% + ${rise}px)) rotate(${sway}deg)`,
          opacity,
          width: 260,
          height: 340,
          background: "#f0e6d2",
          borderRadius: 4,
          boxShadow: "0 30px 50px rgba(0,0,0,0.45)",
          padding: "34px 24px",
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 700,
            fontSize: 21,
            color: "#20262c",
            textAlign: "center",
            letterSpacing: 1,
            marginBottom: 28,
          }}
        >
          {title}
        </div>
        {lineLengths.map((w, i) => (
          <div
            key={i}
            style={{
              height: 4,
              width: `${w}%`,
              margin: i === 3 ? "26px auto 18px" : "0 auto 18px",
              background: "#8a7f6a",
              borderRadius: 2,
              opacity: interpolate(frame, [6 + i * 2, 14 + i * 2], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          />
        ))}
      </div>
    </div>
  );
};
