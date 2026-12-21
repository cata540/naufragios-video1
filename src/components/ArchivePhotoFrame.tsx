import React from "react";
import { Img, interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

// Foto real de archivo metida dentro de una tele vintage dibujada, con
// insignia "FOTO REAL" y credito, igual que el recurso del canal de
// referencia para intercalar fotografias reales entre las escenas
// ilustradas.
export const ArchivePhotoFrame: React.FC<{
  src: string;
  credit: string;
  caption: string;
}> = ({ src, credit, caption }) => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 16], [0.9, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#1C2733",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          transform: `scale(${scale})`,
          background: "#8A5A2E",
          borderRadius: 28,
          padding: 28,
          boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div style={{ position: "relative" }}>
          <div
            style={{
              width: 560,
              height: 340,
              background: "#000",
              borderRadius: 10,
              overflow: "hidden",
              border: "6px solid #5C3A1C",
            }}
          >
            <Img src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <div
            style={{
              position: "absolute",
              left: 14,
              top: 14,
              background: "#0B0F14",
              color: "#fff",
              fontFamily: FONT_FAMILY,
              fontWeight: 800,
              fontSize: 14,
              padding: "6px 14px",
              borderRadius: 999,
              letterSpacing: 1,
            }}
          >
            FOTO REAL
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20, alignItems: "center" }}>
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#E8D9A8" }} />
          <div style={{ width: 60, height: 60, borderRadius: "50%", background: "#E8D9A8" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} style={{ width: 40, height: 4, background: "#5C3A1C", borderRadius: 2 }} />
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          bottom: 50,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT_FAMILY,
        }}
      >
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 24 }}>{caption}</div>
        <div style={{ color: "#8B95A3", fontWeight: 600, fontSize: 14, marginTop: 4 }}>{credit}</div>
      </div>
    </div>
  );
};
