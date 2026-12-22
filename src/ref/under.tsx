import React from "react";
import { useCurrentFrame } from "remotion";
import { C, rnd } from "./base";

// Fondo submarino de la competencia: degradado turquesa, rayos de luz que
// se mecen, motas subiendo, arena con algas ondeando y peces nadando.
export const Underwater: React.FC<{
  seabedY?: number;
  deep?: number; // 0..1 oscurece
  seed?: number;
  fish?: boolean;
  children?: React.ReactNode;
  front?: React.ReactNode;
  noSeabed?: boolean;
  tint?: number;
}> = ({ seabedY = 560, deep = 0, seed = 1, fish = true, children, front, noSeabed, tint }) => {
  const frame = useCurrentFrame();
  const PAL = [
    [C.underTop, C.underBot],
    ["#2b8a8a", "#10474a"],
    ["#3a74a8", "#13365a"],
    ["#4f8f7a", "#1a4438"],
    ["#2a6f8f", "#0c2c40"],
  ];
  const pal = PAL[(tint ?? seed) % PAL.length];
  const top = deep > 0.5 ? "#173f52" : pal[0];
  const bot = deep > 0.5 ? "#081d27" : pal[1];
  return (
    <div style={{ position: "absolute", inset: -80, overflow: "hidden", background: `linear-gradient(${top}, ${bot})` }}>
      {/* rayos de luz */}
      <svg width={1440} height={880} style={{ position: "absolute", left: 0, top: 0, opacity: 1 - deep * 0.8 }}>
        {[0, 1, 2, 3, 4].map((i) => {
          const sway = Math.sin(frame / 40 + i * 1.7) * 40;
          const x = 160 + i * 270 + (rnd(seed, i) - 0.5) * 80;
          return (
            <path
              key={i}
              d={`M${x} 0 L${x + 70} 0 L${x + 220 + sway} 880 L${x + 60 + sway} 880 Z`}
              fill="#e9f7fb"
              opacity={0.06 + 0.03 * Math.sin(frame / 25 + i)}
            />
          );
        })}
      </svg>
      {/* motas */}
      {Array.from({ length: 40 }).map((_, i) => {
        const y = (((rnd(seed, i) * 900 - frame * (0.4 + rnd(seed, i + 7) * 0.6)) % 900) + 900) % 900;
        const x = rnd(seed, i + 40) * 1440 + Math.sin(frame / 30 + i) * 8;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 4, height: 4, borderRadius: 3, background: "#cfeaf2", opacity: 0.35 }} />;
      })}
      {fish && <FishSchool seed={seed} y={180 + (seed % 3) * 60} />}
      <div style={{ position: "absolute", inset: 80 }}>{children}</div>
      {!noSeabed && <Seabed y={seabedY + 80} seed={seed} />}
      {front && <div style={{ position: "absolute", inset: 80 }}>{front}</div>}
      {deep > 0 && <div style={{ position: "absolute", inset: 0, background: "#03121a", opacity: deep * 0.45 }} />}
    </div>
  );
};

export const Seabed: React.FC<{ y: number; seed?: number }> = ({ y, seed = 1 }) => {
  const frame = useCurrentFrame();
  const pts = Array.from({ length: 13 }).map((_, i) => `${i * 120},${y + (rnd(seed, i + 3) - 0.5) * 26}`);
  return (
    <svg width={1440} height={900} style={{ position: "absolute", left: 0, top: 0 }}>
      <polygon points={`0,900 ${pts.join(" ")} 1440,${y} 1440,900`} fill={C.sand} stroke="#1b1d22" strokeWidth={3} />
      {Array.from({ length: 26 }).map((_, i) => (
        <ellipse key={i} cx={rnd(seed, i + 20) * 1440} cy={y + 40 + rnd(seed, i + 60) * 160} rx={14 + rnd(seed, i) * 18} ry={4} fill={C.sandDark} opacity={0.6} />
      ))}
      {Array.from({ length: 6 }).map((_, i) => (
        <ellipse key={`r${i}`} cx={rnd(seed, i + 90) * 1440} cy={y + 10} rx={22 + rnd(seed, i) * 20} ry={14} fill="#7d7468" stroke="#1b1d22" strokeWidth={2.5} />
      ))}
      {Array.from({ length: 14 }).map((_, i) => {
        const x = rnd(seed, i + 130) * 1440;
        const h = 50 + rnd(seed, i + 5) * 70;
        const b = Math.sin(frame / 22 + i) * 14;
        return (
          <path
            key={`w${i}`}
            d={`M${x} ${y + 8} Q${x + b} ${y - h / 2} ${x + b * 1.4} ${y - h}`}
            stroke={C.weed}
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
          />
        );
      })}
    </svg>
  );
};

export const FishSchool: React.FC<{ seed?: number; y: number; count?: number; color?: string }> = ({ seed = 1, y, count = 9, color = "#f0b23e" }) => {
  const frame = useCurrentFrame();
  const dir = seed % 2 === 0 ? 1 : -1;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const base = ((frame * 2.2 * dir + i * 70 + rnd(seed, i) * 140) % 1700 + 1700) % 1700 - 130;
        const fy = y + Math.sin(i * 1.3) * 40 + Math.sin(frame / 12 + i) * 5;
        const wig = Math.sin(frame / 3 + i) * 3;
        return (
          <svg key={i} width={34} height={18} viewBox="0 0 34 18" style={{ position: "absolute", left: base, top: fy, transform: dir < 0 ? "scaleX(-1)" : undefined }}>
            <path d={`M2 9 Q12 0 24 9 Q12 18 2 9 Z`} fill={color} stroke="#1b1d22" strokeWidth={1.5} />
            <path d={`M24 9 L33 ${3 + wig} L33 ${15 + wig} Z`} fill={color} stroke="#1b1d22" strokeWidth={1.5} />
          </svg>
        );
      })}
    </>
  );
};

export const Bubbles: React.FC<{ x: number; y: number; seed?: number; n?: number }> = ({ x, y, seed = 1, n = 8 }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }).map((_, i) => {
        const t = ((frame + i * 11 + seed * 7) % 70) / 70;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(t * 8 + i) * 10,
              top: y - t * 220,
              width: 8 + (i % 3) * 4,
              height: 8 + (i % 3) * 4,
              borderRadius: 20,
              border: "2px solid rgba(230,246,250,0.8)",
              opacity: 1 - t,
            }}
          />
        );
      })}
    </>
  );
};

export type WreckKind = "liner" | "warship" | "cargo" | "sub" | "ferry";

// Pecio oxidado tumbado en el fondo (calcado del Royal Oak / Indianapolis
// de la competencia): chapa marrón con remaches, ojos de buey, churretes
// de óxido, hélices de bronce, algas ondeando y restos alrededor.
export const SeabedWreck: React.FC<{
  kind: WreckKind;
  x: number;
  y: number; // línea del fondo
  width?: number;
  tilt?: number;
  broken?: boolean;
  upsideDown?: boolean;
  seed?: number;
}> = ({ kind, x, y, width = 900, tilt = 0, broken = false, upsideDown = false, seed = 1 }) => {
  const frame = useCurrentFrame();
  const sc = width / 900;
  const sway = (i: number) => Math.sin(frame / 20 + i) * 6;
  const hullCol = "#7a5644";
  const plate = "#694837";
  const rust = "#b86b3a";
  const section = (x0: number, x1: number, key: string) => (
    <g key={key}>
      <path d={`M${x0} 70 L${x1} 70 L${x1 - 20} 210 L${x0 + 24} 210 Z`} fill={hullCol} stroke="#1b1d22" strokeWidth={4} />
      {Array.from({ length: Math.floor((x1 - x0) / 70) }).map((_, i) => (
        <line key={i} x1={x0 + 40 + i * 70} y1={74} x2={x0 + 36 + i * 70} y2={206} stroke={plate} strokeWidth={3} />
      ))}
      {Array.from({ length: Math.floor((x1 - x0) / 22) }).map((_, i) => (
        <circle key={`r${i}`} cx={x0 + 20 + i * 22} cy={88} r={2.6} fill="#3e2a20" />
      ))}
      {Array.from({ length: Math.floor((x1 - x0) / 22) }).map((_, i) => (
        <circle key={`q${i}`} cx={x0 + 28 + i * 22} cy={196} r={2.6} fill="#3e2a20" />
      ))}
      {kind !== "sub" &&
        Array.from({ length: Math.floor((x1 - x0) / 60) }).map((_, i) => (
          <circle key={`p${i}`} cx={x0 + 50 + i * 60} cy={122} r={9} fill="#2a1d17" stroke="#1b1d22" strokeWidth={2} />
        ))}
      {Array.from({ length: Math.floor((x1 - x0) / 120) }).map((_, i) => (
        <rect key={`s${i}`} x={x0 + 70 + i * 120} y={130} width={8} height={60} fill={rust} opacity={0.6} />
      ))}
    </g>
  );
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y - 210 * sc, width, height: 210 * sc, transform: `rotate(${tilt}deg) ${upsideDown ? "scaleY(-1) translateY(-40px)" : ""}`, transformOrigin: "50% 70%" }}>
      <svg viewBox="-40 -120 980 340" width={width * (980 / 900)} style={{ position: "absolute", left: -40 * sc, top: -120 * sc, overflow: "visible" }}>
        {kind === "sub" ? (
          <>
            <path d="M40 140 Q60 70 200 70 L760 70 Q880 80 890 140 Q880 205 760 210 L200 210 Q60 210 40 140 Z" fill={hullCol} stroke="#1b1d22" strokeWidth={4} />
            <path d="M380 70 L400 0 L540 0 L560 70 Z" fill={plate} stroke="#1b1d22" strokeWidth={4} />
            {Array.from({ length: 30 }).map((_, i) => (
              <circle key={i} cx={120 + i * 24} cy={100} r={2.6} fill="#3e2a20" />
            ))}
          </>
        ) : broken ? (
          <>
            {section(0, 380, "a")}
            {section(520, 900, "b")}
            {Array.from({ length: 7 }).map((_, i) => (
              <path key={i} d={`M${380 + i * 3} ${80 + i * 18} l${18 + (i % 2) * 14} ${8}`} stroke="#3e2a20" strokeWidth={4} />
            ))}
            {Array.from({ length: 9 }).map((_, i) => (
              <rect key={`d${i}`} x={400 + rnd(seed, i) * 110} y={190 + rnd(seed, i + 3) * 20} width={14 + rnd(seed, i) * 20} height={8} fill={plate} stroke="#1b1d22" strokeWidth={2} transform={`rotate(${rnd(seed, i) * 50 - 25})`} />
            ))}
          </>
        ) : (
          section(0, 900, "full")
        )}
        {/* superestructura colapsada */}
        {kind === "warship" && !broken && (
          <>
            <rect x={300} y={30} width={240} height={44} fill={plate} stroke="#1b1d22" strokeWidth={4} />
            <rect x={140} y={44} width={90} height={30} rx={8} fill={plate} stroke="#1b1d22" strokeWidth={4} />
            <line x1={185} y1={56} x2={60} y2={50} stroke="#1b1d22" strokeWidth={7} />
            <rect x={640} y={44} width={90} height={30} rx={8} fill={plate} stroke="#1b1d22" strokeWidth={4} />
            <path d="M420 30 L400 -40 L440 -40 Z" fill="none" stroke="#1b1d22" strokeWidth={4} />
          </>
        )}
        {(kind === "liner" || kind === "ferry") && !broken && (
          <>
            <rect x={160} y={26} width={560} height={48} fill={plate} stroke="#1b1d22" strokeWidth={4} />
            {Array.from({ length: 18 }).map((_, i) => (
              <rect key={i} x={176 + i * 30} y={40} width={12} height={12} fill="#2a1d17" />
            ))}
            <path d="M330 26 L320 -30 L352 -26 Z" fill={plate} stroke="#1b1d22" strokeWidth={3} />
          </>
        )}
        {kind === "cargo" && (
          <>
            <rect x={380} y={20} width={140} height={54} fill={plate} stroke="#1b1d22" strokeWidth={4} />
            {[120, 200, 620, 700].map((cx, i) => (
              <rect key={i} x={cx} y={46} width={50} height={28} fill={["#4c5a3a", "#6b4f2d", "#4a5864", "#5a4a3a"][i]} stroke="#1b1d22" strokeWidth={3} />
            ))}
          </>
        )}
        {/* hélices de bronce */}
        {kind !== "sub" && !broken && (
          <g transform="translate(-6,170)">
            <ellipse cx={0} cy={-24} rx={12} ry={30} fill="#c08a3e" stroke="#1b1d22" strokeWidth={3} transform="rotate(-20)" />
            <ellipse cx={0} cy={24} rx={12} ry={30} fill="#c08a3e" stroke="#1b1d22" strokeWidth={3} transform="rotate(20)" />
            <circle r={9} fill="#1b1d22" />
          </g>
        )}
        {/* algas sobre el casco */}
        {Array.from({ length: 12 }).map((_, i) => {
          const px = 60 + i * 72 + rnd(seed, i) * 20;
          if (broken && px > 380 && px < 520) return null;
          const h = 30 + rnd(seed, i + 9) * 40;
          return (
            <path
              key={`k${i}`}
              d={`M${px} 70 Q${px + sway(i)} ${70 - h / 2} ${px + sway(i) * 1.3} ${70 - h}`}
              stroke={C.weed}
              strokeWidth={6}
              strokeLinecap="round"
              fill="none"
            />
          );
        })}
      </svg>
    </div>
  );
};

// Buceador pequeño plano con linterna (como los de la competencia sobre el pecio).
export const ScubaDiver: React.FC<{ x: number; y: number; scale?: number; flip?: boolean; torch?: boolean; seed?: number; drift?: number }> = ({
  x,
  y,
  scale = 1,
  flip = false,
  torch = true,
  seed = 1,
  drift = 0.6,
}) => {
  const frame = useCurrentFrame();
  const kick = Math.sin(frame / 5 + seed) * 10;
  const dx = frame * drift * (flip ? -1 : 1);
  const dy = Math.sin(frame / 24 + seed) * 6;
  return (
    <div style={{ position: "absolute", left: x + dx, top: y + dy, transform: `scale(${scale}) ${flip ? "scaleX(-1)" : ""}`, transformOrigin: "0 0" }}>
      {torch && (
        <svg width={260} height={160} style={{ position: "absolute", left: 92, top: -30 }}>
          <path d="M0 64 L250 0 L250 160 Z" fill="#fff4c2" opacity={0.18} />
        </svg>
      )}
      <svg width={130} height={70} viewBox="0 0 130 70" style={{ position: "absolute", left: 0, top: 0 }}>
        <g transform={`rotate(${kick * 0.4} 24 40)`}>
          <path d="M4 34 L30 36 L30 46 L2 50 Z" fill="#f2b632" stroke="#1b1d22" strokeWidth={2} />
        </g>
        <rect x={26} y={30} width={70} height={18} rx={9} fill="#1e2530" stroke="#1b1d22" strokeWidth={2} />
        <rect x={44} y={18} width={40} height={14} rx={7} fill="#f2b632" stroke="#1b1d22" strokeWidth={2} />
        <circle cx={102} cy={36} r={11} fill="#1e2530" stroke="#1b1d22" strokeWidth={2} />
        <rect x={104} y={30} width={12} height={9} rx={3} fill="#9fd4e4" stroke="#1b1d22" strokeWidth={1.5} />
        <line x1={86} y1={44} x2={112} y2={56} stroke="#1e2530" strokeWidth={6} strokeLinecap="round" />
        <circle cx={114} cy={57} r={4} fill="#fff4c2" />
      </svg>
      <Bubbles x={110} y={20} seed={seed} n={5} />
    </div>
  );
};
