import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

// Documento de permiso con mazo/sello, al estilo "PERMISSION / BY LAW"
// de la competencia (ver dense2 tile.jpg, 22-dic): hoja oficial + sello
// rojo que cae a mitad de escena. Rompe la repetición del locker/urna
// cuando el nivel del pecio no tiene ya su propia pantalla de bóveda o
// zona restringida.
export const PermitStampCard: React.FC<{
  place: string;
  year: string;
}> = ({ place, year }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  const rise = interpolate(enter, [0, 1], [50, 0]);

  const camX = interpolate(frame, [0, 110, 220, 320], [16, -10, 8, -4], { extrapolateRight: "clamp" });
  const camScale = interpolate(frame, [0, 110, 220, 320], [1.12, 1.0, 1.1, 1.02], { extrapolateRight: "clamp" });

  const stampEnter = spring({ frame: Math.max(0, frame - 90), fps, config: { damping: 8, mass: 1 } });
  const stampScale = interpolate(stampEnter, [0, 1], [2.6, 1]);
  const stampRotate = interpolate(stampEnter, [0, 1], [-30, -14]);
  const stampOpacity = interpolate(frame, [90, 104], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div style={{ position: "absolute", inset: 0, background: "#2A1D14", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -40, transform: `translateX(${camX}px) scale(${camScale})` }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, calc(-50% + ${rise}px))`,
            width: 420,
            height: 300,
            background: "#f0e6d2",
            borderRadius: 6,
            boxShadow: "0 30px 60px rgba(0,0,0,0.5)",
            padding: "30px 34px",
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 800,
              fontSize: 26,
              color: "#20262c",
              textAlign: "center",
              letterSpacing: 1,
            }}
          >
            PERMISO
          </div>
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 600,
              fontSize: 16,
              color: "#5a5042",
              textAlign: "center",
              marginTop: 10,
            }}
          >
            {place.toUpperCase()} · {year}
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              style={{
                height: 4,
                width: `${74 - i * 10}%`,
                margin: "20px auto 0",
                background: "#8a7f6a",
                borderRadius: 2,
                opacity: interpolate(frame, [10 + i * 4, 18 + i * 4], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            />
          ))}

          <div
            style={{
              position: "absolute",
              left: "58%",
              top: "68%",
              transform: `translate(-50%, -50%) rotate(${stampRotate}deg) scale(${stampScale})`,
              opacity: stampOpacity,
              border: "5px solid #2E6E7A",
              color: "#2E6E7A",
              fontFamily: FONT_FAMILY,
              fontWeight: 800,
              fontSize: 22,
              letterSpacing: 2,
              padding: "8px 16px",
              borderRadius: 6,
              whiteSpace: "nowrap",
            }}
          >
            POR LEY
          </div>
        </div>
      </div>
    </div>
  );
};
