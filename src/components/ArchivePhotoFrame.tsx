import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

// Foto real pegada con cinta directamente sobre el fondo de la escena,
// exactamente como lo hace la competencia (ver "HMS HOOD" / "HMS ROYAL
// OAK"): nada de marco de tele ni sello "FOTO REAL". Solo cinta en dos
// esquinas, la foto, el nombre en blanco debajo y el crédito diminuto.
export const ArchivePhotoFrame: React.FC<{
  src: string;
  credit: string;
  caption: string;
  bg?: string;
}> = ({ src, credit, caption, bg = "#13324a" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const h = hashStr(caption);
  const tiltSign = h % 2 === 0 ? 1 : -1;

  const enter = spring({ frame, fps, config: { damping: 15, mass: 0.7 } });
  const scale = interpolate(enter, [0, 1], [0.9, 1]);
  const rotate = interpolate(enter, [0, 1], [-4 * tiltSign, -1.5 * tiltSign]);
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });

  // Deriva lenta de cámara, nunca plano fijo.
  const drift = interpolate(frame % 260, [0, 130, 260], [-12, 12, -12]);
  const breathe = 1 + 0.012 * Math.sin(frame / 20);

  const tape = (style: React.CSSProperties) => (
    <div
      style={{
        position: "absolute",
        width: 64,
        height: 24,
        background: "rgba(232, 210, 120, 0.85)",
        boxShadow: "0 2px 4px rgba(0,0,0,0.35)",
        ...style,
      }}
    />
  );

  return (
    <div style={{ position: "absolute", inset: 0, background: bg, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "46%",
          transform: `translate(calc(-50% + ${drift}px), -50%) scale(${scale * breathe}) rotate(${rotate}deg)`,
          opacity,
        }}
      >
        <div style={{ position: "relative", width: 560 }}>
          {tape({ left: -12, top: -12, transform: "rotate(-16deg)" })}
          {tape({ right: -12, top: -12, transform: "rotate(16deg)" })}
          <div
            style={{
              width: 560,
              height: 340,
              background: "#000",
              borderRadius: 4,
              overflow: "hidden",
              boxShadow: "0 24px 46px rgba(0,0,0,0.5)",
            }}
          >
            <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </div>
        <div style={{ textAlign: "center", marginTop: 20, fontFamily: FONT_FAMILY }}>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 24, letterSpacing: 0.5 }}>{caption}</div>
          <div style={{ color: "#8fa3b5", fontWeight: 600, fontSize: 13, marginTop: 6 }}>{credit}</div>
        </div>
      </div>
    </div>
  );
};
