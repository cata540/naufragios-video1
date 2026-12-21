import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

const WRECKS = [
  { name: "RMS Lusitania", year: "1915" },
  { name: "HMHS Britannic", year: "1916" },
  { name: "SS Thistlegorm", year: "1941" },
  { name: "MV Le Joola", year: "2002" },
  { name: "MV Goya", year: "1945" },
  { name: "MV Doña Paz", year: "1987" },
  { name: "Bretagne", year: "1940" },
  { name: "USS Utah", year: "1941" },
  { name: "U-166", year: "1942" },
  { name: "K-129", year: "1968" },
  { name: "RMS Titanic", year: "1912" },
  { name: "SS Andrea Doria", year: "1956" },
  { name: "SS Kielce", year: "1967" },
];

const CARD_W = 220;
const GAP = 24;

// Recap tipo carrete de pelicula: todos los pecios desfilando antes del
// checklist final, para que el cierre no sea una sola pantalla fija.
export const ClosingReel: React.FC = () => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const scrollSpeed = 2.6;
  const totalW = WRECKS.length * (CARD_W + GAP);
  const scrollX = -((frame * scrollSpeed) % totalW);

  return (
    <div style={{ position: "absolute", inset: 0, background: "#0b0f14", overflow: "hidden", opacity }}>
      <div
        style={{
          position: "absolute",
          top: 70,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: 36,
          color: "#fff",
          letterSpacing: 1,
        }}
      >
        6 NIVELES. 13 NAUFRAGIOS REALES.
      </div>

      <div style={{ position: "absolute", top: 220, left: 0, height: 280, width: "100%" }}>
        <div style={{ position: "absolute", left: scrollX, top: 0, display: "flex", gap: GAP }}>
          {[...WRECKS, ...WRECKS].map((w, i) => {
            const bob = Math.sin(frame / 20 + i) * 6;
            return (
              <div
                key={i}
                style={{
                  width: CARD_W,
                  height: 260,
                  background: "#f4efe4",
                  borderRadius: 6,
                  padding: 14,
                  transform: `translateY(${bob}px) rotate(${(i % 2 === 0 ? -2 : 2)}deg)`,
                  boxShadow: "0 14px 26px rgba(0,0,0,0.4)",
                }}
              >
                <div style={{ width: "100%", height: 170, background: "#1c6f8c", borderRadius: 3 }} />
                <div
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 700,
                    fontSize: 15,
                    color: "#23262b",
                    marginTop: 10,
                    textAlign: "center",
                  }}
                >
                  {w.name}
                </div>
                <div
                  style={{
                    fontFamily: FONT_FAMILY,
                    fontWeight: 600,
                    fontSize: 12,
                    color: "#7a7468",
                    textAlign: "center",
                    marginTop: 4,
                  }}
                >
                  {w.year}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* perforaciones de carrete de pelicula arriba y abajo */}
      {[60, 560].map((y, row) => (
        <div key={row} style={{ position: "absolute", left: 0, right: 0, top: y, display: "flex", gap: 30, paddingLeft: 10 }}>
          {Array.from({ length: 30 }).map((_, i) => (
            <div key={i} style={{ width: 14, height: 14, borderRadius: 3, background: "#2a2f36" }} />
          ))}
        </div>
      ))}
    </div>
  );
};
