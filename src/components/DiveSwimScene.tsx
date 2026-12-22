import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { WreckHull } from "./WreckHull";
import { Diver } from "./Diver";

// El buzo (foto animada de Flow, con skew+impulso+burbujas de Diver.tsx)
// nadando sobre el casco del pecio — existía como componente pero no
// estaba conectado a ningún sitio del vídeo final, así que nunca salía.
// Ahora es un beat más de cada naufragio.
export const DiveSwimScene: React.FC<{ label: string; hullColor?: string }> = ({
  label,
  hullColor = "#8a929c",
}) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 150], [1, 1.08], { extrapolateRight: "clamp" });
  const panX = interpolate(frame, [0, 150], [0, -20], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: "#3A4759", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${zoom}) translateX(${panX}px)`, transformOrigin: "center" }}>
        <AbsoluteFill
          style={{
            top: "40%",
            background: "linear-gradient(180deg, #4A8C92 0%, #2E7D8C 10%, #1E5E6E 55%, #154652 100%)",
          }}
        />
        <WreckHull x={60} y={340} width={1160} label={label} />
        <Diver x={430} y={185} scale={0.38} angle={-6} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
