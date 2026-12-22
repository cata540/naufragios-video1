import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { LEVELS, FONT_FAMILY } from "../theme";

// Transición de apertura de nivel: la rueda de candados gira, el candado
// del nivel actual destaca, y el panel se desvanece revelando el primer
// pecio del nivel — la "rueda de bóveda" que marca cada subida de nivel
// en el vídeo de referencia, que tu proyecto no tenía (solo el badge fijo
// de esquina). Se superpone al arranque de cada nivel sin tocar el audio
// ni el tiempo de los pecios.
export const LevelVaultTransition: React.FC<{ level: number }> = ({ level }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lv = LEVELS[level - 1];

  const spin = interpolate(frame, [0, 50], [0, 340], { extrapolateRight: "clamp" });
  const enter = spring({ frame, fps, config: { damping: 14 } });
  const ringScale = interpolate(enter, [0, 1], [0.6, 1]);
  const panelOpacity = interpolate(frame, [55, 78], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleOpacity = interpolate(frame, [18, 32, 55, 70], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#0A0F14",
        opacity: panelOpacity,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ position: "relative", width: 360, height: 360, transform: `scale(${ringScale})` }}>
        <svg width={360} height={360} viewBox="0 0 360 360" style={{ transform: `rotate(${spin}deg)` }}>
          <circle cx={180} cy={180} r={150} fill="none" stroke="#232B38" strokeWidth={14} />
          {LEVELS.map((item, i) => {
            const a = (i / LEVELS.length) * Math.PI * 2;
            const x = 180 + 150 * Math.cos(a);
            const y = 180 + 150 * Math.sin(a);
            const col = item.n <= level ? item.color : "#2A3240";
            return <circle key={item.n} cx={x} cy={y} r={16} fill={col} stroke="#0B0F14" strokeWidth={3} />;
          })}
        </svg>
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={70} height={70} viewBox="0 0 24 24">
            <path d="M8 9.5V7a4 4 0 0 1 8 0v2.5" stroke={lv.color} strokeWidth={2.2} fill="none" />
            <rect x={5} y={9.5} width={14} height={10.5} rx={2.5} fill={lv.color} />
          </svg>
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 90,
          left: 0,
          right: 0,
          textAlign: "center",
          opacity: titleOpacity,
          fontFamily: FONT_FAMILY,
        }}
      >
        <div style={{ fontWeight: 900, fontSize: 40, color: "#fff", letterSpacing: 1 }}>NIVEL {level} / 6</div>
        <div style={{ fontWeight: 700, fontSize: 20, color: lv.color, letterSpacing: 3, marginTop: 6 }}>
          {lv.tag}
        </div>
      </div>
    </div>
  );
};
