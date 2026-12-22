import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

// Cada barco saca una silueta distinta (casco con proa y popa curvas,
// chimeneas inclinadas, puente, mástiles con vigía, ojos de buey) a partir
// de un hash de su nombre: un transatlántico de verdad, no bloques.
const ShipIllustration: React.FC<{ hullColor: string; seed: string; frame?: number }> = ({
  hullColor,
  seed,
  frame = 0,
}) => {
  const h = hashStr(seed);
  const gradId = `sky-${h}`;
  const funnels = 1 + (h % 3); // 1-3 chimeneas
  const masts = 1 + ((h >>> 3) % 2); // 1-2 mástiles
  const portholes = 9 + ((h >>> 5) % 6); // 9-14 ojos de buey
  const hullLen = 300 + ((h >>> 8) % 90); // 300-390
  const hullStart = (440 - hullLen) / 2;
  const hullEnd = hullStart + hullLen;
  const funnelColor = ["#8a2d2d", "#c9722a", "#2a2a2a", "#8a2d2d"][h % 4];
  const waterlineY = 178;
  const deckY = waterlineY - 34;
  const bridgeW = hullLen * 0.22;
  const bridgeX = hullStart + hullLen * 0.42;

  const hullPath =
    `M${hullStart} ${deckY} ` +
    `C${hullStart - 6} ${deckY + 8} ${hullStart - 14} ${waterlineY - 10} ${hullStart + 6} ${waterlineY} ` +
    `L${hullEnd - 10} ${waterlineY} ` +
    `C${hullEnd + 10} ${waterlineY - 6} ${hullEnd + 2} ${deckY + 10} ${hullEnd - 14} ${deckY} Z`;

  return (
    <svg viewBox="0 0 440 230" style={{ width: "100%", display: "block" }}>
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#cfe6ef" />
          <stop offset="100%" stopColor="#eaf4f6" />
        </linearGradient>
      </defs>
      <rect width="440" height="230" fill={`url(#${gradId})`} />
      <rect y={waterlineY} width="440" height={230 - waterlineY} fill="#1c6f8c" />
      {Array.from({ length: 7 }).map((_, i) => (
        <path
          key={i}
          d={`M${i * 65 - 10} ${waterlineY + 18 + (i % 2) * 10} q16 8 32 0`}
          stroke="#5aa0b8"
          strokeWidth="2"
          fill="none"
          opacity={0.6}
        />
      ))}

      {/* casco con proa y popa curvas, no un trapecio */}
      <path d={hullPath} fill={hullColor} stroke="#1c2024" strokeWidth="3.5" />
      <rect x={hullStart} y={waterlineY - 4} width={hullLen} height="8" fill="#c0392b" opacity={0.85} />

      {/* ojos de buey en fila sobre el casco */}
      {Array.from({ length: portholes }).map((_, i) => (
        <circle
          key={i}
          cx={hullStart + 30 + i * ((hullLen - 60) / (portholes - 1 || 1))}
          cy={deckY + 14}
          r="5.5"
          fill="#ffe07a"
          stroke="#1c2024"
          strokeWidth="1.5"
        />
      ))}

      {/* cubierta superior, mas corta que el casco */}
      <rect
        x={hullStart + hullLen * 0.12}
        y={deckY - 26}
        width={hullLen * 0.76}
        height="26"
        fill="#e9e3d2"
        stroke="#1c2024"
        strokeWidth="3"
      />

      {/* puente de mando */}
      <rect x={bridgeX} y={deckY - 52} width={bridgeW} height="30" fill="#d7d0bd" stroke="#1c2024" strokeWidth="3" />
      <rect x={bridgeX + bridgeW * 0.15} y={deckY - 46} width={bridgeW * 0.2} height="10" fill="#8fc3d6" />
      <rect x={bridgeX + bridgeW * 0.55} y={deckY - 46} width={bridgeW * 0.2} height="10" fill="#8fc3d6" />

      {/* chimeneas inclinadas con humo */}
      {Array.from({ length: funnels }).map((_, i) => {
        const fx = 220 - (funnels - 1) * 26 + i * 52;
        const fTop = deckY - 95;
        return (
          <g key={i}>
            <path
              d={`M${fx - 15} ${deckY - 28} L${fx - 11} ${fTop} L${fx + 19} ${fTop} L${fx + 19} ${deckY - 28} Z`}
              fill={funnelColor}
              stroke="#1c2024"
              strokeWidth="3"
            />
            <rect x={fx - 15} y={fTop} width="34" height="7" fill="#1c2024" />
            <path
              d={`M${fx + 2} ${fTop - 4} q ${8 + Math.sin(frame / 20 + i) * 6} -14 ${2 + Math.sin(frame / 14 + i) * 8} -26`}
              stroke="rgba(255,255,255,0.5)"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
            />
          </g>
        );
      })}

      {/* mastiles con vigia y banderas */}
      {Array.from({ length: masts }).map((_, i) => {
        const mx = hullStart + 36 + i * (hullLen - 72);
        return (
          <g key={i}>
            <line x1={mx} y1={deckY - 70} x2={mx} y2={deckY - 20} stroke="#1c2024" strokeWidth="3" />
            <line x1={mx - 16} y1={deckY - 55} x2={mx + 16} y2={deckY - 55} stroke="#1c2024" strokeWidth="2.5" />
            <path d={`M${mx} ${deckY - 70} l14 5 l-14 5 Z`} fill="#c0392b" />
          </g>
        );
      })}
    </svg>
  );
};

const BG_VARIANTS = ["#0e1a2b", "#1a1410", "#10151c", "#1b1012"];
const BADGES = [
  "PECIO REAL, DOCUMENTADO",
  "CONFIRMADO POR BUCEADORES",
  "LOCALIZACIÓN EXACTA CONOCIDA",
  "VISITADO POR EXPEDICIONES",
];

export const PhotoCard: React.FC<{
  caption: string;
  credit?: string;
  hullColor?: string;
  bg?: string;
  tiltSign?: 1 | -1;
  photoSrc?: string;
}> = ({ caption, credit, hullColor = "#8a929c", tiltSign = -1, photoSrc }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = hashStr(caption);
  const frameStyle = h % 3; // 0 polaroid, 1 archivo sellado, 2 recorte sin cinta
  const bg = BG_VARIANTS[h % BG_VARIANTS.length];
  const badge = BADGES[(h >>> 4) % BADGES.length];
  const badgeLeft = (h >>> 6) % 2 === 0;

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
  const labelStart = 150; // a mitad de escena, no a los 2s (22-dic)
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

  // La competencia enseña el barco navegando a pantalla completa, con su
  // propio cielo y mar ya dibujados en la ilustración: nunca metido en una
  // foto con cinta ni con sello "ARCHIVO" (eso lo reserva para fotos reales
  // de gente). Camara con deriva lenta + zoom, nunca estática.
  if (photoSrc) {
    const panX = interpolate(frame % 300, [0, 150, 300], [-40, 40, -40]);
    const kenBurns = 1.08 + 0.09 * Math.sin(frame / 90);
    return (
      <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#0c1620" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `translateX(${panX}px) scale(${kenBurns})`,
            opacity,
          }}
        >
          <Img src={staticFile(photoSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
        {frame >= labelStart && (
          <div
            style={{
              position: "absolute",
              right: badgeLeft ? "auto" : 60,
              left: badgeLeft ? 60 : "auto",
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
              {badge}
            </div>
          </div>
        )}
      </div>
    );
  }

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
            {frameStyle === 0 && (
              <>
                {tape({ left: -14, top: -10, transform: "rotate(-18deg)" })}
                {tape({ right: -14, top: -10, transform: "rotate(18deg)" })}
              </>
            )}
            {frameStyle === 1 && (
              <div
                style={{
                  position: "absolute",
                  right: -10,
                  top: -10,
                  background: "#8a2d2d",
                  color: "#f4efe4",
                  fontFamily: FONT_FAMILY,
                  fontWeight: 800,
                  fontSize: 13,
                  padding: "6px 12px",
                  transform: "rotate(10deg)",
                  border: "2px solid #f4efe4",
                  letterSpacing: 1,
                }}
              >
                ARCHIVO
              </div>
            )}
            {frameStyle === 2 && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: -16,
                  transform: "translateX(-50%)",
                  width: 18,
                  height: 18,
                  borderRadius: "50%",
                  background: "#c0392b",
                  boxShadow: "0 3px 5px rgba(0,0,0,0.4)",
                }}
              />
            )}
            <ShipIllustration hullColor={hullColor} seed={caption} frame={frame} />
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
            right: badgeLeft ? "auto" : 60,
            left: badgeLeft ? 60 : "auto",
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
            {badge}
          </div>
        </div>
      )}
    </div>
  );
};
