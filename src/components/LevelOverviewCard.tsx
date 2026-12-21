import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { LEVELS, PANEL_BG, FONT_FAMILY } from "../theme";

// Tarjeta-resumen de "el juego": los 6 niveles en fila, cada uno con su
// candado y, al llegar su turno, se expande con un hueco de "?" por cada
// naufragio de ese nivel (como la pantalla de resumen del canal de
// referencia, pero traducida y con nuestros propios textos).
export const LevelOverviewCard: React.FC<{
  activeLevel?: number;
  wrecksPerLevel?: number[];
  allComplete?: boolean;
}> = ({ activeLevel, wrecksPerLevel = [3, 3, 2, 2, 1, 2], allComplete = false }) => {
  const frame = useCurrentFrame();
  const rowOpacity = (i: number) =>
    interpolate(frame, [6 + i * 6, 16 + i * 6], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  const rows = [...LEVELS].reverse();

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#0B1420",
        overflow: "hidden",
      }}
    >
      {/* cuadricula de fondo tipo plano */}
      {Array.from({ length: 16 }).map((_, i) => (
        <div
          key={`v${i}`}
          style={{
            position: "absolute",
            left: i * 85,
            top: 0,
            bottom: 0,
            width: 1,
            background: "#16222F",
          }}
        />
      ))}
      {Array.from({ length: 9 }).map((_, i) => (
        <div
          key={`h${i}`}
          style={{
            position: "absolute",
            top: i * 85,
            left: 0,
            right: 0,
            height: 1,
            background: "#16222F",
          }}
        />
      ))}

      <div
        style={{
          position: "absolute",
          left: 160,
          top: 60,
          right: 160,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {rows.map((lv, i) => {
          const isActive = allComplete || activeLevel === lv.n;
          const wrecks = wrecksPerLevel[lv.n - 1] ?? 2;
          return (
            <div
              key={lv.n}
              style={{
                opacity: rowOpacity(i),
                display: "flex",
                alignItems: "center",
                gap: 16,
                background: PANEL_BG,
                border: `2px solid ${isActive ? lv.color : "#263040"}`,
                borderRadius: 16,
                padding: "14px 22px",
                boxShadow: isActive ? `0 0 22px ${lv.color}44` : "none",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  minWidth: 190,
                  fontFamily: FONT_FAMILY,
                }}
              >
                <span style={{ color: "#fff", fontWeight: 800, fontSize: 20 }}>
                  NIVEL {lv.n}
                </span>
                <span style={{ color: isActive ? lv.color : "#8B95A3", fontWeight: 700, fontSize: 13, letterSpacing: 1 }}>
                  {lv.tag}
                </span>
              </div>
              <svg width={22} height={22} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                <path d="M8 9.5V7a4 4 0 0 1 8 0v2.5" stroke={isActive ? lv.color : "#4A5566"} strokeWidth={2.2} strokeLinecap="round" fill="none" />
                <rect x={5} y={9.5} width={14} height={10.5} rx={2.5} fill={isActive ? lv.color : "#2A3240"} />
              </svg>
              <div style={{ display: "flex", gap: 10 }}>
                {Array.from({ length: wrecks }).map((_, w) => (
                  <div
                    key={w}
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: "50%",
                      background: "#161D27",
                      border: `2px solid ${isActive ? lv.color : "#2A3240"}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: isActive ? lv.color : "#4A5566",
                      fontFamily: FONT_FAMILY,
                      fontWeight: 800,
                      fontSize: 18,
                    }}
                  >
                    {allComplete ? "✓" : "?"}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
