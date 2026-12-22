import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

// Coordenadas tachadas / confidenciales, al estilo "EXACT LOCATION /
// CONFIDENTIAL" de la competencia (ver dense3 tile.jpg, 22-dic). Las
// cifras son decorativas (HUD), no datos reales. A mitad de escena
// aparecen las barras negras de censura, que no estaban al principio.
export const CoordinateLockCard: React.FC<{ seedKey: string }> = ({ seedKey }) => {
  const frame = useCurrentFrame();
  const h = hashStr(seedKey);
  const lat = (h % 9000) / 100;
  const lon = ((h >> 3) % 18000) / 100;

  const camX = interpolate(frame, [0, 100, 210, 300], [-12, 14, -6, 8], { extrapolateRight: "clamp" });
  const camScale = interpolate(frame, [0, 100, 210, 300], [1.1, 1.0, 1.08, 1.02], { extrapolateRight: "clamp" });

  const censorIn = interpolate(frame, [95, 120], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const row = (label: string, value: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 18 }}>
      <div style={{ fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 18, color: "#6b7f8c", width: 70 }}>{label}</div>
      <div style={{ position: "relative", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 30, color: "#E8E2D4" }}>
        {value}
        <div
          style={{
            position: "absolute",
            inset: "4px -6px",
            background: "#0A0E13",
            borderRadius: 3,
            transform: `scaleX(${censorIn})`,
            transformOrigin: "left",
          }}
        />
      </div>
    </div>
  );

  return (
    <div style={{ position: "absolute", inset: 0, background: "#0E1620", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -30, transform: `translateX(${camX}px) scale(${camScale})` }}>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            background: "#121B26",
            border: "1px solid #283241",
            borderRadius: 14,
            padding: "30px 46px",
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 800,
              fontSize: 18,
              color: "#8aa0ad",
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            Ubicación exacta
          </div>
          {row("LAT", `${lat.toFixed(4)}`)}
          {row("LON", `${lon.toFixed(4)}`)}
          <div
            style={{
              marginTop: 22,
              display: "flex",
              gap: 10,
              opacity: censorIn,
            }}
          >
            <div
              style={{
                background: "#3A2A2A",
                color: "#E07A6E",
                fontFamily: FONT_FAMILY,
                fontWeight: 800,
                fontSize: 14,
                padding: "6px 14px",
                borderRadius: 20,
                letterSpacing: 1,
              }}
            >
              CONFIDENCIAL
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
