import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

// Tarjeta "polaroid" con un barco dibujado en estilo plano (igual que la
// referencia: dentro del marco no va una foto real, va una ilustracion
// de silueta), cinta en las esquinas, pie de foto y fondo nocturno con
// estrellas + mar con olas abajo.
const ShipIllustration: React.FC<{ hullColor: string; portholes?: number }> = ({
  hullColor,
  portholes = 9,
}) => (
  <svg viewBox="0 0 420 220" style={{ width: "100%", display: "block" }}>
    <rect width="420" height="220" fill="#dfeef4" />
    <rect y="150" width="420" height="70" fill="#1c6f8c" />
    {/* casco */}
    <path
      d="M40 150 L380 150 L360 195 L60 195 Z"
      fill={hullColor}
      stroke="#20262c"
      strokeWidth="3"
    />
    {Array.from({ length: portholes }).map((_, i) => (
      <circle key={i} cx={75 + i * 30} cy={172} r="7" fill="#ffe07a" stroke="#20262c" strokeWidth="2" />
    ))}
    {/* cubierta superior */}
    <rect x="90" y="110" width="200" height="42" fill="#e9e3d2" stroke="#20262c" strokeWidth="3" />
    {Array.from({ length: 6 }).map((_, i) => (
      <circle key={i} cx={110 + i * 30} cy={131} r="5" fill="#2c3540" />
    ))}
    {/* chimenea */}
    <rect x="175" y="60" width="36" height="52" fill={hullColor} stroke="#20262c" strokeWidth="3" />
    {/* palo */}
    <line x1="300" y1="60" x2="300" y2="150" stroke="#20262c" strokeWidth="3" />
  </svg>
);

export const PhotoCard: React.FC<{
  caption: string;
  credit?: string;
  hullColor?: string;
  bg?: string;
  tiltSign?: 1 | -1;
}> = ({ caption, credit, hullColor = "#8a929c", bg = "#0e1a2b", tiltSign = -1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 15, mass: 0.7 } });
  const scale = interpolate(enter, [0, 1], [0.92, 1]);
  const rotate = interpolate(enter, [0, 1], [-4 * tiltSign, -1.5 * tiltSign]);
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  const stars = React.useMemo(
    () =>
      Array.from({ length: 40 }).map((_, i) => ({
        x: (i * 97) % 1280,
        y: (i * 53) % 480,
        r: 1 + (i % 3),
      })),
    []
  );

  const tape = (style: React.CSSProperties) => (
    <div
      style={{
        position: "absolute",
        width: 70,
        height: 26,
        background: "rgba(232, 210, 120, 0.85)",
        boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
        ...style,
      }}
    />
  );

  return (
    <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
      <svg width="1280" height="480" style={{ position: "absolute", top: 0, left: 0 }}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#ffffff" opacity={0.6} />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 150,
          background: "#1c6f8c",
        }}
      />
      <svg
        width="1280"
        height="150"
        viewBox="0 0 1280 150"
        style={{ position: "absolute", left: 0, bottom: 0 }}
      >
        {Array.from({ length: 5 }).map((_, row) =>
          Array.from({ length: 13 }).map((_, col) => (
            <path
              key={`${row}-${col}`}
              d={`M${col * 100 - 10} ${18 + row * 30} q10 10 20 0`}
              stroke="#8fc3d6"
              strokeWidth="2.5"
              fill="none"
              opacity={0.75}
            />
          ))
        )}
      </svg>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "42%",
          transform: `translate(-50%, -50%) scale(${scale}) rotate(${rotate}deg)`,
          opacity,
          width: 460,
          background: "#f4efe4",
          borderRadius: 3,
          boxShadow: "0 28px 48px rgba(0,0,0,0.45)",
          padding: 18,
        }}
      >
        {tape({ left: -14, top: -10, transform: "rotate(-18deg)" })}
        {tape({ right: -14, top: -10, transform: "rotate(18deg)" })}
        <ShipIllustration hullColor={hullColor} />
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 700,
            fontSize: 20,
            color: "#23262b",
            textAlign: "center",
            marginTop: 16,
          }}
        >
          {caption}
        </div>
        {credit && (
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 400,
              fontSize: 10,
              color: "#7a7468",
              textAlign: "center",
              marginTop: 10,
              letterSpacing: 0.3,
            }}
          >
            {credit}
          </div>
        )}
      </div>
    </div>
  );
};
