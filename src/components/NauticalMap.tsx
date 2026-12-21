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

// Mapa calcado del estilo real de la competencia (frames extraidos de su
// video): mar liso de un solo color, una masa de tierra en color crema con
// un trazo simple, el nombre de la region sobre la tierra o el mar, y un
// barquito navegando por una ruta de puntos. Nada de cuadricula ni X: eso
// no sale en su video. Seed por pecio para que la forma de la tierra, el
// lado y la ruta cambien cada vez.
export const NauticalMap: React.FC<{
  oceanLabel?: string;
  placeLabel?: string;
}> = ({ oceanLabel = "OCÉANO", placeLabel }) => {
  const frame = useCurrentFrame();
  const seed = hashStr((oceanLabel ?? "") + (placeLabel ?? ""));
  const opacity = interpolate(frame, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const SEA_COLORS = ["#2E6E7A", "#235566", "#1E5C52", "#2B5470"];
  const seaColor = SEA_COLORS[seed % SEA_COLORS.length];

  const camX = interpolate(frame, [0, 100, 200], [-14, 14, -8], { extrapolateRight: "clamp" });
  const camScale = interpolate(frame, [0, 100, 200], [1.05, 1.0, 1.03], { extrapolateRight: "clamp" });

  const coastSide = seed % 2 === 0 ? "left" : "right";
  const bumps = Array.from({ length: 5 }).map((_, i) => 140 + rand(seed, i) * 160);
  const landPath =
    coastSide === "left"
      ? `0,-40 ${bumps.map((v, i) => `${bumps[i] * 0.9},${i * 160 + 40}`).join(" ")} 0,780`
      : `1280,-40 ${bumps.map((v, i) => `${1280 - bumps[i] * 0.9},${i * 160 + 40}`).join(" ")} 1280,780`;

  const shipPath =
    coastSide === "left"
      ? { x1: 420, y1: 600, x2: 1060, y2: 150 }
      : { x1: 860, y1: 600, x2: 220, y2: 150 };
  const shipT = interpolate(frame % 300, [0, 300], [0, 1]);
  const shipX = interpolate(shipT, [0, 1], [shipPath.x1, shipPath.x2]);
  const shipY = interpolate(shipT, [0, 1], [shipPath.y1, shipPath.y2]);
  const dotCount = 14;

  return (
    <div style={{ position: "absolute", inset: 0, background: seaColor, overflow: "hidden", opacity }}>
      <div style={{ position: "absolute", inset: 0, transform: `translateX(${camX}px) scale(${camScale})`, transformOrigin: "center" }}>
        <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
          <polygon points={landPath} fill="#E8D9A8" stroke="#C9B979" strokeWidth={3} />
          {Array.from({ length: dotCount }).map((_, i) => {
            const t = i / (dotCount - 1);
            const x = interpolate(t, [0, 1], [shipPath.x1, shipPath.x2]);
            const y = interpolate(t, [0, 1], [shipPath.y1, shipPath.y2]);
            return <circle key={i} cx={x} cy={y} r={3} fill="rgba(255,255,255,0.55)" />;
          })}
        </svg>

        <div
          style={{
            position: "absolute",
            right: coastSide === "left" ? 60 : "auto",
            left: coastSide === "left" ? "auto" : 60,
            top: 36,
            fontFamily: FONT_FAMILY,
            fontWeight: 800,
            fontSize: 44,
            letterSpacing: 3,
            color: "rgba(255,255,255,0.7)",
          }}
        >
          {oceanLabel}
        </div>

        {placeLabel && (
          <div
            style={{
              position: "absolute",
              left: coastSide === "left" ? 60 : "auto",
              right: coastSide === "left" ? "auto" : 60,
              bottom: 70,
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

        {/* diana pulsante en el punto exacto del pecio */}
        {(() => {
          const pulse = (frame % 60) / 60;
          const ringR = interpolate(pulse, [0, 1], [10, 34]);
          const ringOp = interpolate(pulse, [0, 1], [0.7, 0]);
          return (
            <svg width={120} height={120} style={{ position: "absolute", left: shipPath.x2 - 60, top: shipPath.y2 - 60 }}>
              <circle cx={60} cy={60} r={ringR} fill="none" stroke="#E6B93A" strokeWidth={3} opacity={ringOp} />
              <circle cx={60} cy={60} r={7} fill="#E6B93A" stroke="#1A1E23" strokeWidth={2} />
            </svg>
          );
        })()}

        <svg width={56} height={34} viewBox="0 0 56 34" style={{ position: "absolute", left: shipX - 28, top: shipY - 17 }}>
          <path d="M4 22 L52 22 L45 31 L11 31 Z" fill="#1A1E23" />
          <line x1="28" y1="22" x2="28" y2="4" stroke="#1A1E23" strokeWidth="3" />
          <path d="M28 7 L44 20 L28 20 Z" fill="#1A1E23" />
        </svg>
      </div>

      {/* vineta suave para que no se vea plano */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.28) 100%)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
