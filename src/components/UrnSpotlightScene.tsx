import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { FONT_FAMILY } from "../theme";

// Escena solemne de interior (taquilla o anillo de torreta) con un foco
// de luz radial sobre un objeto pequeño, como la escena de la urna del
// canal de referencia. Reutilizable para cualquier detalle humano que
// merezca un momento de pausa dentro de un naufragio.
//
// 22-dic: esta escena se repetía calcada (sin mover cámara, sin nada
// nuevo a mitad) y Katy la marcó como "pantalla fija" — regla 3 del
// CLAUDE.md. Ahora reposiciona el encuadre 3 veces a lo largo de su
// duración y mete una etiqueta nueva pasada la mitad.
export const UrnSpotlightScene: React.FC<{
  caption?: string;
  variant?: "locker" | "ring";
  tag?: string;
}> = ({ caption, variant = "locker", tag }) => {
  const frame = useCurrentFrame();
  const glow = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // 3 posiciones de cámara a lo largo de la escena (push-in, deriva
  // lateral, leve retroceso) en vez de un encuadre único sostenido.
  const camX = interpolate(frame, [0, 90, 180, 280], [10, -16, 8, -6], {
    extrapolateRight: "clamp",
  });
  const camScale = interpolate(frame, [0, 90, 180, 280], [1.1, 1.22, 1.14, 1.2], {
    extrapolateRight: "clamp",
  });

  // Contenido nuevo a mitad de escena: una etiqueta de contexto que no
  // estaba desde el fotograma 0.
  const tagIn = interpolate(frame, [95, 115], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ position: "absolute", inset: 0, background: "#11161D", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: -40, transform: `translateX(${camX}px) scale(${camScale})` }}>
        {variant === "ring" && (
          <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
            <ellipse cx={640} cy={-60} rx={520} ry={220} fill="none" stroke="#1C2733" strokeWidth={40} />
            {Array.from({ length: 24 }).map((_, i) => {
              const a = (i / 24) * Math.PI;
              const x = 640 + 520 * Math.cos(a);
              const y = -60 + 220 * Math.sin(a);
              return <circle key={i} cx={x} cy={y} r={4} fill="#3A4656" />;
            })}
          </svg>
        )}

        {variant === "locker" && (
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: 90,
              transform: "translateX(-50%)",
              width: 260,
              height: 420,
              background: "#1C2733",
              border: "6px solid #2E3B4A",
              borderRadius: 8,
            }}
          />
        )}

        <div
          style={{
            position: "absolute",
            left: "50%",
            top: 280,
            transform: "translate(-50%, -50%)",
            width: 320,
            height: 320,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(255,214,140,0.35) 0%, rgba(255,214,140,0.08) 55%, transparent 75%)",
            opacity: glow,
          }}
        />

        <svg
          width={70}
          height={90}
          viewBox="0 0 70 90"
          style={{
            position: "absolute",
            left: "50%",
            top: 280,
            transform: "translate(-50%, -50%)",
            opacity: glow,
          }}
        >
          <ellipse cx={35} cy={18} rx={10} ry={6} fill="#D6A24A" />
          <path d="M18 24 Q35 10 52 24 L48 78 Q35 86 22 78 Z" fill="#C8923C" stroke="#8A5A2E" strokeWidth={2} />
          <rect x={28} y={38} width={14} height={4} fill="#8A5A2E" />
        </svg>
      </div>

      {tag && (
        <div
          style={{
            position: "absolute",
            top: 36,
            right: 50,
            background: "rgba(10,14,20,0.8)",
            border: "1px solid #2E3B4A",
            borderRadius: 8,
            padding: "6px 14px",
            fontFamily: FONT_FAMILY,
            fontWeight: 700,
            fontSize: 15,
            color: "#9FB0BE",
            opacity: tagIn,
            transform: `translateY(${interpolate(tagIn, [0, 1], [-10, 0])}px)`,
          }}
        >
          {tag}
        </div>
      )}

      {caption && (
        <div
          style={{
            position: "absolute",
            bottom: 70,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: FONT_FAMILY,
            fontWeight: 700,
            fontSize: 22,
            color: "#E8E2D4",
            opacity: interpolate(frame, [20, 35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          {caption}
        </div>
      )}
    </div>
  );
};
