import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

// Escena del gancho, calcada del guion: "casco gris asomando sobre el agua,
// silueta de un bote cerca, sin nombre todavía" (USS Utah, Pearl Harbor).
// Cámara con 3 encuadres distintos + niebla y reflejo en movimiento continuo.
export const HullAboveWaterScene: React.FC = () => {
  const frame = useCurrentFrame();

  // 3 posiciones de cámara a lo largo de la escena (nunca estático).
  const camX = interpolate(
    frame,
    [0, 140, 280, 420, 500],
    [-40, 10, -20, 30, 0],
    { extrapolateRight: "clamp" }
  );
  const camScale = interpolate(
    frame,
    [0, 140, 280, 420, 500],
    [1.12, 1.0, 1.08, 0.98, 1.05],
    { extrapolateRight: "clamp" }
  );

  const fog = interpolate(frame % 260, [0, 130, 260], [0, 40, 0]);
  const boatBob = Math.sin(frame / 22) * 4;
  const hullBob = Math.sin(frame / 30) * 2;
  const ripple = (frame % 90) / 90;

  // El bote entra en escena a mitad del gancho (contenido nuevo mid-escena).
  const boatIn = interpolate(frame, [110, 160], [60, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const boatOpacity = interpolate(frame, [110, 160], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0a1218" }}>
      <div
        style={{
          position: "absolute",
          inset: -60,
          transform: `translateX(${camX}px) scale(${camScale})`,
        }}
      >
        {/* cielo gris amanecer */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            height: 360,
            background: "linear-gradient(#5b6b74, #9aa9ae 70%, #c7d2d4)",
          }}
        />
        {/* mar */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 360,
            bottom: 0,
            background: "linear-gradient(#5e7b84, #26424c)",
          }}
        />
        <svg width="1400" height="720" style={{ position: "absolute", top: 340, left: 0 }}>
          {Array.from({ length: 9 }).map((_, row) =>
            Array.from({ length: 15 }).map((_, col) => {
              const w = Math.sin(frame / 18 + row * 1.3 + col) * 5;
              return (
                <path
                  key={`${row}-${col}`}
                  d={`M${col * 100 - 20} ${20 + row * 38 + w} q15 12 30 0`}
                  stroke="rgba(230,240,245,0.18)"
                  strokeWidth="2"
                  fill="none"
                />
              );
            })
          )}
        </svg>

        {/* casco oxidado asomando sobre el agua */}
        <svg
          width="900"
          height="260"
          viewBox="0 0 900 260"
          style={{ position: "absolute", left: 220, top: 330 + hullBob }}
        >
          <ellipse cx="450" cy="150" rx="420" ry="26" fill="rgba(0,0,0,0.25)" />
          <path
            d="M40 140 C 80 70, 780 70, 840 140 L 820 190 L 60 190 Z"
            fill="#5a5f63"
            stroke="#2a2d30"
            strokeWidth="4"
          />
          {Array.from({ length: 14 }).map((_, i) => (
            <circle key={i} cx={100 + i * 50} cy={115} r="4" fill="#7a3b2e" opacity={0.7} />
          ))}
          <rect x="150" y="190" width="600" height="30" fill="#34383b" />
          <path d="M60 190 L820 190 L900 260 L0 260 Z" fill="#232629" />
        </svg>

        {/* reflejo tembloroso */}
        <svg
          width="900"
          height="40"
          viewBox="0 0 900 40"
          style={{ position: "absolute", left: 220, top: 522 + hullBob, opacity: 0.25 + ripple * 0.1 }}
        >
          <ellipse cx="450" cy="20" rx="380" ry="14" fill="#2a2d30" />
        </svg>

        {/* niebla baja */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 300,
            height: 90,
            background: `rgba(220,228,230,${0.12 + fog / 300})`,
            filter: "blur(6px)",
          }}
        />

        {/* bote (silueta), entra a mitad de escena */}
        <svg
          width="140"
          height="70"
          viewBox="0 0 140 70"
          style={{
            position: "absolute",
            left: 980 + boatIn * 4,
            top: 410 + boatBob,
            opacity: boatOpacity,
          }}
        >
          <path d="M10 45 L130 45 L110 60 L30 60 Z" fill="#101316" />
          <line x1="70" y1="45" x2="70" y2="15" stroke="#101316" strokeWidth="3" />
          <path d="M70 18 L100 40 L70 40 Z" fill="#101316" />
        </svg>
      </div>
    </div>
  );
};
