import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

// Zona secreta (nivel 4): circulo morado brillante con candado, un barco
// dentro, y siluetas de gente caminando alrededor, sobre fondo oscuro.
export const SecretVault: React.FC<{
  color?: string;
}> = ({ color = "#A855F7" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14 } });
  const scale = interpolate(enter, [0, 1], [0.85, 1]);
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const pulse = 0.85 + Math.sin(frame / 14) * 0.15;

  const walkers = [
    { side: -1, lane: 110, speed: 0.6, hat: "#8899AA", delay: 0 },
    { side: -1, lane: 40, speed: 0.45, hat: "#D4AF37", delay: 20 },
    { side: 1, lane: 50, speed: 0.5, hat: "#444", delay: 8 },
    { side: 1, lane: 130, speed: 0.4, hat: "#772222", delay: 28 },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, background: "#15131C", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: `translate(-50%, -50%) scale(${scale})`,
          opacity,
        }}
      >
        <div
          style={{
            width: 260,
            height: 260,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${color}55 0%, ${color}22 55%, transparent 75%)`,
            opacity: pulse,
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
          }}
        />
        <div
          style={{
            width: 170,
            height: 170,
            borderRadius: "50%",
            background: "#1B1824",
            border: `3px solid ${color}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
          }}
        >
          {/* barco plano dentro del circulo */}
          <svg width="80" height="56" viewBox="0 0 80 56">
            <polygon points="10,40 70,40 60,50 20,50" fill="#B98A4E" stroke="#0B0F14" strokeWidth="2" />
            <rect x="37" y="6" width="3" height="34" fill="#B98A4E" />
            <polygon points="40,8 40,24 20,24" fill="#D9C3A0" stroke="#0B0F14" strokeWidth="1.5" />
            <polygon points="40,10 40,24 58,24" fill="#D9C3A0" stroke="#0B0F14" strokeWidth="1.5" />
          </svg>
        </div>
        {/* candado */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: -18,
            transform: "translateX(-50%)",
          }}
        >
          <svg width="40" height="40" viewBox="0 0 24 24">
            <path d="M8 9.5V7a4 4 0 0 1 8 0v2.5" stroke={color} strokeWidth={2.2} fill="none" />
            <rect x={5} y={9.5} width={14} height={10.5} rx={2.5} fill={color} />
          </svg>
        </div>
      </div>

      {/* barrera / valla amarilla-negra */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "62%",
          transform: "translate(-50%, 0)",
          width: 320,
          height: 6,
          background:
            "repeating-linear-gradient(135deg, #D4AF37 0 16px, #1B1824 16px 32px)",
          opacity,
        }}
      />

      {walkers.map((w, i) => {
        const dir = w.side;
        const t = (frame * w.speed + w.delay) % 420;
        const x = 640 + dir * (170 + t);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: 330 + w.lane,
              opacity,
            }}
          >
            <svg width="22" height="48" viewBox="0 0 22 48">
              <circle cx="11" cy="7" r="6" fill={w.hat} stroke="#0B0F14" strokeWidth="1.5" />
              <rect x="5" y="14" width="12" height="22" rx="4" fill="#2A2A32" stroke="#0B0F14" strokeWidth="1.5" />
              <rect x="4" y="36" width="5" height="10" fill="#2A2A32" stroke="#0B0F14" strokeWidth="1.5" />
              <rect x="13" y="36" width="5" height="10" fill="#2A2A32" stroke="#0B0F14" strokeWidth="1.5" />
            </svg>
          </div>
        );
      })}
    </div>
  );
};
