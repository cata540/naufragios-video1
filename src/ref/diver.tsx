import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "./base";
import { Bubbles } from "./under";

// Buzo protagonista calcado del de la competencia: casco de latón redondo
// con tornillos y ventanilla con la cara, traje rojo, botella amarilla con
// grifo gris, piernas azul marino y aletas negras con raya amarilla.
// Colores un poco cambiados (traje más granate, botella mostaza).
export const SUIT = "#d8452f";
export const SUIT_D = "#a8321f";
export const TANK = "#f0b52e";
export const BRASS = "#d9a441";
export const LEGS = "#25305a";

const Helmet: React.FC<{ cx: number; cy: number; r: number; look?: number }> = ({ cx, cy, r, look = 1 }) => (
  <g>
    <circle cx={cx} cy={cy} r={r} fill={BRASS} stroke={C.ink} strokeWidth={4} />
    {[0, 1, 2, 3].map((i) => {
      const a = (Math.PI / 2) * i + Math.PI / 4;
      return <circle key={i} cx={cx + Math.cos(a) * r * 0.8} cy={cy + Math.sin(a) * r * 0.8} r={r * 0.09} fill="#9a6c22" stroke={C.ink} strokeWidth={2} />;
    })}
    <circle cx={cx + look * r * 0.18} cy={cy} r={r * 0.52} fill="#1b1d22" />
    <circle cx={cx + look * r * 0.18} cy={cy} r={r * 0.44} fill="#cfeaf2" />
    <circle cx={cx + look * r * 0.18} cy={cy} r={r * 0.36} fill="#e8a882" />
    <circle cx={cx + look * r * 0.32} cy={cy - r * 0.08} r={r * 0.06} fill={C.ink} />
    <path d={`M${cx + look * r * 0.02} ${cy + r * 0.14} q${look * r * 0.2} ${r * 0.18} ${look * r * 0.4} 0 Z`} fill="#7a2a1e" />
  </g>
);

// Nadando de lado (mira a la derecha; flip para la izquierda).
export const SwimDiver: React.FC<{ x: number; y: number; scale?: number; flip?: boolean; seed?: number; torch?: boolean; tilt?: number }> = ({
  x,
  y,
  scale = 1,
  flip,
  seed = 1,
  torch,
  tilt = 0,
}) => {
  const frame = useCurrentFrame();
  const kick = Math.sin(frame / 4 + seed) * 12;
  const bob = Math.sin(frame / 20 + seed) * 5;
  return (
    <div style={{ position: "absolute", left: x, top: y + bob, transform: `scale(${scale}) ${flip ? "scaleX(-1)" : ""} rotate(${tilt}deg)`, transformOrigin: "50% 50%", width: 300, height: 130, marginLeft: -150, marginTop: -65 }}>
      {torch && (
        <svg width={420} height={260} style={{ position: "absolute", left: 270, top: -60 }}>
          <path d="M0 125 L420 20 L420 240 Z" fill="#fff4c2" opacity={0.16} />
        </svg>
      )}
      <svg width={300} height={130} viewBox="0 0 300 130" style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
        <g transform={`rotate(${kick} 95 72)`}>
          <path d="M95 64 L40 50 L4 30 L10 108 L42 90 L95 80 Z" fill="#1d2027" stroke={C.ink} strokeWidth={3} />
          <path d="M18 40 L22 98" stroke={TANK} strokeWidth={4} />
        </g>
        <rect x={88} y={58} width={70} height={26} rx={12} fill={LEGS} stroke={C.ink} strokeWidth={3} />
        <rect x={150} y={44} width={92} height={54} rx={16} fill={SUIT} stroke={C.ink} strokeWidth={4} />
        <path d="M190 46 L198 96" stroke={SUIT_D} strokeWidth={5} />
        <rect x={156} y={20} width={88} height={28} rx={13} fill={TANK} stroke={C.ink} strokeWidth={4} />
        <rect x={242} y={24} width={14} height={20} rx={3} fill="#a9b0b8" stroke={C.ink} strokeWidth={3} />
        <path d="M256 32 Q272 30 276 46" stroke={C.ink} strokeWidth={3} fill="none" />
        <g transform={`rotate(${Math.sin(frame / 7 + seed) * 6} 210 80)`}>
          <rect x={170} y={74} width={74} height={22} rx={11} fill={SUIT} stroke={C.ink} strokeWidth={3} />
          <ellipse cx={168} cy={88} rx={16} ry={12} fill="#2b2f36" stroke={C.ink} strokeWidth={3} />
        </g>
        <rect x={238} y={52} width={14} height={40} fill={BRASS} stroke={C.ink} strokeWidth={3} />
        <Helmet cx={278} cy={70} r={34} />
      </svg>
      <div style={{ position: "absolute", left: 0, top: 0, transform: flip ? "scaleX(-1)" : undefined }}>
        <Bubbles x={flip ? 10 : 285} y={30} seed={seed} n={6} />
      </div>
    </div>
  );
};

// De pie, de frente, señalando (el "TÚ" de la competencia).
export const StandDiver: React.FC<{ x: number; y: number; scale?: number; seed?: number; wave?: boolean }> = ({ x, y, scale = 1, seed = 1, wave }) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame / 16 + seed) * 2;
  const arm = wave ? Math.sin(frame / 5) * 25 : -10;
  return (
    <svg width={220 * scale} height={420 * scale} viewBox="0 0 220 420" style={{ position: "absolute", left: x - 110 * scale, top: y - 420 * scale + breathe }}>
      <rect x={70} y={300} width={32} height={110} rx={10} fill={LEGS} stroke={C.ink} strokeWidth={4} />
      <rect x={118} y={300} width={32} height={110} rx={10} fill={LEGS} stroke={C.ink} strokeWidth={4} />
      <ellipse cx={82} cy={410} rx={26} ry={10} fill="#1d2027" />
      <ellipse cx={138} cy={410} rx={26} ry={10} fill="#1d2027" />
      <rect x={55} y={150} width={110} height={160} rx={26} fill={SUIT} stroke={C.ink} strokeWidth={4} />
      <rect x={95} y={160} width={30} height={140} fill={SUIT_D} opacity={0.5} />
      <g transform={`rotate(${arm} 160 170)`}>
        <rect x={150} y={160} width={30} height={100} rx={14} fill={SUIT} stroke={C.ink} strokeWidth={4} />
        <circle cx={165} cy={266} r={16} fill="#2b2f36" stroke={C.ink} strokeWidth={3} />
      </g>
      <rect x={40} y={160} width={30} height={100} rx={14} fill={SUIT} stroke={C.ink} strokeWidth={4} />
      <circle cx={55} cy={266} r={16} fill="#2b2f36" stroke={C.ink} strokeWidth={3} />
      <rect x={80} y={132} width={60} height={26} fill={BRASS} stroke={C.ink} strokeWidth={4} />
      <Helmet cx={110} cy={84} r={62} look={0} />
    </svg>
  );
};
