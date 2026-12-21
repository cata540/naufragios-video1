import React from "react";

// Personaje plano tipo "cartoon" (cabeza redonda, gorro/pelo, cuerpo simple),
// igual de construcción que los de la competencia: nada de emoji como icono.
export const Character: React.FC<{
  x: number;
  y: number;
  scale?: number;
  coatColor?: string;
  hatColor?: string;
  skinColor?: string;
  pointing?: boolean;
  bob?: number;
}> = ({ x, y, scale = 1, coatColor = "#c0392b", hatColor = "#2a7d7d", skinColor = "#caa379", pointing = false, bob = 0 }) => {
  return (
    <svg
      width={90 * scale}
      height={170 * scale}
      viewBox="0 0 90 170"
      style={{ position: "absolute", left: x, top: y + bob }}
    >
      {/* piernas */}
      <rect x="28" y="120" width="14" height="40" fill="#263142" />
      <rect x="48" y="120" width="14" height="40" fill="#263142" />
      <rect x="24" y="155" width="20" height="10" rx="3" fill="#1a1f29" />
      <rect x="46" y="155" width="20" height="10" rx="3" fill="#1a1f29" />
      {/* abrigo */}
      <path d="M20 70 Q45 50 70 70 L74 130 L16 130 Z" fill={coatColor} stroke="#1a1f29" strokeWidth="3" />
      {/* bufanda */}
      <rect x="32" y="66" width="26" height="12" fill="#eef1f4" />
      {/* brazo (apunta si pointing) */}
      {pointing ? (
        <path d="M68 78 L94 55" stroke={coatColor} strokeWidth="14" strokeLinecap="round" />
      ) : (
        <path d="M68 78 L80 118" stroke={coatColor} strokeWidth="14" strokeLinecap="round" />
      )}
      <path d="M22 78 L10 118" stroke={coatColor} strokeWidth="14" strokeLinecap="round" />
      {/* cabeza */}
      <circle cx="45" cy="45" r="26" fill={skinColor} stroke="#1a1f29" strokeWidth="3" />
      {/* gorro */}
      <path d="M19 38 Q45 8 71 38 L71 30 Q45 2 19 30 Z" fill={hatColor} stroke="#1a1f29" strokeWidth="3" />
      <circle cx="45" cy="8" r="6" fill={hatColor} stroke="#1a1f29" strokeWidth="2" />
      {/* barba/rasgos simples */}
      <circle cx="36" cy="46" r="2.5" fill="#1a1f29" />
      <circle cx="54" cy="46" r="2.5" fill="#1a1f29" />
    </svg>
  );
};
