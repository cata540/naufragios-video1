import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

// Pantalla de dato concreto (víctimas, profundidad, fecha) con una cifra
// grande animada y, si es un recuento de gente, una fila de siluetas que
// van apareciendo una a una — igual que las infografías de recuento del
// canal de referencia (filas de iconos de personas + cifra destacada),
// en vez de solo un número suelto sin contexto visual.
export const FactCallout: React.FC<{
  value: string; // ej. "~1.200", "90 M", "<55 MIN"
  label: string; // ej. "MUERTOS", "DE PROFUNDIDAD"
  icon?: "people" | "none";
  rows?: number; // nº de siluetas, simbólico, no a escala exacta
}> = ({ value, label, icon = "people", rows = 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 15 } });
  const scale = interpolate(enter, [0, 1], [0.85, 1]);
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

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
          transform: `scale(${scale})`,
          opacity,
          background: "#121B26",
          borderRadius: 24,
          padding: "40px 56px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
          border: "2px solid #232B38",
          boxShadow: "0 20px 44px rgba(0,0,0,0.45)",
        }}
      >
        {icon === "people" && (
          <div style={{ display: "flex", flexWrap: "wrap", width: 360, justifyContent: "center", gap: 6 }}>
            {Array.from({ length: rows }).map((_, i) => {
              const inAt = 12 + i * 3;
              const op = interpolate(frame, [inAt, inAt + 8], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
              return (
                <svg key={i} width="22" height="34" viewBox="0 0 22 34" style={{ opacity: op }}>
                  <circle cx="11" cy="7" r="6" fill="#8B95A3" />
                  <path d="M4 32 L4 18 Q11 12 18 18 L18 32 Z" fill="#8B95A3" />
                </svg>
              );
            })}
          </div>
        )}
        <div style={{ fontFamily: FONT_FAMILY, fontWeight: 900, fontSize: 64, color: "#fff", letterSpacing: 1 }}>
          {value}
        </div>
        <div style={{ fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 22, color: "#D14545", letterSpacing: 2 }}>
          {label}
        </div>
      </div>
    </div>
  );
};
