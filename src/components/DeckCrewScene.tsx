import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";
import { Character } from "./Character";

type CrewMember = { x: number; coatColor: string; hatColor: string; pointing?: boolean };

// Escena de cubierta con tripulacion/pasajeros reales dibujados, igual que
// la competencia (personajes planos en la cubierta de un barco, de noche
// o de dia), con camara en 3 posiciones y caption que entra a mitad.
export const DeckCrewScene: React.FC<{
  crew: CrewMember[];
  caption: string;
  night?: boolean;
}> = ({ crew, caption, night = true }) => {
  const frame = useCurrentFrame();

  const camX = interpolate(
    frame,
    [0, 110, 220, 330],
    [20, -15, 25, 0],
    { extrapolateRight: "clamp" }
  );
  const camScale = interpolate(frame, [0, 110, 220, 330], [1.08, 1.0, 1.05, 1.0], { extrapolateRight: "clamp" });

  const captionIn = interpolate(frame, [70, 100], [30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const captionOpacity = interpolate(frame, [70, 100], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const sky = night ? "linear-gradient(#0c1726, #1c2e40)" : "linear-gradient(#bcd8e8, #e8f0ee)";
  const sea = night ? "#152433" : "#2f6b7c";

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: sky }}>
      <div style={{ position: "absolute", inset: -60, transform: `translateX(${camX}px) scale(${camScale})` }}>
        {night &&
          Array.from({ length: 30 }).map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: (i * 73) % 1300,
                top: (i * 41) % 260,
                width: 2,
                height: 2,
                borderRadius: "50%",
                background: "#fff",
                opacity: 0.5,
              }}
            />
          ))}

        {/* mar de fondo */}
        <div style={{ position: "absolute", left: 0, right: 0, top: 300, bottom: 0, background: sea }} />
        <svg width={1400} height={100} style={{ position: "absolute", top: 290, left: 0 }}>
          {Array.from({ length: 14 }).map((_, i) => {
            const w = Math.sin(frame / 20 + i) * 4;
            return (
              <path
                key={i}
                d={`M${i * 100 - 10} ${20 + w} q15 10 30 0`}
                stroke="rgba(255,255,255,0.15)"
                strokeWidth="2"
                fill="none"
              />
            );
          })}
        </svg>

        {/* cubierta de madera */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 420,
            bottom: 0,
            background: "repeating-linear-gradient(90deg, #6b4a30, #6b4a30 48px, #5c3e28 48px, #5c3e28 52px)",
          }}
        />
        <div style={{ position: "absolute", left: 0, right: 0, top: 410, height: 10, background: "#2a2d30" }} />

        {/* baranda */}
        <svg width={1400} height={80} style={{ position: "absolute", top: 320, left: 0 }}>
          {Array.from({ length: 24 }).map((_, i) => (
            <rect key={i} x={i * 58} y={0} width="6" height="78" fill="#3a2c1e" />
          ))}
          <rect x="0" y="0" width="1400" height="8" fill="#3a2c1e" />
          <rect x="0" y="40" width="1400" height="6" fill="#3a2c1e" />
        </svg>

        {crew.map((c, i) => (
          <Character
            key={i}
            x={c.x}
            y={410}
            coatColor={c.coatColor}
            hatColor={c.hatColor}
            pointing={c.pointing}
            bob={Math.sin(frame / 25 + i) * 3}
          />
        ))}
      </div>

      <div
        style={{
          position: "absolute",
          left: 60,
          bottom: 70,
          opacity: captionOpacity,
          transform: `translateY(${captionIn}px)`,
          background: "rgba(10,18,28,0.85)",
          border: "2px solid #ffe07a",
          borderRadius: 10,
          padding: "12px 20px",
          maxWidth: 520,
        }}
      >
        <div style={{ fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 17, color: "#ffe07a" }}>{caption}</div>
      </div>
    </div>
  );
};
