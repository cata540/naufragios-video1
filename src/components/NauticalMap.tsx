import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

// Mapa de transicion: estilo vectorial plano (como el del canal de
// referencia), no pergamino antiguo. Fondo azul claro, cuadricula fina,
// nombre del oceano gigante y desvaido de fondo, marcas en X dispersas
// sobre la zona del naufragio, y una franja de costa con etiqueta de lugar.
export const NauticalMap: React.FC<{
  oceanLabel?: string;
  placeLabel?: string;
  xMarks?: [number, number][];
}> = ({ oceanLabel = "OCÉANO", placeLabel, xMarks }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const marks: [number, number][] =
    xMarks ??
    [
      [760, 90], [860, 140], [930, 70], [1010, 160], [1120, 110],
      [820, 260], [980, 300], [700, 340], [1150, 240], [860, 400],
      [950, 430], [1070, 380],
    ];

  const markScale = (i: number) =>
    interpolate(frame, [20 + i * 4, 32 + i * 4], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#BFE3EE",
        overflow: "hidden",
        opacity,
      }}
    >
      {/* cuadricula fina */}
      {Array.from({ length: 14 }).map((_, i) => (
        <div
          key={`v${i}`}
          style={{
            position: "absolute",
            left: i * 95,
            top: 0,
            bottom: 0,
            width: 1,
            background: "#A8CFDC",
          }}
        />
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={`h${i}`}
          style={{
            position: "absolute",
            top: i * 95,
            left: 0,
            right: 0,
            height: 1,
            background: "#A8CFDC",
          }}
        />
      ))}

      {/* nombre del oceano, gigante y desvaido de fondo */}
      <div
        style={{
          position: "absolute",
          right: 60,
          top: 30,
          fontFamily: FONT_FAMILY,
          fontWeight: 800,
          fontSize: 56,
          letterSpacing: 4,
          color: "rgba(255,255,255,0.55)",
        }}
      >
        {oceanLabel}
      </div>

      {/* franja de costa a la izquierda */}
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <polygon
          points="0,0 260,0 220,180 180,360 240,560 180,720 0,720"
          fill="#E8D9A8"
          stroke="#C9B979"
          strokeWidth={3}
        />
        <path
          d="M260,0 L220,180 L180,360 L240,560 L180,720"
          fill="none"
          stroke="#9AA9AE"
          strokeWidth={2}
          strokeDasharray="8 8"
        />
      </svg>

      {placeLabel && (
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 160,
            background: "#1A1E23",
            color: "#fff",
            fontFamily: FONT_FAMILY,
            fontWeight: 800,
            fontSize: 24,
            padding: "10px 20px",
            borderRadius: 10,
          }}
        >
          {placeLabel}
        </div>
      )}

      {/* marcas X del cementerio de naufragios */}
      {marks.map(([x, y], i) => (
        <svg
          key={i}
          width={34}
          height={34}
          style={{
            position: "absolute",
            left: x,
            top: y,
            transform: `scale(${markScale(i)})`,
          }}
        >
          <line x1={4} y1={4} x2={30} y2={30} stroke="#D14545" strokeWidth={6} strokeLinecap="round" />
          <line x1={30} y1={4} x2={4} y2={30} stroke="#D14545" strokeWidth={6} strokeLinecap="round" />
        </svg>
      ))}
    </div>
  );
};
