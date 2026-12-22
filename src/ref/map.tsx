import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import MAPS from "./maps.json";
import { C, usePop } from "./base";
import { FONT_FAMILY } from "../theme";

type MapData = {
  wide: { d: string; pins: { name: string; x: number; y: number }[]; cur: { x: number; y: number }; route: { x1: number; y1: number; x2: number; y2: number; fromPrev: boolean } };
  zoom: { d: string; cur: { x: number; y: number } };
};
const DATA = MAPS as unknown as Record<string, MapData>;

const Lock: React.FC<{ open?: boolean; color?: string; size?: number }> = ({ open, color = "#8b96a3", size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d={open ? "M8 10V7a4 4 0 0 1 8-.5" : "M8 10V7a4 4 0 0 1 8 0v3"} stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" />
    <rect x={5} y={10} width={14} height={11} rx={2.5} fill={color} />
  </svg>
);

const Compass: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const frame = useCurrentFrame();
  const wob = Math.sin(frame / 18) * 6;
  return (
    <svg width={130} height={130} viewBox="-65 -65 130 130" style={{ position: "absolute", left: x - 65, top: y - 65 }}>
      <circle r={52} fill="#e9f2f5" stroke={C.ink} strokeWidth={3} />
      <circle r={40} fill="none" stroke={C.ink} strokeWidth={1.5} strokeDasharray="3 5" />
      <g transform={`rotate(${wob})`}>
        <path d="M0 -46 L9 0 L0 46 L-9 0 Z" fill="#f4ecd8" stroke={C.ink} strokeWidth={2.5} />
        <path d="M0 -46 L9 0 L-9 0 Z" fill={C.red} stroke={C.ink} strokeWidth={2.5} />
        <path d="M-46 0 L0 7 L46 0 L0 -7 Z" fill="#c9d6dc" stroke={C.ink} strokeWidth={2} />
      </g>
      <circle r={5} fill={C.ink} />
      <text y={-54} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={15} fill={C.ink} dy={-2}>
        N
      </text>
    </svg>
  );
};

// Mapa calcado de la competencia: papel cuadriculado azul claro, tierra
// crema con contorno negro (costa real), rosa de los vientos, chinchetas
// grises con candado, ruta discontinua desde el pecio anterior y caja de
// etiqueta abajo a la izquierda. Arranca amplio y se acerca al pecio.
export const RefMap: React.FC<{
  wreck: string;
  index: number;
  total: number;
  label: string; // "OLD HEAD OF KINSALE, IRLANDA"
  levelColor: string;
  dur: number;
  view?: "wide" | "zoom";
  secret?: boolean; // ubicación clasificada: chincheta "?" y zona tachada
  depth?: string;
}> = ({ wreck, index, total, label, levelColor, dur, view = "wide", secret = false, depth }) => {
  const frame = useCurrentFrame();
  const m = DATA[wreck];
  const v = view === "wide" ? m.wide : m.zoom;
  const cur = v.cur;
  const zoomT = interpolate(frame, [0, dur], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const sc = view === "wide" ? 1 + 0.45 * zoomT : 1.15 + 0.25 * zoomT;
  // la cámara se va hacia el pecio
  const fx = 640 + (cur.x - 640) * zoomT * 0.85;
  const fy = 360 + (cur.y - 360) * zoomT * 0.85;
  const routeP = interpolate(frame, [8, Math.min(dur * 0.55, 70)], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
  const r = m.wide.route;
  const cx = (r.x1 + r.x2) / 2;
  const cy = Math.min(r.y1, r.y2) - 80;
  const len = Math.hypot(r.x2 - r.x1, r.y2 - r.y1) * 1.25;
  const labelP = usePop(Math.round(dur * 0.35), 13);
  const pinP = usePop(view === "wide" ? Math.round(Math.min(dur * 0.5, 74)) : 6, 9);
  const pulse = 1 + 0.18 * Math.sin(frame / 6);
  const depthP = usePop(Math.round(dur * 0.55), 12);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: C.mapSea }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${640 - fx}px, ${360 - fy}px) scale(${sc})`, transformOrigin: `${fx}px ${fy}px` }}>
        <svg width={1280} height={720} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          {Array.from({ length: 40 }).map((_, i) => (
            <line key={`v${i}`} x1={-400 + i * 52} y1={-400} x2={-400 + i * 52} y2={1200} stroke={C.mapGrid} strokeWidth={1.5} />
          ))}
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={`h${i}`} x1={-400} y1={-400 + i * 52} x2={1700} y2={-400 + i * 52} stroke={C.mapGrid} strokeWidth={1.5} />
          ))}
          {/* sombra + tierra */}
          <path d={v.d} fill="#c8b98f" transform="translate(4,5)" />
          <path d={v.d} fill={C.land} stroke={C.ink} strokeWidth={view === "wide" ? 2.2 : 3} strokeLinejoin="round" />
          {view === "wide" && !secret && (
            <path
              d={`M${r.x1} ${r.y1} Q${cx} ${cy} ${r.x2} ${r.y2}`}
              fill="none"
              stroke={C.ink}
              strokeWidth={4}
              strokeDasharray="12 10"
              strokeDashoffset={0}
              pathLength={len}
              style={{ strokeDasharray: `12 10`, clipPath: undefined }}
              opacity={0.85}
              mask={`url(#rm-${index})`}
            />
          )}
          <defs>
            <mask id={`rm-${index}`}>
              <path d={`M${r.x1} ${r.y1} Q${cx} ${cy} ${r.x2} ${r.y2}`} fill="none" stroke="#fff" strokeWidth={12} strokeDasharray={`${len * routeP} ${len * 2}`} pathLength={len} />
            </mask>
          </defs>
          {view === "wide" &&
            m.wide.pins
              .filter((p) => p.name !== wreck)
              .map((p) => (
                <g key={p.name} transform={`translate(${p.x},${p.y})`}>
                  <circle r={13} fill="#7c8794" stroke={C.ink} strokeWidth={2.5} />
                  <foreignObject x={-9} y={-10} width={18} height={18}>
                    <Lock color="#e9eef2" size={18} />
                  </foreignObject>
                </g>
              ))}
          {secret && (
            <g opacity={pinP}>
              <circle cx={cur.x} cy={cur.y} r={150 * pulse} fill="rgba(217,57,47,0.12)" stroke={C.red} strokeWidth={3} strokeDasharray="10 8" />
            </g>
          )}
          <g transform={`translate(${cur.x},${cur.y}) scale(${pinP})`}>
            <circle r={26 * pulse} fill="none" stroke={levelColor} strokeWidth={4} opacity={0.6} />
            <path d="M0 0 C-22 -28 -20 -56 0 -58 C20 -56 22 -28 0 0 Z" fill={secret ? C.ink : C.red} stroke={C.ink} strokeWidth={3} />
            <circle cy={-38} r={10} fill="#f4ecd8" />
            {secret && (
              <text y={-31} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={20} fill={C.ink}>
                ?
              </text>
            )}
          </g>
        </svg>
      </div>
      <Compass x={1170} y={250} />
      {depth && (
        <div
          style={{
            position: "absolute",
            right: 70,
            bottom: 70,
            transform: `scale(${0.6 + 0.4 * depthP})`,
            opacity: depthP,
            background: C.blue,
            border: `3px solid ${C.blueEdge}`,
            borderRadius: 999,
            color: "#fff",
            fontFamily: FONT_FAMILY,
            fontWeight: 800,
            fontSize: 21,
            padding: "8px 24px",
          }}
        >
          ▼ {depth}
        </div>
      )}
      {/* caja de etiqueta abajo a la izquierda */}
      <div
        style={{
          position: "absolute",
          left: 48,
          bottom: 52,
          transform: `translateY(${(1 - labelP) * 40}px)`,
          opacity: labelP,
          background: "rgba(20,27,41,0.95)",
          borderRadius: 14,
          padding: "14px 22px 16px",
          fontFamily: FONT_FAMILY,
          boxShadow: "0 8px 0 rgba(0,0,0,0.2)",
          maxWidth: 720,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ background: C.blue, color: "#fff", fontWeight: 800, fontSize: 16, padding: "3px 12px", borderRadius: 6 }}>
            {index === 0 ? "SIN VIGILANCIA" : `PECIO ${String(index).padStart(2, "0")}/${total}`}
          </span>
          {Array.from({ length: 6 }).map((_, i) => (
            <Lock key={i} open={i < 0} color={i < Math.ceil(index / 2.2) ? levelColor : "#4a5566"} size={16} />
          ))}
        </div>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 26, marginTop: 6, letterSpacing: 0.5, whiteSpace: "nowrap" }}>{label.toUpperCase()}</div>
      </div>
    </div>
  );
};
