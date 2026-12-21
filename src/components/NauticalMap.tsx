import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}
function rand(seed: number, i: number) {
  const x = Math.sin(seed + i * 999.77) * 43758.5453;
  return x - Math.floor(x);
}

// Mapa de transicion: estilo vectorial plano como el del canal de
// referencia, pero generado a partir de un seed (ocean+place) para que
// la costa, las X y el rumbo del barco sean distintos en cada pecio,
// con camara en movimiento (nunca la misma pantalla).
export const NauticalMap: React.FC<{
  oceanLabel?: string;
  placeLabel?: string;
}> = ({ oceanLabel = "OCÉANO", placeLabel }) => {
  const frame = useCurrentFrame();
  const seed = hashStr((oceanLabel ?? "") + (placeLabel ?? ""));
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const camX = interpolate(frame, [0, 90, 180], [-18, 18, -10], { extrapolateRight: "clamp" });
  const camScale = interpolate(frame, [0, 90, 180], [1.06, 1.0, 1.03], { extrapolateRight: "clamp" });

  const coastSide = seed % 2 === 0 ? "left" : "right";
  const coastPoints = Array.from({ length: 6 }).map((_, i) => 180 + rand(seed, i) * 140);
  const coastPath =
    coastSide === "left"
      ? `0,0 260,0 ${coastPoints.map((v, i) => `${260 - v * 0.6},${(i + 1) * 110}`).join(" ")} 0,720`
      : `1280,0 1020,0 ${coastPoints.map((v, i) => `${1020 + v * 0.6},${(i + 1) * 110}`).join(" ")} 1280,720`;

  const marks: [number, number][] = Array.from({ length: 9 + (seed % 4) }).map((_, i) => [
    (coastSide === "left" ? 420 : 160) + rand(seed, i * 2) * 640,
    60 + rand(seed, i * 2 + 1) * 560,
  ]);

  const markScale = (i: number) =>
    interpolate(frame, [20 + i * 4, 32 + i * 4], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const shipPath =
    coastSide === "left"
      ? { x1: 380, y1: 620, x2: 1050, y2: 140 }
      : { x1: 900, y1: 620, x2: 230, y2: 140 };
  const shipT = interpolate(frame % 260, [0, 260], [0, 1]);
  const shipX = interpolate(shipT, [0, 1], [shipPath.x1, shipPath.x2]);
  const shipY = interpolate(shipT, [0, 1], [shipPath.y1, shipPath.y2]);

  return (
    <div style={{ position: "absolute", inset: 0, background: "#BFE3EE", overflow: "hidden", opacity }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${camX}px) scale(${camScale})`, transformOrigin: "center" }}>
        {Array.from({ length: 15 }).map((_, i) => (
          <div key={`v${i}`} style={{ position: "absolute", left: i * 95, top: 0, bottom: 0, width: 1, background: "#A8CFDC" }} />
        ))}
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={`h${i}`} style={{ position: "absolute", top: i * 95, left: 0, right: 0, height: 1, background: "#A8CFDC" }} />
        ))}

        <div
          style={{
            position: "absolute",
            right: coastSide === "left" ? 60 : "auto",
            left: coastSide === "left" ? "auto" : 60,
            top: 30,
            fontFamily: FONT_FAMILY,
            fontWeight: 800,
            fontSize: 56,
            letterSpacing: 4,
            color: "rgba(255,255,255,0.55)",
          }}
        >
          {oceanLabel}
        </div>

        <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
          <polygon points={coastPath} fill="#E8D9A8" stroke="#C9B979" strokeWidth={3} />
        </svg>

        {placeLabel && (
          <div
            style={{
              position: "absolute",
              left: coastSide === "left" ? 40 : "auto",
              right: coastSide === "left" ? "auto" : 40,
              top: 160,
              background: "#1A1E23",
              color: "#fff",
              fontFamily: FONT_FAMILY,
              fontWeight: 800,
              fontSize: 24,
              padding: "10px 20px",
              borderRadius: 10,
            }}
          >
            {placeLabel}
          </div>
        )}

        {marks.map(([x, y], i) => (
          <svg key={i} width={34} height={34} style={{ position: "absolute", left: x, top: y, transform: `scale(${markScale(i)})` }}>
            <line x1={4} y1={4} x2={30} y2={30} stroke="#D14545" strokeWidth={6} strokeLinecap="round" />
            <line x1={30} y1={4} x2={4} y2={30} stroke="#D14545" strokeWidth={6} strokeLinecap="round" />
          </svg>
        ))}

        {/* barquito navegando por su rumbo, distinto en cada pecio */}
        <svg width={50} height={30} viewBox="0 0 50 30" style={{ position: "absolute", left: shipX - 25, top: shipY - 15 }}>
          <path d="M4 20 L46 20 L40 28 L10 28 Z" fill="#1A1E23" />
          <line x1="25" y1="20" x2="25" y2="4" stroke="#1A1E23" strokeWidth="3" />
          <path d="M25 6 L40 18 L25 18 Z" fill="#1A1E23" />
        </svg>
      </div>
    </div>
  );
};
