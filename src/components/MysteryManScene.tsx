import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

// Escena del hilo de misterio: una silueta bajo un haz de luz, con dos
// circulos flotantes a los lados (los dos pecios vigilados que conecta
// la misma persona), como la escena de la bandera britanica/americana
// del canal de referencia, pero con nuestros propios iconos.
const ShipIcon: React.FC<{ color: string }> = ({ color }) => (
  <svg width="64" height="40" viewBox="0 0 64 40">
    <path d="M6 24 L58 24 L52 34 L12 34 Z" fill={color} stroke="#0A1018" strokeWidth="2" />
    <rect x="22" y="10" width="20" height="14" fill="#eef1f4" stroke="#0A1018" strokeWidth="2" />
    <rect x="28" y="2" width="5" height="10" fill={color} />
  </svg>
);

export const MysteryManScene: React.FC<{
  leftIcon?: string;
  rightIcon?: string;
}> = () => {
  const frame = useCurrentFrame();
  const beamOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const circleScale = (delay: number) =>
    interpolate(frame, [10 + delay, 26 + delay], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(circle at 50% 30%, #1B2838 0%, #0A1018 70%)",
        overflow: "hidden",
      }}
    >
      {/* estrellas */}
      {Array.from({ length: 40 }).map((_, i) => {
        const x = (i * 97) % 1280;
        const y = (i * 53) % 500;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: 2,
              height: 2,
              borderRadius: "50%",
              background: "#fff",
              opacity: 0.4,
            }}
          />
        );
      })}

      {/* haz de luz */}
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0, opacity: beamOpacity }}>
        <polygon points="560,0 720,0 820,720 460,720" fill="rgba(255,255,255,0.08)" />
      </svg>

      {/* silueta */}
      <svg
        width={140}
        height={260}
        viewBox="0 0 140 260"
        style={{ position: "absolute", left: 640 - 70, top: 420, opacity: beamOpacity }}
      >
        <circle cx={70} cy={40} r={32} fill="#05080C" />
        <path d="M30 100 Q70 70 110 100 L120 240 L95 240 L90 160 L70 160 L50 160 L45 240 L20 240 Z" fill="#05080C" />
      </svg>

      {/* circulo izquierdo */}
      <div
        style={{
          position: "absolute",
          left: 220,
          top: 180,
          transform: `scale(${circleScale(0)})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            width: 130,
            height: 130,
            borderRadius: "50%",
            background: "#14202C",
            border: "3px solid #3B6E8C",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 54,
          }}
        >
          <ShipIcon color="#6b7580" />
        </div>
      </div>

      {/* circulo derecho */}
      <div
        style={{
          position: "absolute",
          right: 220,
          top: 180,
          transform: `scale(${circleScale(10)})`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        <div
          style={{
            width: 130,
            height: 130,
            borderRadius: "50%",
            background: "#14202C",
            border: "3px solid #3B6E8C",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 54,
          }}
        >
          <ShipIcon color="#30383f" />
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 60,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: 26,
          color: "#fff",
          opacity: interpolate(frame, [30, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        ¿QUIÉN LOS CONECTA?
      </div>
    </div>
  );
};
