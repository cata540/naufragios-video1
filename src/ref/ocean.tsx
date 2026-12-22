import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, rnd } from "./base";

export type Mood = "night" | "dusk" | "day" | "storm";

// Escena de superficie: cielo + mar plano con rayitas de ola que corren,
// como los planos del barco navegando de la competencia. `children` va
// entre el mar de fondo y el agua delantera (lo que queda por debajo de
// `waterY` se ve teñido, como su casco rojo bajo el agua).
export const Ocean: React.FC<{
  mood?: Mood;
  horizon?: number;
  waterY?: number;
  seed?: number;
  children?: React.ReactNode;
  front?: React.ReactNode;
  sky?: React.ReactNode;
}> = ({ mood = "night", horizon = 380, waterY, seed = 1, children, front, sky }) => {
  const frame = useCurrentFrame();
  const wy = waterY ?? horizon + 60;
  const skyBg =
    mood === "night"
      ? `linear-gradient(${C.skyTop}, ${C.skyBot})`
      : mood === "dusk"
      ? `linear-gradient(${C.duskTop} 0%, ${C.duskMid} 70%, ${C.duskGlow} 100%)`
      : mood === "day"
      ? `linear-gradient(${C.dayTop}, ${C.dayBot})`
      : "linear-gradient(#141b24, #2b3644)";
  const seaTop = mood === "day" ? "#3f7fa3" : mood === "dusk" ? "#244e6e" : mood === "storm" ? "#1d3140" : C.sea;
  const seaBot = mood === "day" ? "#245c80" : mood === "storm" ? "#101c26" : C.seaDeep;
  const flash = mood === "storm" ? Math.max(0, 1 - (((frame + seed * 13) % 97) / 5)) : 0;

  return (
    <div style={{ position: "absolute", inset: -80, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: horizon + 80, background: skyBg }} />
      {mood === "night" &&
        Array.from({ length: 70 }).map((_, i) => {
          const tw = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(frame / (9 + (i % 7)) + i));
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: rnd(seed, i) * 1440,
                top: 80 + rnd(seed, i + 99) * (horizon - 40),
                width: i % 9 === 0 ? 4 : 2.5,
                height: i % 9 === 0 ? 4 : 2.5,
                borderRadius: 3,
                background: "#fff",
                opacity: tw,
              }}
            />
          );
        })}
      {mood === "night" && (
        <div
          style={{
            position: "absolute",
            left: 260 + (seed % 5) * 170,
            top: 150 + (seed % 3) * 20,
            width: 14,
            height: 14,
            borderRadius: 10,
            background: "#f3edd7",
            boxShadow: "0 0 30px 8px rgba(243,237,215,0.25)",
          }}
        />
      )}
      {mood === "dusk" && (
        <div
          style={{
            position: "absolute",
            left: 360 + (seed % 4) * 180,
            top: horizon + 80 - 70,
            width: 140,
            height: 140,
            borderRadius: 100,
            background: "radial-gradient(circle, #ffd59a 0%, #f6a86f 45%, rgba(243,164,115,0) 70%)",
          }}
        />
      )}
      {mood === "day" &&
        [0, 1, 2].map((i) => {
          const x = ((rnd(seed, i) * 1400 + frame * (0.3 + i * 0.1)) % 1600) - 200;
          return (
            <div key={i} style={{ position: "absolute", left: x, top: 130 + i * 60, width: 180, height: 34, borderRadius: 30, background: "rgba(255,255,255,0.75)" }} />
          );
        })}
      {sky}
      {/* mar de fondo */}
      <div style={{ position: "absolute", left: 0, right: 0, top: horizon + 80, bottom: 0, background: `linear-gradient(${seaTop}, ${seaBot})` }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: horizon + 79, height: 3, background: C.horizon, opacity: 0.7 }} />
      {mood === "dusk" && (
        <div style={{ position: "absolute", left: 300 + (seed % 4) * 180, top: horizon + 84, width: 260, height: 160, background: "linear-gradient(rgba(246,168,111,0.45), rgba(246,168,111,0))", filter: "blur(6px)" }} />
      )}
      <div style={{ position: "absolute", inset: 80 }}>{children}</div>
      {/* agua delantera: tiñe lo que queda bajo la línea de flotación */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: wy + 80,
          bottom: 0,
          background: `linear-gradient(rgba(22,55,84,0.72), rgba(14,38,60,0.92))`,
        }}
      />
      <div style={{ position: "absolute", left: 0, right: 0, top: wy + 79, height: 3, background: "rgba(190,220,235,0.55)" }} />
      <Waves top={horizon + 100} bottom={1000} seed={seed} speed={mood === "storm" ? 3 : 1} big={mood === "storm"} />
      {front && <div style={{ position: "absolute", inset: 80 }}>{front}</div>}
      {mood === "storm" && <Rain seed={seed} />}
      {flash > 0 && <div style={{ position: "absolute", inset: 0, background: "#dfe8f0", opacity: flash * 0.45 }} />}
    </div>
  );
};

// Rayitas de ola "︶" que se desplazan, filas con fase distinta.
export const Waves: React.FC<{ top: number; bottom: number; seed?: number; speed?: number; big?: boolean; color?: string }> = ({
  top,
  bottom,
  seed = 1,
  speed = 1,
  big = false,
  color,
}) => {
  const frame = useCurrentFrame();
  const rows = Math.floor((bottom - top) / 46);
  return (
    <svg width={1440} height={bottom - top} style={{ position: "absolute", left: 0, top }}>
      {Array.from({ length: rows }).map((_, r) => {
        const y = 20 + r * 46 + (r % 2) * 6;
        const dir = r % 2 === 0 ? 1 : -1;
        const off = ((frame * speed * (0.6 + (r % 3) * 0.25) * dir + rnd(seed, r) * 200) % 190 + 190) % 190;
        const w = big ? 46 : 26 + r * 1.5;
        return Array.from({ length: 10 }).map((__, i) => {
          const x = i * 190 - 190 + off + (r % 2) * 95;
          const bob = Math.sin(frame / 14 + i + r) * (big ? 6 : 2);
          return (
            <path
              key={`${r}-${i}`}
              d={`M${x} ${y + bob} q${w / 2} ${big ? 14 : 8} ${w} 0`}
              stroke={color ?? (big ? "rgba(210,228,238,0.55)" : C.wave)}
              strokeWidth={big ? 5 : 3.5}
              strokeLinecap="round"
              fill="none"
              opacity={0.55 + 0.4 * (r / Math.max(1, rows))}
            />
          );
        });
      })}
    </svg>
  );
};

export const Rain: React.FC<{ seed?: number }> = ({ seed = 1 }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={1440} height={880} style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: 90 }).map((_, i) => {
        const x = (rnd(seed, i) * 1500 + frame * 4) % 1500 - 60;
        const y = ((rnd(seed, i + 50) * 900 + frame * 26) % 940) - 60;
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 30} stroke="rgba(200,220,235,0.4)" strokeWidth={2} />;
      })}
    </svg>
  );
};

export type ShipKind = "liner" | "hospital" | "warship" | "cargo" | "ferry" | "research" | "tug";

export type ShipSpec = {
  kind: ShipKind;
  funnels?: number;
  funnelColor?: string;
  funnelTop?: string;
  hull?: string;
  masts?: number;
  flag?: string; // color principal de la bandera de popa
};

// Barco plano, calcado del de la competencia: casco con proa lanzada,
// obra viva roja bajo la flotación, cubiertas blancas con ventanas
// encendidas, chimeneas con humo que sube, balanceo continuo.
export const FlatShip: React.FC<{
  spec: ShipSpec;
  x: number;
  waterY: number;
  width?: number;
  tilt?: number;
  sink?: number;
  flip?: boolean;
  lights?: boolean;
  smoke?: boolean;
  fire?: number;
  seed?: number;
}> = ({ spec, x, waterY, width = 560, tilt = 0, sink = 0, flip = false, lights = true, smoke = true, fire = 0, seed = 1 }) => {
  const frame = useCurrentFrame();
  const sc = width / 600;
  const bob = Math.sin(frame / 20 + seed) * 3;
  const roll = Math.sin(frame / 27 + seed) * 0.8;
  const k = spec.kind;
  const hull =
    spec.hull ??
    (k === "warship" ? "#7f8a96" : k === "hospital" || k === "ferry" || k === "research" ? "#eeeae0" : k === "cargo" ? "#2b2f36" : "#22262d");
  const funnels = spec.funnels ?? (k === "liner" ? 3 : k === "warship" ? 2 : 1);
  const fCol = spec.funnelColor ?? (k === "warship" ? "#6f7a86" : "#b5382c");
  const fTop = spec.funnelTop ?? "#16191e";
  const sup = k === "warship" ? "#949eaa" : "#ebe7dc";
  const sup2 = k === "warship" ? "#a8b1bb" : "#d9d6cc";
  const win = lights ? "#ffd977" : "#5a6470";
  const deckY = k === "cargo" || k === "tug" ? 132 : 118;

  const hullPath =
    k === "warship"
      ? `M30 ${deckY + 6} L590 ${deckY - 4} L566 180 L560 222 L70 222 L48 180 Q20 150 30 ${deckY + 6} Z`
      : `M36 ${deckY} L586 ${deckY - 10} L560 180 L548 224 L74 224 L50 180 Q22 150 36 ${deckY} Z`;

  const fXs = Array.from({ length: funnels }).map((_, i) =>
    funnels === 1 ? (k === "cargo" ? 330 : 300) : 200 + (i * 210) / (funnels - 1)
  );

  return (
    <div
      style={{
        position: "absolute",
        left: x - width / 2,
        top: waterY - 180 * sc + bob + sink,
        width,
        height: 240 * sc,
        transform: `rotate(${tilt + roll}deg) ${flip ? "scaleX(-1)" : ""}`,
        transformOrigin: "50% 75%",
      }}
    >
      <svg viewBox="-20 -120 640 360" width={width * (640 / 600)} height={360 * sc} style={{ position: "absolute", left: -20 * sc, top: -120 * sc, overflow: "visible" }}>
        {smoke &&
          fXs.map((fx, i) =>
            [0, 1, 2, 3].map((j) => {
              const t = ((frame + j * 22 + i * 9) % 88) / 88;
              return (
                <circle
                  key={`${i}-${j}`}
                  cx={fx + 13 - t * 70}
                  cy={(k === "cargo" ? 40 : 18) - t * 110}
                  r={10 + t * 22}
                  fill={fire > 0 ? "#3a3d42" : "#a9b0b8"}
                  opacity={(1 - t) * 0.55}
                />
              );
            })
          )}
        {/* mástiles y jarcia */}
        {(k === "liner" || k === "cargo" || k === "hospital") && (
          <g stroke="#1b1d22" strokeWidth={2.2}>
            <line x1={110} y1={deckY} x2={110} y2={deckY - 125} />
            <line x1={510} y1={deckY - 6} x2={510} y2={deckY - 130} />
            <line x1={110} y1={deckY - 120} x2={510} y2={deckY - 125} strokeWidth={1.2} />
            {k === "cargo" && (
              <>
                <line x1={110} y1={deckY - 60} x2={180} y2={deckY - 10} />
                <line x1={510} y1={deckY - 60} x2={440} y2={deckY - 14} />
              </>
            )}
          </g>
        )}
        {/* funnels */}
        {fXs.map((fx, i) => (
          <g key={i}>
            <rect x={fx} y={k === "cargo" ? 40 : 18} width={28} height={k === "cargo" ? 60 : 80} rx={3} fill={fCol} stroke="#1b1d22" strokeWidth={2.5} />
            <rect x={fx} y={k === "cargo" ? 40 : 18} width={28} height={12} fill={fTop} />
          </g>
        ))}
        {/* superestructura */}
        {k === "liner" || k === "hospital" ? (
          <>
            <rect x={120} y={deckY - 48} width={380} height={50} fill={sup} stroke="#1b1d22" strokeWidth={2.5} />
            <rect x={160} y={deckY - 66} width={300} height={20} fill={sup2} stroke="#1b1d22" strokeWidth={2.5} />
            <rect x={400} y={deckY - 84} width={70} height={20} fill={sup2} stroke="#1b1d22" strokeWidth={2.5} />
            {Array.from({ length: 22 }).map((_, i) => (
              <rect key={i} x={132 + i * 16.5} y={deckY - 38} width={8} height={9} fill={win} />
            ))}
            {Array.from({ length: 22 }).map((_, i) => (
              <rect key={`b${i}`} x={132 + i * 16.5} y={deckY - 20} width={8} height={9} fill={win} opacity={0.85} />
            ))}
          </>
        ) : k === "ferry" ? (
          <>
            <rect x={100} y={deckY - 70} width={420} height={72} fill={sup} stroke="#1b1d22" strokeWidth={2.5} />
            <rect x={380} y={deckY - 92} width={110} height={24} fill={sup2} stroke="#1b1d22" strokeWidth={2.5} />
            {[0, 1, 2].map((r) =>
              Array.from({ length: 24 }).map((_, i) => (
                <rect key={`${r}-${i}`} x={110 + i * 16.8} y={deckY - 62 + r * 20} width={9} height={10} fill={win} opacity={0.9} />
              ))
            )}
          </>
        ) : k === "warship" ? (
          <>
            <rect x={210} y={deckY - 40} width={220} height={44} fill={sup} stroke="#1b1d22" strokeWidth={2.5} />
            <rect x={250} y={deckY - 64} width={120} height={26} fill={sup2} stroke="#1b1d22" strokeWidth={2.5} />
            <path d={`M330 ${deckY - 64} L318 ${deckY - 150} L342 ${deckY - 150} Z`} fill="none" stroke="#1b1d22" strokeWidth={3} />
            <rect x={312} y={deckY - 158} width={36} height={14} fill={sup2} stroke="#1b1d22" strokeWidth={2} />
            {[[110, 1], [170, 1], [470, -1]].map(([tx, dir], i) => (
              <g key={i}>
                <rect x={(tx as number) - 30} y={deckY - 26} width={60} height={26} rx={8} fill={sup2} stroke="#1b1d22" strokeWidth={2.5} />
                <line x1={tx as number} y1={deckY - 16} x2={(tx as number) + 70 * (dir as number)} y2={deckY - 22} stroke="#1b1d22" strokeWidth={5} />
              </g>
            ))}
          </>
        ) : k === "research" ? (
          <>
            <rect x={300} y={deckY - 58} width={180} height={60} fill={sup} stroke="#1b1d22" strokeWidth={2.5} />
            {Array.from({ length: 8 }).map((_, i) => (
              <rect key={i} x={316 + i * 20} y={deckY - 46} width={10} height={14} fill="#2b3a4a" />
            ))}
            <path d={`M90 ${deckY} L120 ${deckY - 110} L170 ${deckY - 110} L200 ${deckY}`} fill="none" stroke="#e8a23a" strokeWidth={8} />
            <line x1={145} y1={deckY - 110} x2={145} y2={deckY + 60} stroke="#1b1d22" strokeWidth={2} />
          </>
        ) : (
          <>
            {/* carguero: castillo, puente central, popa */}
            <rect x={60} y={deckY - 24} width={90} height={26} fill={hull} stroke="#1b1d22" strokeWidth={2.5} />
            <rect x={280} y={deckY - 62} width={130} height={64} fill={sup} stroke="#1b1d22" strokeWidth={2.5} />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x={292 + i * 19} y={deckY - 50} width={10} height={10} fill={win} />
            ))}
            <rect x={470} y={deckY - 28} width={90} height={30} fill={sup} stroke="#1b1d22" strokeWidth={2.5} />
            {[170, 205, 430].map((cx, i) => (
              <rect key={i} x={cx} y={deckY - 22} width={30} height={22} fill={["#6b7b4a", "#8a6a3d", "#5b6b78"][i]} stroke="#1b1d22" strokeWidth={2} />
            ))}
          </>
        )}
        {/* casco */}
        <path d={hullPath} fill={hull} stroke="#1b1d22" strokeWidth={3} />
        {/* obra viva roja bajo la flotación */}
        <path d={`M48 180 L560 180 L548 224 L74 224 Z`} fill="#b03a2e" stroke="#1b1d22" strokeWidth={3} />
        <rect x={48} y={174} width={514} height={7} fill={k === "hospital" ? "#2f8a4a" : "#e9e6dc"} opacity={0.9} />
        {k === "hospital" &&
          [180, 420].map((cx) => (
            <g key={cx}>
              <rect x={cx - 6} y={deckY + 18} width={12} height={36} fill="#c8302a" />
              <rect x={cx - 18} y={deckY + 30} width={36} height={12} fill="#c8302a" />
            </g>
          ))}
        {k === "ferry" && <rect x={44} y={deckY + 26} width={520} height={10} fill="#2f6dd9" />}
        {k === "research" && <rect x={44} y={deckY + 26} width={520} height={12} fill="#2f6dd9" />}
        {(k === "liner" || k === "ferry") &&
          Array.from({ length: 18 }).map((_, i) => <circle key={i} cx={90 + i * 26} cy={deckY + 20} r={4} fill={win} opacity={0.9} />)}
        {spec.flag && <rect x={20} y={deckY - 60} width={34} height={22} fill={spec.flag} stroke="#1b1d22" strokeWidth={2} />}
        {spec.flag && <line x1={20} y1={deckY - 60} x2={20} y2={deckY + 2} stroke="#1b1d22" strokeWidth={2.5} />}
        {fire > 0 && (
          <g opacity={fire}>
            {[0, 1, 2].map((i) => {
              const fl = 1 + 0.25 * Math.sin(frame / 3 + i * 2);
              return (
                <path
                  key={i}
                  d={`M${250 + i * 50} ${deckY} q-22 -${50 * fl} 0 -${95 * fl} q22 ${45 * fl} 0 ${95 * fl} Z`}
                  fill={i === 1 ? "#ffcf4a" : "#f07b2a"}
                  stroke="#1b1d22"
                  strokeWidth={2}
                />
              );
            })}
          </g>
        )}
      </svg>
    </div>
  );
};

// Submarino plano (casco cigarro + torreta), medio sumergido o bajo el agua.
export const Submarine: React.FC<{ x: number; y: number; width?: number; color?: string; flip?: boolean }> = ({
  x,
  y,
  width = 260,
  color = "#4f5862",
  flip,
}) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 25) * 3;
  return (
    <svg
      viewBox="0 0 300 90"
      width={width}
      style={{ position: "absolute", left: x - width / 2, top: y - width * 0.15 + bob, transform: flip ? "scaleX(-1)" : undefined }}
    >
      <path d="M10 60 Q20 40 70 40 L250 40 Q290 45 292 58 Q290 72 250 74 L70 74 Q20 74 10 60 Z" fill={color} stroke="#1b1d22" strokeWidth={3} />
      <path d="M120 40 L130 16 L180 16 L190 40 Z" fill={color} stroke="#1b1d22" strokeWidth={3} />
      <line x1={150} y1={16} x2={150} y2={2} stroke="#1b1d22" strokeWidth={3} />
      {[90, 130, 170, 210, 250].map((cx) => (
        <circle key={cx} cx={cx} cy={57} r={3} fill="#1b1d22" opacity={0.5} />
      ))}
    </svg>
  );
};

// Avión plano cruzando el cielo.
export const Plane: React.FC<{ y: number; speed?: number; delay?: number; flip?: boolean; color?: string; scale?: number }> = ({
  y,
  speed = 9,
  delay = 0,
  flip,
  color = "#5d6772",
  scale = 1,
}) => {
  const frame = useCurrentFrame();
  const f = frame - delay;
  const x = flip ? 1400 - f * speed : -160 + f * speed;
  return (
    <svg
      viewBox="0 0 120 50"
      width={120 * scale}
      style={{ position: "absolute", left: x, top: y + Math.sin(f / 15) * 4, transform: flip ? "scaleX(-1)" : undefined }}
    >
      <path d="M8 26 L100 22 Q116 24 100 30 L8 30 Z" fill={color} stroke="#1b1d22" strokeWidth={2.5} />
      <path d="M48 26 L66 4 L76 4 L66 26 Z" fill={color} stroke="#1b1d22" strokeWidth={2.5} />
      <path d="M48 30 L66 48 L76 48 L66 30 Z" fill={color} stroke="#1b1d22" strokeWidth={2.5} />
      <path d="M8 26 L2 12 L14 12 L20 26 Z" fill={color} stroke="#1b1d22" strokeWidth={2.5} />
      <circle cx={112} cy={27} r={3 + (f % 4)} fill="#d8dde2" opacity={0.6} />
    </svg>
  );
};

export const Iceberg: React.FC<{ x: number; waterY: number; scale?: number }> = ({ x, waterY, scale = 1 }) => {
  const frame = useCurrentFrame();
  const bob = Math.sin(frame / 30) * 2;
  return (
    <svg viewBox="0 0 300 260" width={300 * scale} style={{ position: "absolute", left: x - 150 * scale, top: waterY - 160 * scale + bob }}>
      <path d="M10 160 L60 60 L100 90 L150 10 L210 80 L250 50 L292 160 Z" fill="#eef7fa" stroke="#1b1d22" strokeWidth={3} />
      <path d="M150 10 L170 160 L100 90 Z" fill="#cfe6ee" />
      <path d="M0 160 L300 160 L260 250 L40 250 Z" fill="#9ccbdb" opacity={0.75} stroke="#1b1d22" strokeWidth={2} />
    </svg>
  );
};

// Estallido de impacto (torpedo/mina/bomba).
export const Blast: React.FC<{ x: number; y: number; at: number; size?: number }> = ({ x, y, at, size = 1 }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 40) return null;
  const p = t / 40;
  const r = (40 + 140 * Math.sqrt(p)) * size;
  return (
    <svg width={r * 2.4} height={r * 2.4} style={{ position: "absolute", left: x - r * 1.2, top: y - r * 1.2, opacity: 1 - p }}>
      <g transform={`translate(${r * 1.2},${r * 1.2})`}>
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          return <path key={i} d={`M0 0 L${Math.cos(a - 0.15) * r} ${Math.sin(a - 0.15) * r} L${Math.cos(a + 0.15) * r} ${Math.sin(a + 0.15) * r} Z`} fill="#ffcf4a" stroke="#1b1d22" strokeWidth={2} />;
        })}
        <circle r={r * 0.55} fill="#f07b2a" stroke="#1b1d22" strokeWidth={2} />
        <circle r={r * 0.3} fill="#fff1b8" />
      </g>
    </svg>
  );
};

// Columna de agua blanca (impacto en el mar, como la de HMS Hood).
export const WaterSpout: React.FC<{ x: number; waterY: number; at: number }> = ({ x, waterY, at }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 50) return null;
  const h = interpolate(t, [0, 10, 50], [0, 170, 60]);
  const op = interpolate(t, [0, 40, 50], [1, 1, 0]);
  return (
    <svg width={80} height={200} style={{ position: "absolute", left: x - 40, top: waterY - h, opacity: op }}>
      <path d={`M40 0 Q58 ${h * 0.6} 70 ${h} L10 ${h} Q22 ${h * 0.6} 40 0 Z`} fill="#eef4f7" stroke="#1b1d22" strokeWidth={2.5} />
    </svg>
  );
};

// Estela de torpedo que avanza hacia el barco.
export const TorpedoTrail: React.FC<{ fromX: number; toX: number; y: number; at: number; until: number }> = ({ fromX, toX, y, at, until }) => {
  const frame = useCurrentFrame();
  if (frame < at || frame > until) return null;
  const x = interpolate(frame, [at, until], [fromX, toX]);
  return (
    <>
      <div style={{ position: "absolute", left: Math.min(fromX, x), top: y, width: Math.abs(x - fromX), height: 4, background: "rgba(230,240,245,0.65)", borderRadius: 2 }} />
      <svg width={60} height={20} style={{ position: "absolute", left: x - 30, top: y - 8 }}>
        <path d="M2 10 L44 4 L58 10 L44 16 Z" fill="#f2a43a" stroke="#1b1d22" strokeWidth={2} />
      </svg>
    </>
  );
};
