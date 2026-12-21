import React from "react";
import { useCurrentFrame } from "remotion";

// Casco de pecio calcado: chapa gris con lineas de panel, ojos de buey
// crema/naranja, churretes de oxido, algas (lineas verdes) ondeando con la corriente,
// y helice doble montada en popa.
export const WreckHull: React.FC<{
  x: number;
  y: number;
  width?: number;
  label?: string;
}> = ({ x, y, width = 640, label }) => {
  const frame = useCurrentFrame();
  const sway = Math.sin(frame / 20) * 3;

  const kelp = Array.from({ length: 11 }, (_, i) => i);

  return (
    <div style={{ position: "absolute", left: x, top: y, width }}>
      <svg viewBox="0 0 640 260" width={width}>
        {/* casco principal */}
        <path
          d="M40 60 Q10 70 10 110 L10 190 L620 190 L620 70 Q560 55 500 55 L90 55 Q60 55 40 60 Z"
          fill="#5A6672"
          stroke="#161616"
          strokeWidth={4}
        />
        {/* lineas de panel vertical */}
        {[110, 190, 270, 350, 430, 510].map((px) => (
          <line
            key={px}
            x1={px}
            y1={58}
            x2={px}
            y2={188}
            stroke="#161616"
            strokeWidth={2}
            opacity={0.55}
          />
        ))}
        {/* churretes de oxido */}
        {[150, 310, 470].map((px) => (
          <rect key={px} x={px} y={95} width={6} height={60} fill="#C98A52" opacity={0.6} />
        ))}
        {/* ojos de buey */}
        {[130, 250, 370, 490].map((px, i) => (
          <ellipse
            key={px}
            cx={px}
            cy={100}
            rx={13}
            ry={9}
            fill={i % 2 === 0 ? "#EDE6D2" : "#E8622C"}
            stroke="#161616"
            strokeWidth={2.5}
          />
        ))}
        {/* barandilla/riel superior */}
        <rect x={60} y={58} width={420} height={6} rx={3} fill="#9AA3AC" opacity={0.8} />

        {/* remaches a lo largo del borde inferior del casco */}
        {Array.from({ length: 30 }, (_, i) => (
          <circle key={i} cx={20 + i * 20} cy={185} r={2.3} fill="#161616" opacity={0.6} />
        ))}

        {/* eje/soporte de la helice saliendo en diagonal del casco */}
        <polygon points="18,56 70,56 95,86 70,96 18,90" fill="#6B7684" stroke="#161616" strokeWidth={3} />
        <line x1={95} y1={86} x2={150} y2={86} stroke="#9AA3AC" strokeWidth={4} />

        {/* helice doble en popa, con buje negro central */}
        <g transform="translate(130,86)">
          <ellipse cx={0} cy={0} rx={26} ry={9} fill="#D19A5B" stroke="#161616" strokeWidth={2.5} />
          <ellipse cx={-20} cy={0} rx={20} ry={7} fill="#D19A5B" stroke="#161616" strokeWidth={2.5} />
          <circle cx={0} cy={0} r={7} fill="#161616" />
        </g>

        {/* algas ondeando sobre el borde del casco */}
        {kelp.map((i) => {
          const px = 70 + i * 48;
          const h = 30 + (i % 3) * 14;
          const bend = sway * (i % 2 === 0 ? 1 : -1);
          return (
            <path
              key={i}
              d={`M${px} 58 Q${px + bend} ${58 - h / 2} ${px} ${58 - h}`}
              stroke="#6FAE4F"
              strokeWidth={5}
              strokeLinecap="round"
              fill="none"
            />
          );
        })}

        {/* patas/soportes bajo el casco apoyadas en el fondo */}
        {[90, 260, 430, 560].map((px, i) => (
          <rect key={px} x={px} y={190} width={14} height={60 + (i % 2) * 20} fill="#4A5560" stroke="#161616" strokeWidth={3} />
        ))}

        {/* etiqueta de texto sobre el casco, como en el video real */}
        {label && (
          <g transform="translate(320,140)">
            <rect x={-150} y={-20} width={300} height={40} rx={20} fill="#1A1E23" stroke="#161616" strokeWidth={2} />
            <text
              x={0}
              y={7}
              textAnchor="middle"
              fontFamily="sans-serif"
              fontWeight={800}
              fontSize={22}
              fill="#FFFFFF"
              letterSpacing={1}
            >
              {label}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};
