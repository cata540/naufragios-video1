import React from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

// Paleta sacada de los fotogramas reales de @oynxgates (22-dic).
export const C = {
  skyTop: "#0c1829",
  skyBot: "#1a2f4d",
  sea: "#163754",
  seaDeep: "#0f2840",
  wave: "#2f5a7c",
  horizon: "#9cc0d4",
  duskTop: "#1c2f4f",
  duskMid: "#5d5070",
  duskGlow: "#f3a473",
  dayTop: "#6fa9c9",
  dayBot: "#bcdbe6",
  underTop: "#2f7d97",
  underBot: "#15455a",
  sand: "#c8a066",
  sandDark: "#a98150",
  weed: "#5f9b48",
  mapSea: "#cfe4eb",
  mapGrid: "#b7d2dc",
  land: "#f0e2bf",
  ink: "#1b1d22",
  blue: "#2f6dd9",
  blueEdge: "#1c47a0",
  red: "#d9392f",
  redEdge: "#9a2019",
  panel: "#141b29",
  panelEdge: "#2a3852",
};

export function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
export function rnd(seed: number, i: number) {
  const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export type CamKind = "push" | "pull" | "panL" | "panR" | "rise" | "sink" | "pushL" | "pushR";
export const CAMS: CamKind[] = ["push", "panR", "pull", "pushL", "panL", "rise", "pushR", "sink"];

// Cámara: nunca quieta. Recorre el plano entero con easing suave.
export function useCam(kind: CamKind, dur: number, strength = 1) {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, Math.max(1, dur)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.sin),
  });
  const k = strength;
  let s = 1.06, x = 0, y = 0;
  switch (kind) {
    case "push": s = 1.02 + 0.1 * k * t; break;
    case "pull": s = 1.12 - 0.09 * k * t; break;
    case "panL": s = 1.08; x = (40 - 80 * t) * k; break;
    case "panR": s = 1.08; x = (-40 + 80 * t) * k; break;
    case "rise": s = 1.07; y = (28 - 56 * t) * k; break;
    case "sink": s = 1.07; y = (-28 + 56 * t) * k; break;
    case "pushL": s = 1.03 + 0.08 * k * t; x = 30 * k * t; break;
    case "pushR": s = 1.03 + 0.08 * k * t; x = -30 * k * t; break;
  }
  return `translate(${x}px, ${y}px) scale(${s})`;
}

export const Cam: React.FC<{ kind: CamKind; dur: number; strength?: number; children: React.ReactNode }> = ({
  kind,
  dur,
  strength,
  children,
}) => {
  const tf = useCam(kind, dur, strength);
  return <div style={{ position: "absolute", inset: 0, transform: tf, transformOrigin: "50% 50%" }}>{children}</div>;
};

// Entrada con muelle a partir de `at` fotogramas.
export function usePop(at: number, damping = 12) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping, mass: 0.6, stiffness: 140 } });
}

// Texto grande blanco, directamente sobre la escena (como "ALL 129 MEN").
export const BigText: React.FC<{ text: string; at?: number; top?: number; size?: number; sub?: string; color?: string }> = ({
  text,
  at = 6,
  top = 150,
  size = 40,
  sub,
  color = "#fff",
}) => {
  const p = usePop(at);
  const p2 = usePop(at + 14);
  if (!text) return null;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top, textAlign: "center", fontFamily: FONT_FAMILY }}>
      <div
        style={{
          display: "inline-block",
          color,
          fontWeight: 800,
          fontSize: size,
          lineHeight: 1.05,
          letterSpacing: 0.5,
          textShadow: "2px 0px 0 #10151d, -2px 0px 0 #10151d, 0px 2px 0 #10151d, 0px -2px 0 #10151d, 2px 2px 0 #10151d, -2px 2px 0 #10151d, 2px -2px 0 #10151d, -2px -2px 0 #10151d, 0 5px 0 #10151d, 0 0 16px rgba(0,0,0,0.4)",
          transform: `translateY(${(1 - p) * 30}px) scale(${0.85 + 0.15 * p})`,
          opacity: Math.min(1, p * 1.4),
          maxWidth: 1000,
          whiteSpace: "pre-line",
        }}
      >
        {text}
      </div>
      {sub && (
        <div
          style={{
            marginTop: 10,
            color: "#e4ecf2",
            fontWeight: 700,
            fontSize: Math.round(size * 0.38),
            letterSpacing: 1.5,
            opacity: Math.min(1, p2 * 1.4),
            transform: `translateY(${(1 - p2) * 14}px)`,
            textShadow: "0 2px 0 rgba(0,0,0,0.35)",
          }}
        >
          {sub}
        </div>
      )}
    </div>
  );
};

// Píldora azul / roja / oscura (como "1994", "WEEKS LATER", "DIVERS ON THE WRECK").
export const Pill: React.FC<{
  text: string;
  color?: "blue" | "red" | "dark" | "gold";
  at?: number;
  x?: number | "center";
  y?: number;
  size?: number;
  rotate?: number;
}> = ({ text, color = "blue", at = 10, x = "center", y = 120, size = 19, rotate = 0 }) => {
  const p = usePop(at, 11);
  const bg = color === "blue" ? C.blue : color === "red" ? C.red : color === "gold" ? "#e7a93b" : C.panel;
  const edge = color === "blue" ? C.blueEdge : color === "red" ? C.redEdge : color === "gold" ? "#a06a14" : C.panelEdge;
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        left: x === "center" ? "50%" : x,
        transform: `${x === "center" ? "translateX(-50%) " : ""}scale(${0.6 + 0.4 * p}) rotate(${rotate}deg)`,
        opacity: Math.min(1, p * 1.5),
        background: bg,
        border: `3px solid ${edge}`,
        color: color === "gold" ? "#2a1a05" : "#fff",
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 1,
        padding: `${Math.round(size * 0.28)}px ${Math.round(size * 0.85)}px`,
        borderRadius: 999,
        whiteSpace: "nowrap",
        boxShadow: "0 6px 0 rgba(0,0,0,0.25)",
      }}
    >
      {text.toUpperCase()}
    </div>
  );
};

// Sello inclinado tipo "PERMISSION ONLY" / "NO DIVING".
export const Stamp: React.FC<{ text: string; at?: number; x?: number; y?: number; color?: string; rotate?: number; size?: number }> = ({
  text,
  at = 30,
  x = 640,
  y = 300,
  color = "#1b2233",
  rotate = -8,
  size = 40,
}) => {
  const p = usePop(at, 8);
  const sc = interpolate(p, [0, 1], [2.2, 1]);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${sc})`,
        opacity: interpolate(p, [0, 0.2], [0, 1], { extrapolateRight: "clamp" }),
        background: "#f4ecd8",
        border: `5px solid ${color}`,
        outline: `3px solid #f4ecd8`,
        boxShadow: "0 8px 0 rgba(0,0,0,0.25)",
        color,
        fontFamily: FONT_FAMILY,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: 2,
        padding: "6px 26px",
        borderRadius: 10,
        whiteSpace: "nowrap",
      }}
    >
      {text.toUpperCase()}
    </div>
  );
};

// Ficha de persona (como "LAUREN BRUNER — ONE OF THE VERY LAST TO ESCAPE").
export const NameCard: React.FC<{ name: string; role: string; at?: number; x?: number; y?: number }> = ({
  name,
  role,
  at = 12,
  x = 190,
  y = 560,
}) => {
  const p = usePop(at, 13);
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: `translateX(${(1 - p) * -60}px)`,
        opacity: Math.min(1, p * 1.5),
        display: "flex",
        alignItems: "center",
        gap: 18,
        background: "rgba(20,27,41,0.94)",
        borderLeft: `6px solid ${C.red}`,
        borderRadius: 10,
        padding: "16px 28px 16px 18px",
        fontFamily: FONT_FAMILY,
        boxShadow: "0 8px 20px rgba(0,0,0,0.35)",
      }}
    >
      <svg width={46} height={46} viewBox="0 0 46 46">
        <circle cx={23} cy={23} r={23} fill="#46505f" />
        <circle cx={23} cy={18} r={8} fill="#a9b2bf" />
        <path d="M9 39 Q23 24 37 39 Z" fill="#a9b2bf" />
      </svg>
      <div>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 28, lineHeight: 1.1 }}>{name.toUpperCase()}</div>
        <div style={{ color: "#ef6a43", fontWeight: 700, fontSize: 15, letterSpacing: 1, marginTop: 4 }}>{role.toUpperCase()}</div>
      </div>
    </div>
  );
};

// Etiqueta con flecha señalando algo (como "NAVY PROPERTY").
export const Tag: React.FC<{ text: string; x: number; y: number; tx: number; ty: number; at?: number }> = ({ text, x, y, tx, ty, at = 20 }) => {
  const p = usePop(at, 12);
  return (
    <>
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0, opacity: p }}>
        <line x1={x} y1={y} x2={x + (tx - x) * p} y2={y + (ty - y) * p} stroke="#1b1d22" strokeWidth={3} />
        <circle cx={tx} cy={ty} r={6 * p} fill="#1b1d22" />
      </svg>
      <div
        style={{
          position: "absolute",
          left: x,
          top: y,
          transform: `translate(-50%, -50%) rotate(-6deg) scale(${0.6 + 0.4 * p})`,
          opacity: p,
          background: "#f2e8cf",
          border: "3px solid #1b1d22",
          borderRadius: 6,
          padding: "6px 16px",
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: 22,
          color: "#1b1d22",
          whiteSpace: "nowrap",
        }}
      >
        ● {text.toUpperCase()}
      </div>
    </>
  );
};
