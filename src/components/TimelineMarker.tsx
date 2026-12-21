import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

// Franja oscura con olas tenues y un punto que marca la posicion del
// naufragio en el tiempo, igual que la transicion entre pecios de la
// referencia.
export const TimelineMarker: React.FC<{ yearLabel: string; progress: number }> = ({
  yearLabel,
  progress,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16 } });
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const dotX = 60 + progress * 1100;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#0e1a2b",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          position: "relative",
          width: 1180,
          height: 400,
          background: "#13233a",
          borderRadius: 28,
        }}
      >
        {Array.from({ length: 10 }).map((_, i) => (
          <svg
            key={i}
            width="1180"
            height="40"
            viewBox="0 0 1180 40"
            style={{ position: "absolute", left: 0, top: 10 + i * 38, opacity: 0.25 }}
          >
            <path d="M0,20 Q100,0 200,20 T400,20 T600,20 T800,20 T1000,20 T1180,20" stroke="#3d5a78" strokeWidth="3" fill="none" />
          </svg>
        ))}
        <div
          style={{
            position: "absolute",
            left: dotX,
            top: 90,
            transform: `translateX(-50%) scale(${interpolate(enter, [0, 1], [0.4, 1])})`,
          }}
        >
          <div style={{ width: 42, height: 42, borderRadius: "50%", background: "#e4ecf2", margin: "0 auto", boxShadow: "0 0 24px rgba(228,236,242,0.6)" }} />
          <div style={{ width: 5, height: 70, background: "#e4ecf2", margin: "0 auto" }} />
          <div style={{ width: 0, height: 0, borderLeft: "22px solid transparent", borderRight: "22px solid transparent", borderTop: "36px solid #e8693a", margin: "0 auto" }} />
        </div>
        <div
          style={{
            position: "absolute",
            left: 36,
            bottom: 36,
            fontFamily: FONT_FAMILY,
            fontWeight: 800,
            fontSize: 48,
            color: "#fff",
            letterSpacing: 1,
          }}
        >
          {yearLabel}
        </div>
      </div>
    </div>
  );
};
