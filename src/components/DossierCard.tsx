import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";

// Ficha/expediente: hoja de papel con el nombre del naufragio y lineas
// tachadas simulando texto censurado, apoyada en una mesa oscura.
//
// 22-dic: se quedaba totalmente congelada tras la entrada (Katy: "las
// pantallas no se mueven"). Ahora la cámara reposiciona 3 veces y, a
// mitad de escena, cae un sello rojo nuevo que no estaba al principio.
export const DossierCard: React.FC<{
  title: string;
  lineLengths?: number[];
  stamp?: string;
}> = ({ title, lineLengths = [92, 78, 85, 60, 70, 55], stamp = "CLASIFICADO" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14, mass: 0.6 } });
  const rise = interpolate(enter, [0, 1], [40, 0]);
  const opacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const sway = Math.sin(frame / 34) * 1.4;

  const camX = interpolate(frame, [0, 100, 200, 300], [-14, 12, -8, 6], { extrapolateRight: "clamp" });
  const camScale = interpolate(frame, [0, 100, 200, 300], [1.08, 1.0, 1.14, 1.05], { extrapolateRight: "clamp" });

  const stampEnter = spring({ frame: Math.max(0, frame - 100), fps, config: { damping: 9, mass: 0.9 } });
  const stampScale = interpolate(stampEnter, [0, 1], [2.4, 1]);
  const stampOpacity = interpolate(frame, [100, 112], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "linear-gradient(180deg, #1c2733 0%, #1c2733 58%, #3a2a20 58%, #3a2a20 100%)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: -30,
          transform: `translateX(${camX}px) scale(${camScale})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: `translate(-50%, calc(-50% + ${rise}px)) rotate(${sway}deg)`,
            opacity,
            width: 260,
            height: 340,
            background: "#f0e6d2",
            borderRadius: 4,
            boxShadow: "0 30px 50px rgba(0,0,0,0.45)",
            padding: "34px 24px",
          }}
        >
          <div
            style={{
              fontFamily: FONT_FAMILY,
              fontWeight: 700,
              fontSize: 21,
              color: "#20262c",
              textAlign: "center",
              letterSpacing: 1,
              marginBottom: 28,
            }}
          >
            {title}
          </div>
          {lineLengths.map((w, i) => (
            <div
              key={i}
              style={{
                height: 4,
                width: `${w}%`,
                margin: i === 3 ? "26px auto 18px" : "0 auto 18px",
                background: "#8a7f6a",
                borderRadius: 2,
                opacity: interpolate(frame, [6 + i * 2, 14 + i * 2], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                }),
              }}
            />
          ))}

          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "58%",
              transform: `translate(-50%, -50%) rotate(-18deg) scale(${stampScale})`,
              opacity: stampOpacity,
              border: "5px solid #B3372F",
              color: "#B3372F",
              fontFamily: FONT_FAMILY,
              fontWeight: 800,
              fontSize: 26,
              letterSpacing: 2,
              padding: "8px 18px",
              borderRadius: 6,
              whiteSpace: "nowrap",
            }}
          >
            {stamp}
          </div>
        </div>
      </div>
    </div>
  );
};
