import React from "react";
import { LEVELS, PANEL_BG, FONT_FAMILY } from "../theme";

// Icono de candado plano, abierto o cerrado, coloreado por nivel.
const LockIcon: React.FC<{ color: string; open: boolean; size?: number }> = ({
  color,
  open,
  size = 24,
}) => {
  const fill = open ? color : "#2A3240";
  const shackleColor = open ? color : "#4A5566";
  // Candado cerrado: arco completo. Candado abierto: arco desplazado a un lado.
  const shacklePath = open
    ? "M8 9.5V8a4 4 0 0 1 8-0.6"
    : "M8 9.5V7a4 4 0 0 1 8 0v2.5";
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path
        d={shacklePath}
        stroke={shackleColor}
        strokeWidth={2.2}
        strokeLinecap="round"
        fill="none"
      />
      <rect x={5} y={9.5} width={14} height={10.5} rx={2.5} fill={fill} />
      <circle cx={12} cy={14} r={1.5} fill={PANEL_BG} />
    </svg>
  );
};

// Pildora superior-izquierda: numero + nombre + /total
export const TopLeftBadge: React.FC<{
  index: number;
  total: number;
  name: string;
  color: string;
  year?: string;
}> = ({ index, total, name, color, year }) => (
  <div style={{ position: "absolute", top: 28, left: 28, display: "flex", flexDirection: "column", gap: 6 }}>
    <div
      style={{
        display: "flex",
        alignItems: "stretch",
        height: 44,
        borderRadius: 22,
        overflow: "hidden",
        background: PANEL_BG,
        border: "2px solid #232B38",
        fontFamily: FONT_FAMILY,
        boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
      }}
    >
      <div
        style={{
          background: color,
          color: "#0B0F14",
          fontWeight: 800,
          fontSize: 20,
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
        }}
      >
        {String(index).padStart(2, "0")}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "0 18px",
          color: "#fff",
        }}
      >
        <span style={{ fontWeight: 800, fontSize: 19, letterSpacing: 0.5 }}>
          {name.toUpperCase()}
        </span>
        <span style={{ fontWeight: 600, fontSize: 15, color: "#8B95A3" }}>
          /{total}
        </span>
      </div>
    </div>
    {year && (
      <div
        style={{
          alignSelf: "flex-start",
          background: PANEL_BG,
          border: "2px solid #232B38",
          borderRadius: 14,
          padding: "4px 14px",
          color: "#8B95A3",
          fontFamily: FONT_FAMILY,
          fontWeight: 700,
          fontSize: 14,
        }}
      >
        {year}
      </div>
    )}
  </div>
);

// Pildora superior-derecha: nivel actual + fila de 6 candados fijos por color
export const TopRightBadge: React.FC<{ currentLevel: number }> = ({
  currentLevel,
}) => {
  const level = LEVELS[currentLevel - 1];
  return (
    <div
      style={{
        position: "absolute",
        top: 28,
        right: 28,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-end",
        gap: 10,
        padding: "14px 22px",
        borderRadius: 20,
        background: PANEL_BG,
        border: `2px solid ${level.color}`,
        fontFamily: FONT_FAMILY,
        boxShadow: `0 0 18px ${level.color}33`,
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
        <span style={{ color: "#fff", fontWeight: 800, fontSize: 22 }}>
          NIVEL {currentLevel}
        </span>
        <span
          style={{
            color: level.color,
            fontWeight: 700,
            fontSize: 16,
            letterSpacing: 1,
          }}
        >
          {level.tag}
        </span>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        {LEVELS.map((lv) => (
          <LockIcon key={lv.n} color={lv.color} open={lv.n <= currentLevel} />
        ))}
      </div>
    </div>
  );
};

export const LevelHud: React.FC<{
  index: number;
  total: number;
  name: string;
  currentLevel: number;
  year?: string;
}> = ({ index, total, name, currentLevel, year }) => {
  const color = LEVELS[currentLevel - 1].color;
  return (
    <>
      <TopLeftBadge index={index} total={total} name={name} color={color} year={year} />
      <TopRightBadge currentLevel={currentLevel} />
    </>
  );
};
