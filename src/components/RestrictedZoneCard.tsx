import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONT_FAMILY } from "../theme";
import { SkyHillBg } from "./SkyHillBg";

// Escena "zona restringida": titulo ladeado en rojo sobre fondo de colinas,
// lancha de patrulla con luces azules intermitentes vigilando una linea de
// boyas (la frontera), y el buzo asomando a escondidas justo bajo la boya.
export const RestrictedZoneCard: React.FC<{ title: string }> = ({ title }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, config: { damping: 14 } });
  const titleScale = interpolate(enter, [0, 1], [0.8, 1]);
  const titleOpacity = interpolate(frame, [0, 10], [0, 1], { extrapolateRight: "clamp" });
  const blink = frame % 20 < 10;

  const buoys = Array.from({ length: 11 }, (_, i) => i);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <SkyHillBg />
      <div
        style={{
          position: "absolute",
          inset: 0,
          top: "34%",
          background: "linear-gradient(180deg, #2E5F75 0%, #1C475C 55%, #123540 100%)",
        }}
      />

      {/* linea de boyas de la frontera */}
      <svg width={1280} height={40} style={{ position: "absolute", left: 0, top: 322 }}>
        <line x1={0} y1={20} x2={1280} y2={20} stroke="#F4F4F4" strokeWidth={3} />
        {buoys.map((i) => (
          <ellipse key={i} cx={30 + i * 120} cy={20} rx={16} ry={10} fill="#E8622C" stroke="#161616" strokeWidth={2.5} />
        ))}
      </svg>

      {/* buzo escondido justo bajo la linea de boyas */}
      <div style={{ position: "absolute", left: 300, top: 330 }}>
        <svg width="70" height="90" viewBox="0 0 70 90">
          <rect x={20} y={10} width={6} height={30} fill="#D9B35A" />
          <ellipse cx={35} cy={55} rx={30} ry={22} fill="#1E5E6E" />
          <circle cx={30} cy={44} r={14} fill="#F4C7A0" stroke="#161616" strokeWidth={2.5} />
          <ellipse cx={34} cy={42} rx={9} ry={7} fill="#7FBFE0" stroke="#161616" strokeWidth={2} />
        </svg>
      </div>

      {/* lancha de patrulla */}
      <div style={{ position: "absolute", right: 60, top: 300 }}>
        <svg width="280" height="140" viewBox="0 0 280 140">
          <polygon points="10,100 260,100 230,130 60,130" fill="#1C2430" stroke="#0A0F16" strokeWidth={3} />
          {Array.from({ length: 9 }, (_, i) => (
            <rect key={i} x={30 + i * 24} y={100} width={14} height={30} fill={i % 2 === 0 ? "#2E6FD9" : "#D9B23A"} />
          ))}
          <rect x={60} y={50} width={160} height={55} fill="#263241" stroke="#0A0F16" strokeWidth={3} />
          <rect x={75} y={60} width={130} height={30} fill="#CFE3EE" />
          <rect x={120} y={20} width={8} height={32} fill="#0A0F16" />
          {/* luces azules intermitentes */}
          <circle cx={130} cy={35} r={14} fill={blink ? "#5AA7FF" : "#1C2430"} opacity={blink ? 0.95 : 0.5} />
          <circle cx={150} cy={35} r={14} fill={blink ? "#1C2430" : "#5AA7FF"} opacity={blink ? 0.5 : 0.95} />
        </svg>
      </div>

      {/* titulo ladeado */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "22%",
          transform: `translate(-50%, -50%) rotate(-8deg) scale(${titleScale})`,
          opacity: titleOpacity,
          background: "#1C2430",
          border: "5px solid #E8422C",
          borderRadius: 10,
          padding: "14px 36px",
        }}
      >
        <div
          style={{
            fontFamily: FONT_FAMILY,
            fontWeight: 900,
            fontSize: 48,
            color: "#E8422C",
            letterSpacing: 1,
            textShadow: "2px 2px 0 #0A0F16",
          }}
        >
          {title}
        </div>
      </div>
    </div>
  );
};
