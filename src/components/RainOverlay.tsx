import React from "react";
import { useCurrentFrame } from "remotion";

// Lluvia de rayas diagonales cayendo, igual que la escena de tormenta de
// la referencia (SS Central America / HMS Ertugrul).
export const RainOverlay: React.FC<{ opacity?: number }> = ({ opacity = 0.5 }) => {
  const frame = useCurrentFrame();
  const drops = React.useMemo(
    () =>
      Array.from({ length: 70 }).map((_, i) => ({
        x: (i * 53) % 1280,
        len: 20 + (i % 4) * 8,
        speed: 14 + (i % 5) * 3,
        phase: (i * 37) % 400,
      })),
    []
  );
  return (
    <svg
      width="1280"
      height="720"
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      {drops.map((d, i) => {
        const y = ((frame * d.speed + d.phase) % 760) - 40;
        return (
          <line
            key={i}
            x1={d.x}
            y1={y}
            x2={d.x - 14}
            y2={y + d.len}
            stroke="#cfe6f0"
            strokeWidth={2}
            opacity={opacity}
          />
        );
      })}
    </svg>
  );
};
