import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";
import { Character } from "./Character";

// Cierre calcado del real: personaje plano saludando junto a una caja de
// comentarios simulada, fondo oscuro con estrellas. Nada de carrete ni
// montaje inventado: esto es lo que de verdad hace la competencia.
export const ClosingCommentsScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const opacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const boxIn = spring({ frame: Math.max(0, frame - 10), fps, config: { damping: 14 } });
  const boxX = interpolate(boxIn, [0, 1], [60, 0]);
  const bob = Math.sin(frame / 10) * 6;

  const stars = React.useMemo(
    () =>
      Array.from({ length: 30 }).map((_, i) => ({
        x: (i * 113) % 1280,
        y: (i * 71) % 720,
        r: 1 + (i % 3),
      })),
    []
  );

  const rowColors = ["#2a9d6f", "#3a7bd5", "#e0b23c"];

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(circle at 30% 30%, #1b2838 0%, #0a1018 75%)",
        overflow: "hidden",
        opacity,
      }}
    >
      <svg width="1280" height="720" style={{ position: "absolute", inset: 0 }}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={0.5} />
        ))}
      </svg>

      <div style={{ position: "absolute", left: 220, top: 230 + bob }}>
        <Character x={0} y={0} scale={1.5} coatColor="#c0392b" hatColor="#2a7d7d" pointing />
      </div>

      <div
        style={{
          position: "absolute",
          left: 560,
          top: 150,
          width: 500,
          transform: `translateX(${boxX}px)`,
          opacity: boxIn,
          background: "#f4efe4",
          borderRadius: 14,
          boxShadow: "0 24px 50px rgba(0,0,0,0.5)",
          overflow: "hidden",
        }}
      >
        <div style={{ background: "#1a1e23", padding: "14px 20px" }}>
          <div style={{ fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 18, color: "#fff" }}>
            COMENTARIOS
          </div>
        </div>
        <div style={{ padding: 20 }}>
          <div
            style={{
              border: "2px solid #e0b23c",
              borderRadius: 8,
              height: 36,
              marginBottom: 18,
              background: "#fff",
            }}
          />
          {rowColors.map((c, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
              <div style={{ width: 22, height: 22, borderRadius: "50%", background: c, flexShrink: 0 }} />
              <div style={{ flex: 1 }}>
                {[0, 1].map((r) => (
                  <div
                    key={r}
                    style={{
                      height: 8,
                      width: r === 0 ? "90%" : "55%",
                      background: "#d8d2c4",
                      borderRadius: 4,
                      marginBottom: 6,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
