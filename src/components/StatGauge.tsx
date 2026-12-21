import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

// Reloj/dial de estadistica (como el medidor de radioactividad del canal
// de referencia): aguja que sube hasta un punto, con zona roja de aviso.
export const StatGauge: React.FC<{
  label: string;
  value: number; // 0 a 1
  danger?: number; // 0 a 1, a partir de donde empieza la zona roja
  color?: string;
}> = ({ label, value, danger = 0.7, color = "#1A1E23" }) => {
  const frame = useCurrentFrame();
  const needleValue = interpolate(frame, [10, 50], [0, value], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const angle = -110 + needleValue * 220;

  const cx = 160;
  const cy = 160;
  const r = 120;
  const dangerStartAngle = -110 + danger * 220;
  const toXY = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return [cx + r * Math.sin(rad), cy - r * Math.cos(rad)];
  };
  const [dx, dy] = toXY(dangerStartAngle);
  const [ex, ey] = toXY(110);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#0E1620",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "#121B26",
          borderRadius: 24,
          padding: 40,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 20,
        }}
      >
        <svg width={320} height={200} viewBox="0 0 320 200">
          <circle cx={cx} cy={cy} r={r} fill="#F4ECD8" stroke={color} strokeWidth={4} />
          <path
            d={`M ${dx} ${dy} A ${r} ${r} 0 0 1 ${ex} ${ey}`}
            fill="none"
            stroke="#D14545"
            strokeWidth={14}
          />
          {Array.from({ length: 9 }).map((_, i) => {
            const deg = -110 + (i / 8) * 220;
            const [x1, y1] = toXY(deg);
            const rad = (deg * Math.PI) / 180;
            const x2 = cx + (r - 14) * Math.sin(rad);
            const y2 = cy - (r - 14) * Math.cos(rad);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={3} />;
          })}
          <line
            x1={cx}
            y1={cy}
            x2={cx + (r - 30) * Math.sin((angle * Math.PI) / 180)}
            y2={cy - (r - 30) * Math.cos((angle * Math.PI) / 180)}
            stroke="#C0392B"
            strokeWidth={6}
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r={10} fill={color} />
        </svg>
        <div style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 24, color: "#fff", letterSpacing: 1 }}>
          {label}
        </div>
        <div style={{ width: 240, height: 6, background: "#2A3240", borderRadius: 3, overflow: "hidden" }}>
          <div style={{ width: `${needleValue * 100}%`, height: "100%", background: "#34D399" }} />
        </div>
      </div>
    </div>
  );
};
