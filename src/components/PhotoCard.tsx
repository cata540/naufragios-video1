import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

// Cada barco saca una silueta distinta (casco, chimeneas, mástiles, ojos de
// buey) a partir de un hash de su nombre, no el mismo barco repintado.
const ShipIllustration: React.FC<{ hullColor: string; seed: string }> = ({ hullColor, seed }) => {
  const h = hashStr(seed);
  const funnels = 1 + (h % 3); // 1-3 chimeneas
  const masts = 1 + ((h >> 3) % 2); // 1-2 mástiles
  const portholes = 6 + ((h >> 5) % 6); // 6-11 ojos de buey
  const hullLen = 280 + ((h >> 8) % 100); // 280-380
  const hullStart = (420 - hullLen) / 2;
  const deckW = hullLen * 0.5;
  const deckStart = (420 - deckW) / 2;
  const tall = (h >> 11) % 2 === 0;

  return (
    <svg viewBox="0 0 420 220" style={{ width: "100%", display: "block" }}>
      <rect width="420" height="220" fill="#dfeef4" />
      <rect y="150" width="420" height="70" fill="#1c6f8c" />
      <path
        d={`M${hullStart} 150 L${hullStart + hullLen} 150 L${hullStart + hullLen - 20} 195 L${hullStart + 20} 195 Z`}
        fill={hullColor}
        stroke="#20262c"
        strokeWidth="3"
      />
      {Array.from({ length: portholes }).map((_, i) => (
        <circle
          key={i}
          cx={hullStart + 25 + i * ((hullLen - 50) / (portholes - 1 || 1))}
          cy={172}
          r="7"
          fill="#ffe07a"
          stroke="#20262c"
          strokeWidth="2"
        />
      ))}
      <rect
        x={deckStart}
        y={tall ? 95 : 110}
        width={deckW}
        height={tall ? 57 : 42}
        fill="#e9e3d2"
        stroke="#20262c"
        strokeWidth="3"
      />
      {Array.from({ length: 6 }).map((_, i) => (
        <circle key={i} cx={deckStart + 20 + i * (deckW - 40) / 5} cy={tall ? 116 : 131} r="5" fill="#2c3540" />
      ))}
      {Array.from({ length: funnels }).map((_, i) => (
        <rect
          key={i}
          x={210 - (funnels - 1) * 22 + i * 44 - 18}
          y={tall ? 45 : 60}
          width="36"
          height={tall ? 67 : 52}
          fill={hullColor}
          stroke="#20262c"
          strokeWidth="3"
        />
      ))}
      {Array.from({ length: masts }).map((_, i) => (
        <line
          key={i}
          x1={300 - i * 160}
          y1="55"
          x2={300 - i * 160}
          y2="150"
          stroke="#20262c"
          strokeWidth="3"
        />
      ))}
    </svg>
  );
};

export const PhotoCard: React.FC<{
  caption: string;
  credit?: string;
  hullColor?: string;
  bg?: string;
  tiltSign?: 1 | -1;
}> = ({ caption, credit, hullColor = "#8a929c", bg = "#0e1a2b", tiltSign = -1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 15, mass: 0.7 } });
  const scale = interpolate(enter, [0, 1], [0.92, 1]);
  const rotate = interpolate(enter, [0, 1], [-4 * tiltSign, -1.5 * tiltSign]);
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  // Deriva lenta de cámara (nunca pantalla fija) y micro-respiración del casco.
  const drift = interpolate(frame % 240, [0, 120, 240], [-10, 10, -10]);
  const driftY = interpolate(frame % 300, [0, 150, 300], [-6, 6, -6]);
  const zoom = 1 + 0.03 * Math.sin(frame / 55);
  const breathe = 1 + 0.015 * Math.sin(frame / 18);

  // A media escena aparece una etiqueta nueva señalando un dato (nunca
  // todo renderizado desde el fotograma 0).
  const labelStart = 65;
  const labelIn = spring({ frame: Math.max(0, frame - labelStart), fps, config: { damping: 14 } });
  const labelOpacity = interpolate(labelIn, [0, 1], [0, 1]);
  const labelX = interpolate(labelIn, [0, 1], [-20, 0]);

  const stars = React.useMemo(
    () =>
      Array.from({ length: 40 }).map((_, i) => ({
        x: (i * 97) % 1280,
        y: (i * 53) % 480,
        r: 1 + (i % 3),
      })),
    []
  );

  const tape = (style: React.CSSProperties) => (
    <div
      style={{
        position: "absolute",
        width: 70,
        height: 26,
        background: "rgba(232, 210, 120, 0.85)",
        boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
        ...style,
      }}
    />
  );

  return (
    <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `translate(${drift}px, ${driftY}px) scale(${zoom})`,
        }}
      >
        <svg width="1280" height="480" style={{ position: "absolute", top: 0, left: 0 }}>
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#ffffff" opacity={0.6} />
          ))}
        </svg>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 150,
            background: "#1c6f8c",
          }}
        />
        <svg
          width="1280"
          height="150"
          viewBox="0 0 1280 150"
          style={{ position: "absolute", left: 0, bottom: 0 }}
        >
          {Array.from({ length: 5 }).map((_, row) =>
            Array.from({ length: 13 }).map((_, col) => {
              const wobble = Math.sin(frame / 20 + row + col) * 4;
              return (
                <path
                  key={`${row}-${col}`}
                  d={`M${col * 100 - 10} ${18 + row * 30 + wobble} q10 10 20 0`}
                  stroke="#8fc3d6"
                  strokeWidth="2.5"
                  fill="none"
                  opacity={0.75}
                />
              );
            })
          )}
        </svg>
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "42%",
            transform: `translate(-50%, -50%) scale(${scale * breathe}) rotate(${rotate}deg)`,
            opacity,
            width: 460,
            background: "#f4efe4",
            borderRadius: 3,
            boxShadow: "0 28px 48px rgba(0,0,0,0.45)",
            padding: 18,
          }}
        >
          {tape({ left: -14, top: -10, transform: "rotate(-18deg)" })}
          {tape({ right: -14, top: -10, transform: "rotate(18deg)" })}
          <ShipIllustration hullColor={hullColor} seed={caption} />
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 700,
              fontSize: 20,
              color: "#23262b",
              textAlign: "center",
              marginTop: 16,
            }}
          >
            {caption}
          </div>
          {credit && (
            <div
              style={{
                fontFamily: FONT_FAMILY,
                fontWeight: 400,
                fontSize: 10,
                color: "#7a7468",
                textAlign: "center",
                marginTop: 10,
                letterSpacing: 0.3,
              }}
            >
              {credit}
            </div>
          )}
        </div>
      </div>
      {frame >= labelStart && (
        <div
          style={{
            position: "absolute",
            right: 60,
            bottom: 70,
            opacity: labelOpacity,
            transform: `translateX(${labelX}px)`,
            background: "rgba(14,26,43,0.9)",
            border: "2px solid #ffe07a",
            borderRadius: 10,
            padding: "10px 16px",
            maxWidth: 320,
          }}
        >
          <div style={{ fontFamily: FONT_FAMILY, fontWeight: 700, fontSize: 15, color: "#ffe07a" }}>
            PECIO REAL, DOCUMENTADO
          </div>
        </div>
      )}
    </div>
  );
};
