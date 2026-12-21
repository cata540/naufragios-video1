import React from "react";
import { Img, staticFile, useCurrentFrame, interpolate } from "remotion";

// La foto ENTERA del buzo se anima como una sola pieza (nunca recortes de
// piernas o brazos sueltos): nado por ondulacion con skew + rotacion +
// impulso hacia delante, igual que se anima un recorte plano de pez o
// serpiente sin esqueleto, para que nunca se vea descosido ni robotico.
export const Diver: React.FC<{
  x: number;
  y: number;
  scale?: number;
  angle?: number;
  driftSpeed?: number; // px por frame, avance lento por la escena
  pose?: "swim" | "diveDown"; // diveDown: cabeza por delante entrando en picado
}> = ({ x, y, scale = 1, angle = -8, driftSpeed = -0.6, pose = "swim" }) => {
  const frame = useCurrentFrame();

  const cyclePhase = (frame / 14) * Math.PI; // un ciclo de nado completo
  const isDiving = pose === "diveDown";

  // Ondulacion de todo el cuerpo (solo al nadar horizontal): skew simula la
  // curva que recorre el cuerpo al nadar. En el picado el cuerpo va recto
  // como una flecha, sin ondular, solo una vibracion minima de entrada.
  const skew = isDiving ? 0 : Math.sin(cyclePhase) * 22;
  const squash = isDiving ? 1 : 1 + Math.sin(cyclePhase) * 0.05;
  const stretch = isDiving ? 1 : 1 - Math.sin(cyclePhase) * 0.04;

  const bodyTilt = isDiving ? Math.sin(cyclePhase) * 1.2 : Math.sin(cyclePhase + Math.PI / 2) * 9;

  const angleRad = (angle * Math.PI) / 180;
  const thrust = isDiving ? 0 : Math.sin(cyclePhase) * 9; // impulso por cada ciclo de nado, bien visible
  const thrustX = Math.cos(angleRad) * thrust;
  const thrustY = Math.sin(angleRad) * thrust * -1;
  const bodyFloat = thrustY + Math.sin(frame / 34) * (isDiving ? 1.5 : 4);

  const advanceX = frame * driftSpeed + thrustX;

  const bubbles = [0, 1, 2].map((i) => {
    const t = (frame + i * 14) % 42;
    const riseY = interpolate(t, [0, 42], [0, -70]);
    const opacity = interpolate(t, [0, 6, 36, 42], [0, 1, 1, 0]);
    const bx = Math.sin((frame + i * 20) / 10) * 4;
    return { riseY, opacity, bx, key: i };
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x + advanceX,
        top: y + bodyFloat,
        transform: `scale(${scale}) rotate(${angle + bodyTilt}deg)`,
        transformOrigin: "center",
      }}
    >
      {bubbles.map((b) => (
        <div
          key={b.key}
          style={{
            position: "absolute",
            left: 90 * (300 / 700) + b.bx,
            top: 60 * (300 / 700) + b.riseY,
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "rgba(220,240,255,0.85)",
            opacity: b.opacity,
          }}
        />
      ))}

      <Img
        src={staticFile(
          pose === "diveDown" ? "diver_flow_alpha.png" : "diver_flow_hflip_alpha.png"
        )}
        style={{
          width: 300,
          display: "block",
          transform: `skewY(${skew}deg) scale(${stretch}, ${squash})`,
          transformOrigin: "center",
        }}
      />
    </div>
  );
};
