import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

// Escena del "momento exacto del hundimiento", específica por tipo de
// incidente (torpedo, mina, bomba, colisión, iceberg, tormenta, explosión
// interna) — lo que faltaba en TODO el vídeo: cada pecio solo mostraba
// mapa/ficha/foto, nunca el hecho concreto que cuenta el guion en ese
// momento. Silueta de barco (reaprovechando el estilo plano del resto del
// proyecto) + el efecto de impacto correspondiente, siempre en movimiento.

// Calcado del barco real de la competencia (oynxgates): casco oscuro con
// franja de proa en burdeos, banda blanca de ojos de buey, cubierta clara
// y chimeneas rojas con remate negro — trazo fino, no el contorno negro
// grueso del resto del proyecto (ese estilo es solo para el buzo/submarino).
const Ship: React.FC<{ tilt?: number; sinkY?: number; frame: number; funnels?: number; cargo?: boolean }> = ({
  tilt = 0,
  sinkY = 0,
  frame,
  funnels = 2,
  cargo = false,
}) => {
  const bob = Math.sin(frame / 22) * 3;
  const smokeDrift = (frame % 90) / 90;
  const hullW = 420;
  const portholeCount = 11;
  const portholes = Array.from({ length: portholeCount }).map((_, i) => 24 + i * ((hullW - 48) / (portholeCount - 1)));
  const funnelXs = Array.from({ length: funnels }).map((_, i) => 150 + i * (120 / Math.max(1, funnels - 1 || 1)));
  return (
    <svg
      width="460"
      height="170"
      viewBox="0 0 460 170"
      style={{ position: "absolute", left: 410, top: 260 + sinkY + bob, transform: `rotate(${tilt}deg)`, transformOrigin: "230px 140px" }}
    >
      {/* casco: negro/azul oscuro abajo, franja burdeos justo en la línea de flotación */}
      <path d="M20 95 L420 95 L440 140 L420 150 L20 150 L0 140 Z" fill="#161b22" stroke="#0a0d12" strokeWidth={2} />
      <path d="M20 95 L420 95 L428 108 L12 108 Z" fill="#7a2230" stroke="#0a0d12" strokeWidth={1.5} />
      {/* cubierta blanca con fila de ojos de buey */}
      <rect x="18" y="68" width="404" height="27" rx="2" fill="#e9e7df" stroke="#0a0d12" strokeWidth={1.5} />
      {portholes.map((px, i) => (
        <circle key={i} cx={px} cy={81} r={4.2} fill="#161b22" />
      ))}
      {/* segunda cubierta, más estrecha, gris claro */}
      {!cargo && <rect x="60" y="52" width="320" height="18" fill="#c9cdd2" stroke="#0a0d12" strokeWidth={1.5} />}
      {/* puente de mando */}
      <rect x="170" y="38" width="90" height="16" fill="#c9cdd2" stroke="#0a0d12" strokeWidth={1.5} />
      {/* chimeneas: tubo negro + banda roja ancha, igual que el de referencia */}
      {funnelXs.map((fx, i) => (
        <g key={i}>
          <rect x={fx} y={cargo ? 10 : -6} width="22" height={cargo ? 44 : 60} fill="#b23a2e" stroke="#0a0d12" strokeWidth={1.5} />
          <rect x={fx} y={cargo ? 10 : -6} width="22" height="8" fill="#161b22" />
        </g>
      ))}
      <g opacity={0.45}>
        <circle cx={funnelXs[0] + 11 + Math.sin(smokeDrift * 6) * 6} cy={-30 - smokeDrift * 30} r={10 + smokeDrift * 8} fill="#cfd6da" />
        <circle cx={funnelXs[funnelXs.length - 1] + 11 + Math.sin(smokeDrift * 6 + 1) * 6} cy={-20 - smokeDrift * 40} r={9 + smokeDrift * 7} fill="#cfd6da" />
      </g>
      {/* mástiles finos a proa y popa */}
      <line x1="35" y1="68" x2="35" y2="18" stroke="#0a0d12" strokeWidth={2} />
      <line x1="405" y1="68" x2="405" y2="30" stroke="#0a0d12" strokeWidth={2} />
      {/* línea de flotación / mar */}
      <line x1="0" y1="150" x2="460" y2="150" stroke="#2a7d9c" strokeWidth={2} opacity={0.6} />
    </svg>
  );
};

const Waterline: React.FC = () => (
  <div style={{ position: "absolute", left: 0, right: 0, top: 420, bottom: 0, background: "linear-gradient(#1c6f8c, #0c3a4a)" }} />
);

type IncidentKind = "torpedo" | "mine" | "bomb" | "collision" | "iceberg" | "storm" | "explosion";

// Variedad real de silueta por tipo de hundimiento: liner grande de varias
// chimeneas (iceberg/collision), buque de guerra de una chimenea
// (torpedo/mine/explosion), carguero bajo (bomb/storm) — no siempre el
// mismo barco repetido.
const SHIP_LOOK: Record<IncidentKind, { funnels: number; cargo: boolean }> = {
  torpedo: { funnels: 1, cargo: false },
  mine: { funnels: 2, cargo: false },
  bomb: { funnels: 1, cargo: true },
  collision: { funnels: 3, cargo: false },
  iceberg: { funnels: 4, cargo: false },
  storm: { funnels: 1, cargo: true },
  explosion: { funnels: 2, cargo: false },
};

export const IncidentScene: React.FC<{
  kind: IncidentKind;
  label: string;
}> = ({ kind, label }) => {
  const frame = useCurrentFrame();
  const labelOpacity = interpolate(frame, [18, 32], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const impactFrame = 45;
  const blast = interpolate(frame, [impactFrame, impactFrame + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const blastR = interpolate(blast, [0, 1], [10, 160]);
  const blastOp = interpolate(blast, [0, 1], [0.9, 0]);
  const sinkY = interpolate(frame, [impactFrame, impactFrame + 120], [0, 60], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tilt = interpolate(frame, [impactFrame, impactFrame + 120], [0, 9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const renderImpact = () => {
    if (kind === "torpedo") {
      const trailX = interpolate(frame, [0, impactFrame], [40, 560], { extrapolateRight: "clamp" });
      return (
        <>
          {frame < impactFrame && (
            <div style={{ position: "absolute", left: trailX, top: 365, width: 60, height: 6, background: "#D7DEE0", borderRadius: 3 }} />
          )}
          <svg width={blastR * 2} height={blastR * 2} style={{ position: "absolute", left: 540 - blastR, top: 345 - blastR, opacity: blastOp }}>
            <circle cx={blastR} cy={blastR} r={blastR * 0.9} fill="#F4C542" />
            <circle cx={blastR} cy={blastR} r={blastR * 0.55} fill="#E8622C" />
          </svg>
        </>
      );
    }
    if (kind === "mine") {
      const bob = Math.sin(frame / 18) * 4;
      return (
        <>
          {frame < impactFrame && (
            <svg width="40" height="40" style={{ position: "absolute", left: 560, top: 380 + bob }}>
              <circle cx={20} cy={20} r={14} fill="#1c2024" />
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return <line key={i} x1={20} y1={20} x2={20 + Math.cos(a) * 20} y2={20 + Math.sin(a) * 20} stroke="#1c2024" strokeWidth={3} />;
              })}
            </svg>
          )}
          <svg width={blastR * 2} height={blastR * 2} style={{ position: "absolute", left: 580 - blastR, top: 400 - blastR, opacity: blastOp }}>
            <circle cx={blastR} cy={blastR} r={blastR * 0.85} fill="#F4C542" />
          </svg>
        </>
      );
    }
    if (kind === "bomb") {
      const dropY = interpolate(frame, [0, impactFrame], [40, 350], { extrapolateRight: "clamp" });
      return (
        <>
          {frame < impactFrame && <div style={{ position: "absolute", left: 620, top: dropY, width: 14, height: 26, borderRadius: 7, background: "#2A3240" }} />}
          <svg width={blastR * 2} height={blastR * 2} style={{ position: "absolute", left: 620 - blastR, top: 350 - blastR, opacity: blastOp }}>
            <circle cx={blastR} cy={blastR} r={blastR} fill="#E8622C" />
          </svg>
        </>
      );
    }
    if (kind === "collision") {
      const otherX = interpolate(frame, [0, impactFrame], [950, 760], { extrapolateRight: "clamp" });
      return (
        <>
          <svg width="220" height="100" viewBox="0 0 220 100" style={{ position: "absolute", left: otherX, top: 300 }}>
            <path d="M14 50 C 28 24, 190 24, 204 50 L198 76 L20 76 Z" fill="#8a2d2d" stroke="#161616" strokeWidth={3} />
          </svg>
          <svg width={blastR * 1.4} height={blastR * 1.4} style={{ position: "absolute", left: 740 - blastR * 0.7, top: 330 - blastR * 0.7, opacity: blastOp }}>
            {Array.from({ length: 6 }).map((_, i) => {
              const a = (i / 6) * Math.PI * 2;
              return <line key={i} x1={blastR * 0.7} y1={blastR * 0.7} x2={blastR * 0.7 + Math.cos(a) * blastR * 0.6} y2={blastR * 0.7 + Math.sin(a) * blastR * 0.6} stroke="#D7DEE0" strokeWidth={4} />;
            })}
          </svg>
        </>
      );
    }
    if (kind === "iceberg") {
      return (
        <svg width="260" height="260" viewBox="0 0 260 260" style={{ position: "absolute", left: 760, top: 200 }}>
          <path d="M20 160 L80 20 L140 90 L210 10 L240 160 Z" fill="#E6F2F5" stroke="#9AB8C2" strokeWidth={3} />
        </svg>
      );
    }
    if (kind === "storm") {
      return (
        <svg width={1280} height={300} style={{ position: "absolute", left: 0, top: 350 }}>
          {Array.from({ length: 10 }).map((_, i) => {
            const w = Math.sin(frame / 10 + i) * 18;
            return <path key={i} d={`M${i * 140 - 20} ${40 + w} q35 40 70 0`} stroke="rgba(230,240,245,0.4)" strokeWidth="6" fill="none" />;
          })}
        </svg>
      );
    }
    // explosion interna
    return (
      <svg width={blastR * 2.2} height={blastR * 2.2} style={{ position: "absolute", left: 600 - blastR * 1.1, top: 330 - blastR * 1.1, opacity: blastOp }}>
        <circle cx={blastR * 1.1} cy={blastR * 1.1} r={blastR} fill="#F4C542" />
        <circle cx={blastR * 1.1} cy={blastR * 1.1} r={blastR * 0.6} fill="#E8622C" />
      </svg>
    );
  };

  return (
    <div style={{ position: "absolute", inset: 0, background: "#0a1420", overflow: "hidden" }}>
      <Waterline />
      <Ship tilt={tilt} sinkY={sinkY} frame={frame} funnels={SHIP_LOOK[kind].funnels} cargo={SHIP_LOOK[kind].cargo} />
      {renderImpact()}
      <div
        style={{
          position: "absolute",
          left: 60,
          bottom: 70,
          opacity: labelOpacity,
          background: "rgba(10,18,28,0.88)",
          border: "2px solid #E8622C",
          borderRadius: 10,
          padding: "12px 20px",
          maxWidth: 560,
          fontFamily: FONT_FAMILY,
          fontWeight: 700,
          fontSize: 18,
          color: "#fff",
        }}
      >
        {label}
      </div>
    </div>
  );
};
