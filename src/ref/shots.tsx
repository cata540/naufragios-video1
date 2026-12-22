import React from "react";
import { AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { BigText, C, Cam, CamKind, NameCard, Pill, rnd, Stamp, Tag, usePop } from "./base";
import { Blast, FlatShip, Iceberg, Mood, Ocean, Plane, Rain, ShipSpec, Submarine, TorpedoTrail, WaterSpout, Waves } from "./ocean";
import { Bubbles, FishSchool, Seabed, SeabedWreck, Underwater, WreckKind } from "./under";
import { SwimDiver } from "./diver";
import { RefMap } from "./map";
import { FONT_FAMILY, LEVELS } from "../theme";

// Superposiciones de texto comunes a todos los planos. Entran a mitad de
// plano (contenido nuevo en cada plano, nunca todo desde el fotograma 0).
export type Over = {
  text?: string;
  sub?: string;
  textTop?: number;
  textSize?: number;
  pill?: string;
  pillColor?: "blue" | "red" | "dark" | "gold";
  pillY?: number;
  pill2?: string;
  pill2Color?: "blue" | "red" | "dark" | "gold";
  name?: string;
  role?: string;
  stamp?: string;
  stampColor?: string;
};

const Overlays: React.FC<{ o: Over; dur: number }> = ({ o, dur }) => {
  const a = Math.round(Math.min(dur * 0.18, 18));
  const b = Math.round(dur * 0.42);
  const c = Math.round(dur * 0.62);
  return (
    <>
      {o.text && <BigText text={o.text} sub={o.sub} at={a} top={Math.max(o.textTop ?? 140, 130)} size={o.textSize ?? 40} />}
      {o.pill && <Pill text={o.pill} color={o.pillColor ?? "blue"} at={o.text ? b : a} y={o.pillY ?? (o.text ? 300 : 150)} />}
      {o.pill2 && <Pill text={o.pill2} color={o.pill2Color ?? "red"} at={c} y={(o.pillY ?? (o.text ? 300 : 150)) + 70} />}
      {o.name && <NameCard name={o.name} role={o.role ?? ""} at={b} />}
      {o.stamp && <Stamp text={o.stamp} at={c} x={640} y={430} color={o.stampColor ?? C.red} />}
    </>
  );
};

type P = { dur: number; cam: CamKind; seed: number };

// ---------------------------------------------------------------- barcos
export const ShotSail: React.FC<P & { mood?: Mood; ship: ShipSpec; o?: Over; crowd?: boolean; heavy?: boolean; dir?: 1 | -1; second?: ShipSpec }> = ({
  dur,
  cam,
  seed,
  mood = "night",
  ship,
  o = {},
  crowd,
  heavy,
  dir = 1,
  second,
}) => {
  const frame = useCurrentFrame();
  const x = 640 + dir * interpolate(frame, [0, dur], [-170, 170]);
  const waterY = 520 + (heavy ? 25 : 0);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={380} waterY={waterY} seed={seed}>
          {second && <FlatShip spec={second} x={1080 - frame * 0.8} waterY={470} width={260} seed={seed + 5} flip />}
          <FlatShip spec={ship} x={x} waterY={waterY} width={600} seed={seed} flip={dir < 0} />
          {crowd &&
            Array.from({ length: 46 }).map((_, i) => (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: x - 250 + (i % 23) * 21 + rnd(seed, i) * 6,
                  top: waterY - 128 - (i > 22 ? 14 : 0) + Math.sin(frame / 9 + i) * 1.5,
                  width: 9,
                  height: 16,
                  borderRadius: "5px 5px 2px 2px",
                  background: ["#2b2f36", "#5a3d2c", "#3d4f66"][i % 3],
                }}
              />
            ))}
        </Ocean>
      </Cam>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

export type Incident = "torpedo" | "mine" | "bomb" | "collision" | "iceberg" | "storm" | "explosion" | "shells" | "planes";

export const ShotAttack: React.FC<P & { mood?: Mood; ship: ShipSpec; kind: Incident; o?: Over; other?: ShipSpec; sub?: boolean }> = ({
  dur,
  cam,
  seed,
  mood = "night",
  ship,
  kind,
  o = {},
  other,
  sub,
}) => {
  const frame = useCurrentFrame();
  const hit = Math.round(dur * 0.38);
  const after = Math.max(0, frame - hit);
  const tilt = kind === "storm" ? Math.sin(frame / 11) * 7 + after * 0.06 : interpolate(after, [0, dur], [0, kind === "explosion" ? -6 : 9]);
  const sink = interpolate(after, [0, dur], [0, 40]);
  const waterY = 520;
  const shipX = kind === "collision" ? 560 : 640;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={1.2}>
        <Ocean mood={kind === "storm" ? "storm" : mood} horizon={380} waterY={waterY} seed={seed}>
          {kind === "iceberg" && <Iceberg x={interpolate(frame, [0, hit], [1000, 900], { extrapolateRight: "clamp" })} waterY={waterY} scale={0.9} />}
          {kind === "collision" && other && (
            <FlatShip spec={other} x={interpolate(frame, [0, hit, dur], [1260, 920, 930], { extrapolateRight: "clamp" })} waterY={waterY + 10} width={420} seed={seed + 3} flip />
          )}
          <FlatShip spec={ship} x={shipX} waterY={waterY} width={600} seed={seed} tilt={tilt} sink={sink} fire={frame > hit ? Math.min(1, after / 10) : 0} />
          {sub && <Submarine x={130} y={waterY + 10} width={230} />}
          {kind === "torpedo" && <TorpedoTrail fromX={-80} toX={shipX - 40} y={waterY + 40} at={0} until={hit} />}
          {kind === "mine" && frame < hit && (
            <svg width={60} height={60} style={{ position: "absolute", left: shipX + 60, top: waterY + 70 + Math.sin(frame / 8) * 3 }}>
              <circle cx={30} cy={30} r={18} fill="#3a3f46" stroke={C.ink} strokeWidth={3} />
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return <line key={i} x1={30 + Math.cos(a) * 18} y1={30 + Math.sin(a) * 18} x2={30 + Math.cos(a) * 27} y2={30 + Math.sin(a) * 27} stroke={C.ink} strokeWidth={4} />;
              })}
            </svg>
          )}
          {(kind === "bomb" || kind === "planes") && (
            <>
              <Plane y={150} speed={11} delay={0} />
              <Plane y={210} speed={11} delay={14} scale={0.8} />
              <Plane y={120} speed={11} delay={26} scale={0.7} />
              {[0, 1, 2].map((i) => {
                const t0 = hit - 22 + i * 6;
                const f = frame - t0;
                if (f < 0 || f > 22) return null;
                return <div key={i} style={{ position: "absolute", left: shipX - 60 + i * 50, top: 200 + f * 13, width: 12, height: 26, borderRadius: 6, background: "#2b2f36" }} />;
              })}
            </>
          )}
          {kind === "shells" && [0, 1, 2, 3].map((i) => <WaterSpout key={i} x={300 + i * 230} waterY={waterY} at={6 + i * 12} />)}
          <Blast x={shipX + (kind === "torpedo" ? -40 : 30)} y={waterY - (kind === "bomb" || kind === "planes" ? 70 : 10)} at={hit} size={kind === "explosion" ? 1.5 : 1} />
          {kind === "explosion" && <Blast x={shipX + 120} y={waterY - 80} at={hit + 8} size={1.1} />}
          {frame > hit && <Bubbles x={shipX} y={waterY + 60} seed={seed} n={10} />}
        </Ocean>
      </Cam>
      {frame > hit && frame < hit + 4 && <AbsoluteFill style={{ background: "#fff3d0", opacity: 0.6 }} />}
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

export const ShotSinking: React.FC<P & { mood?: Mood; ship: ShipSpec; o?: Over; split?: boolean; capsize?: boolean }> = ({
  dur,
  cam,
  seed,
  mood = "night",
  ship,
  o = {},
  split,
  capsize,
}) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, dur], [0, 1], { easing: Easing.in(Easing.quad) });
  const waterY = 500;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={360} waterY={waterY} seed={seed}>
          {split ? (
            <>
              <div style={{ position: "absolute", inset: 0, clipPath: "inset(0 50% 0 0)" }}>
                <FlatShip spec={ship} x={600 - t * 40} waterY={waterY} width={620} tilt={-6 - t * 22} sink={30 + t * 170} seed={seed} smoke={false} fire={0.7} />
              </div>
              <div style={{ position: "absolute", inset: 0, clipPath: "inset(0 0 0 50%)" }}>
                <FlatShip spec={ship} x={680 + t * 40} waterY={waterY} width={620} tilt={8 + t * 26} sink={30 + t * 200} seed={seed} smoke={false} fire={0.7} />
              </div>
            </>
          ) : (
            <FlatShip
              spec={ship}
              x={640}
              waterY={waterY}
              width={620}
              tilt={capsize ? 10 + t * 70 : 6 + t * 26}
              sink={capsize ? t * 120 : 20 + t * 190}
              seed={seed}
              smoke={false}
              lights={false}
            />
          )}
          <Bubbles x={600} y={waterY + 20} seed={seed} n={12} />
          <Bubbles x={720} y={waterY + 30} seed={seed + 3} n={10} />
        </Ocean>
      </Cam>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- bajo el agua
export const ShotWreck: React.FC<
  P & { kind: WreckKind; broken?: boolean; tilt?: number; upsideDown?: boolean; divers?: number; deep?: number; o?: Over; tags?: { text: string; x: number; y: number; tx: number; ty: number }[]; cargo?: boolean; framing?: number; tint?: number }
> = ({ dur, cam, seed, kind, broken, tilt = 0, upsideDown, divers = 0, deep = 0, o = {}, tags = [], cargo, framing, tint }) => {
  const fr = framing ?? seed % 4;
  const frame = useCurrentFrame();
  const dIn = Math.round(dur * 0.3);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Underwater seabedY={590} deep={deep} seed={seed} tint={tint}>
          {/* encuadre distinto según el plano: entero, proa de cerca, de lado lejos, popa con hélice */}
          {(() => {
            const F = [
              { x: 640, y: 600, w: 980, t: 0 },
              { x: 260, y: 700, w: 1900, t: -4 },
              { x: 820, y: 560, w: 620, t: 5 },
              { x: 1120, y: 690, w: 1700, t: 3 },
            ][fr];
            return <SeabedWreck kind={kind} x={F.x} y={F.y} width={F.w} tilt={tilt + F.t} broken={broken} upsideDown={upsideDown} seed={seed} />;
          })()}
          {fr === 2 && (
            <svg width={420} height={300} style={{ position: "absolute", left: 40, top: 360 }}>
              <path d="M10 300 Q40 60 200 40 Q360 60 400 300 L330 300 Q320 150 200 130 Q90 150 80 300 Z" fill="#6f665a" stroke={C.ink} strokeWidth={4} />
            </svg>
          )}
          {cargo &&
            [
              [380, "#5a6b3a"],
              [520, "#7a5a32"],
              [790, "#4d5a4a"],
            ].map(([cx, col], i) => (
              <svg key={i} width={120} height={70} style={{ position: "absolute", left: (cx as number) - 60, top: 470 }}>
                {i === 1 ? (
                  <>
                    <circle cx={30} cy={52} r={14} fill="none" stroke={C.ink} strokeWidth={5} />
                    <circle cx={90} cy={52} r={14} fill="none" stroke={C.ink} strokeWidth={5} />
                    <path d="M30 52 L55 30 L80 30 L90 52 M55 30 L48 20 L62 20" stroke={col as string} strokeWidth={7} fill="none" />
                  </>
                ) : (
                  <>
                    <rect x={6} y={10} width={80} height={38} fill={col as string} stroke={C.ink} strokeWidth={3} />
                    <rect x={86} y={22} width={28} height={26} fill={col as string} stroke={C.ink} strokeWidth={3} />
                    <circle cx={28} cy={54} r={11} fill="#22262d" stroke={C.ink} strokeWidth={3} />
                    <circle cx={96} cy={54} r={11} fill="#22262d" stroke={C.ink} strokeWidth={3} />
                  </>
                )}
              </svg>
            ))}
          {frame >= dIn &&
            Array.from({ length: divers }).map((_, i) => (
              <SwimDiver key={i} x={i % 2 === 0 ? -120 + (frame - dIn) * 2.4 : 1400 - (frame - dIn) * 2.4} y={250 + i * 70} flip={i % 2 === 1} seed={seed + i} torch scale={0.45} />
            ))}
        </Underwater>
      </Cam>
      {tags.map((t, i) => (
        <Tag key={i} {...t} at={Math.round(dur * (0.35 + i * 0.15))} />
      ))}
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Corte vertical de profundidad: barco arriba, regla que baja hasta el pecio.
export const ShotDepth: React.FC<P & { meters: number; wreck: WreckKind; label?: string; o?: Over }> = ({ dur, cam, seed, meters, wreck, label, o = {} }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [4, dur * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const worldH = 1900;
  const camY = -t * (worldH - 720);
  const val = Math.round(meters * t);
  const ticks = 10;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#06141c" }}>
      <Cam kind={cam === "push" || cam === "pull" ? cam : "push"} dur={dur} strength={0.4}>
        <div style={{ position: "absolute", left: 0, right: 0, top: camY, height: worldH }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 260, background: `linear-gradient(${C.skyTop}, ${C.skyBot})` }} />
          <div style={{ position: "absolute", left: 0, right: 0, top: 260, bottom: 0, background: "linear-gradient(#2f7d97 0%, #15455a 35%, #0a2431 70%, #040e14 100%)" }} />
          <FlatShip spec={{ kind: "research" }} x={760} waterY={262} width={300} seed={seed} />
          <svg width={1280} height={worldH} style={{ position: "absolute", left: 0, top: 0 }}>
            <line x1={760} y1={290} x2={760} y2={worldH - 220} stroke="#e8f4f8" strokeWidth={2} strokeDasharray="8 10" opacity={0.6} />
            <line x1={180} y1={262} x2={180} y2={worldH - 160} stroke="#e8f4f8" strokeWidth={4} />
            {Array.from({ length: ticks + 1 }).map((_, i) => {
              const y = 262 + (i / ticks) * (worldH - 422);
              return (
                <g key={i}>
                  <line x1={180} y1={y} x2={i % 5 === 0 ? 220 : 205} y2={y} stroke="#e8f4f8" strokeWidth={3} />
                  <text x={232} y={y + 8} fill="#e8f4f8" fontFamily={FONT_FAMILY} fontWeight={700} fontSize={22}>
                    {Math.round((meters * i) / ticks)} m
                  </text>
                </g>
              );
            })}
          </svg>
          <div style={{ position: "absolute", left: 0, right: 0, top: worldH - 300, height: 300 }}>
            <Seabed y={120} seed={seed} />
          </div>
          <SeabedWreck kind={wreck} x={760} y={worldH - 170} width={620} seed={seed} />
          <FishSchool seed={seed} y={700} count={7} />
          <SwimDiver x={640} y={600 + t * (worldH - 1100)} seed={seed} tilt={80} scale={0.5} />
        </div>
      </Cam>
      <div
        style={{
          position: "absolute",
          right: 70,
          top: 300,
          fontFamily: FONT_FAMILY,
          textAlign: "right",
        }}
      >
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 46, lineHeight: 1, textShadow: "0 5px 0 rgba(0,0,0,0.35)" }}>{val.toLocaleString("es-ES")} m</div>
        {label && <div style={{ color: "#bfe3ee", fontWeight: 700, fontSize: 20, letterSpacing: 2, marginTop: 8 }}>{label.toUpperCase()}</div>}
      </div>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- cifras de personas
export const ShotDots: React.FC<P & { count: string; caption: string; filled: number; color?: string; mood?: Mood; sub?: string }> = ({
  dur,
  cam,
  seed,
  count,
  caption,
  filled,
  color = C.red,
  mood = "night",
  sub,
}) => {
  const frame = useCurrentFrame();
  const cols = 30;
  const rows = 8;
  const n = cols * rows;
  const shown = interpolate(frame, [6, dur * 0.7], [0, n], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const p = usePop(Math.round(dur * 0.45), 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={0.6}>
        <Ocean mood={mood} horizon={560} seed={seed}>
          {Array.from({ length: n }).map((_, i) => {
            if (i > shown) return null;
            const c = i % cols;
            const r = Math.floor(i / cols);
            const dead = i / n < filled;
            return (
              <svg key={i} width={22} height={30} viewBox="0 0 22 30" style={{ position: "absolute", left: 300 + c * 23, top: 280 + r * 32 }}>
                <circle cx={11} cy={7} r={6} fill={dead ? color : "#d7e2ea"} />
                <path d="M2 29 Q2 14 11 14 Q20 14 20 29 Z" fill={dead ? color : "#d7e2ea"} />
              </svg>
            );
          })}
        </Ocean>
      </Cam>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", fontFamily: FONT_FAMILY }}>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 48, lineHeight: 1, textShadow: "0 6px 0 rgba(0,0,0,0.35)", transform: `scale(${0.7 + 0.3 * p})`, opacity: p }}>{count}</div>
        <div style={{ color: "#f1d6cf", fontWeight: 800, fontSize: 22, letterSpacing: 2, marginTop: 6, opacity: p }}>{caption.toUpperCase()}</div>
        {sub && <div style={{ color: "#bcd0dc", fontWeight: 700, fontSize: 20, letterSpacing: 1.5, marginTop: 6, opacity: p }}>{sub.toUpperCase()}</div>}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- documentos
export const ShotDoc: React.FC<P & { title: string; lines?: string[]; stamp: string; stampColor?: string; gavel?: boolean; seal?: string; o?: Over; flags?: string[][] }> = ({
  dur,
  cam,
  seed,
  title,
  lines = [],
  stamp,
  stampColor = C.red,
  gavel,
  seal,
  o = {},
  flags,
}) => {
  const frame = useCurrentFrame();
  const inP = usePop(2, 14);
  const g = Math.round(dur * 0.55);
  const gRot = gavel ? interpolate(frame, [g - 10, g - 2, g, g + 6], [-40, -55, 8, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  const shake = gavel && frame >= g && frame < g + 6 ? Math.sin(frame * 3) * 5 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#4a3326" }}>
      <Cam kind={cam} dur={dur}>
        <div style={{ position: "absolute", inset: -80, background: "repeating-linear-gradient(90deg, #5b3f2e 0 120px, #533a2a 120px 240px)" }} />
        {Array.from({ length: 9 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: -80, right: -80, top: 20 + i * 90, height: 2, background: "rgba(0,0,0,0.15)" }} />
        ))}
        <div
          style={{
            position: "absolute",
            left: 390,
            top: 70 + shake,
            width: 500,
            height: 600,
            background: "#f4ecd8",
            border: `3px solid ${C.ink}`,
            borderRadius: 6,
            boxShadow: "12px 14px 0 rgba(0,0,0,0.28)",
            transform: `translateY(${(1 - inP) * 500}px) rotate(${-3 + (seed % 5)}deg)`,
            fontFamily: FONT_FAMILY,
            padding: "36px 40px",
          }}
        >
          <div style={{ fontWeight: 800, fontSize: 30, color: C.ink, letterSpacing: 2, textAlign: "center" }}>{title.toUpperCase()}</div>
          <div style={{ height: 3, background: C.ink, margin: "14px 0 22px" }} />
          {lines.map((l, i) => (
            <div key={i} style={{ fontWeight: 700, fontSize: 21, color: "#3a3226", marginBottom: 12, opacity: interpolate(frame, [10 + i * 8, 18 + i * 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }}>
              {l}
            </div>
          ))}
          {Array.from({ length: Math.max(0, 9 - lines.length) }).map((_, i) => (
            <div key={`x${i}`} style={{ height: 12, width: `${60 + rnd(seed, i) * 35}%`, background: "#cfc5ad", borderRadius: 6, marginBottom: 16 }} />
          ))}
          {seal && (
            <div style={{ position: "absolute", left: 40, bottom: 40, width: 90, height: 90, borderRadius: 50, background: "#c8a24a", border: `3px solid ${C.ink}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16, color: C.ink, textAlign: "center" }}>
              {seal}
            </div>
          )}
        </div>
        {flags && (
          <div style={{ position: "absolute", left: 130, top: 140, display: "flex", flexDirection: "column", gap: 26 }}>
            {flags.map((f, i) => (
              <Flag key={i} colors={f} at={10 + i * 8} />
            ))}
          </div>
        )}
        {gavel && (
          <svg width={300} height={260} style={{ position: "absolute", left: 860, top: 330, transform: `rotate(${gRot}deg)`, transformOrigin: "40px 220px" }}>
            <rect x={30} y={90} width={20} height={150} rx={6} fill="#8a5a32" stroke={C.ink} strokeWidth={3} />
            <rect x={-10} y={40} width={110} height={60} rx={10} fill="#6b4224" stroke={C.ink} strokeWidth={3} />
          </svg>
        )}
      </Cam>
      <Stamp text={stamp} at={Math.round(dur * 0.45)} x={640} y={420} color={stampColor} rotate={-10} size={46} />
      <Overlays o={{ ...o, stamp: undefined }} dur={dur} />
    </AbsoluteFill>
  );
};

const Flag: React.FC<{ colors: string[]; at: number }> = ({ colors, at }) => {
  const frame = useCurrentFrame();
  const p = usePop(at, 12);
  const wave = (i: number) => Math.sin(frame / 6 + i) * 4;
  return (
    <svg width={190} height={110} style={{ transform: `scale(${p})`, transformOrigin: "0 50%" }}>
      <line x1={8} y1={4} x2={8} y2={108} stroke={C.ink} strokeWidth={5} />
      {colors.map((c, i) => {
        const w = 150 / colors.length;
        return <path key={i} d={`M${12 + i * w} ${8 + wave(i)} L${12 + (i + 1) * w} ${8 + wave(i + 1)} L${12 + (i + 1) * w} ${88 + wave(i + 1)} L${12 + i * w} ${88 + wave(i)} Z`} fill={c} stroke={C.ink} strokeWidth={2} />;
      })}
    </svg>
  );
};

// ---------------------------------------------------------------- personas
export type Look = "suit" | "navy" | "scientist" | "diver" | "pilot" | "cap";
const Person: React.FC<{ look: Look; x: number; y: number; scale?: number; seed?: number }> = ({ look, x, y, scale = 1, seed = 1 }) => {
  const frame = useCurrentFrame();
  const breathe = Math.sin(frame / 18 + seed) * 2;
  const blink = frame % 90 < 3;
  const coat = look === "navy" ? "#1f2e4d" : look === "suit" ? "#33383f" : look === "scientist" ? "#e9e7e0" : look === "diver" ? "#1e2530" : look === "pilot" ? "#6b4a30" : "#7a2e2a";
  const skin = ["#e8b48f", "#d39a72", "#f1c6a2"][seed % 3];
  return (
    <svg width={360 * scale} height={420 * scale} viewBox="0 0 360 420" style={{ position: "absolute", left: x - 180 * scale, top: y - 400 * scale + breathe }}>
      <path d="M40 420 Q40 270 180 260 Q320 270 320 420 Z" fill={coat} stroke={C.ink} strokeWidth={4} />
      {look === "suit" && <path d="M180 262 L150 330 L180 420 L210 330 Z" fill="#f4ecd8" stroke={C.ink} strokeWidth={3} />}
      {look === "suit" && <path d="M180 280 L170 300 L180 360 L190 300 Z" fill={C.red} />}
      {look === "navy" && [0, 1, 2].map((i) => <circle key={i} cx={180} cy={300 + i * 34} r={6} fill="#e7c25a" />)}
      {look === "scientist" && <path d="M180 262 L180 420" stroke={C.ink} strokeWidth={3} />}
      <rect x={160} y={220} width={40} height={50} fill={skin} stroke={C.ink} strokeWidth={4} />
      <ellipse cx={180} cy={170} rx={72} ry={82} fill={skin} stroke={C.ink} strokeWidth={4} />
      {!blink ? (
        <>
          <circle cx={152} cy={170} r={7} fill={C.ink} />
          <circle cx={208} cy={170} r={7} fill={C.ink} />
        </>
      ) : (
        <>
          <line x1={144} y1={170} x2={160} y2={170} stroke={C.ink} strokeWidth={4} />
          <line x1={200} y1={170} x2={216} y2={170} stroke={C.ink} strokeWidth={4} />
        </>
      )}
      <path d="M160 212 Q180 222 200 212" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      {look === "navy" && <path d="M98 120 Q180 60 262 120 L262 132 L98 132 Z" fill="#1f2e4d" stroke={C.ink} strokeWidth={4} />}
      {look === "navy" && <rect x={96} y={128} width={168} height={12} rx={4} fill="#111" />}
      {look === "cap" && <path d="M104 118 Q180 70 256 118 L300 126 L104 130 Z" fill="#4a4f57" stroke={C.ink} strokeWidth={4} />}
      {look === "pilot" && <path d="M106 130 Q180 60 254 130 L254 150 L106 150 Z" fill="#6b4a30" stroke={C.ink} strokeWidth={4} />}
      {look === "pilot" && <rect x={130} y={126} width={100} height={26} rx={12} fill="#9fd4e4" stroke={C.ink} strokeWidth={3} />}
      {(look === "suit" || look === "scientist") && <path d="M108 140 Q120 80 180 84 Q240 80 252 140 Q240 110 180 110 Q120 110 108 140 Z" fill={look === "scientist" ? "#d9d4c7" : "#5a4636"} stroke={C.ink} strokeWidth={4} />}
      {look === "scientist" && <path d="M120 150 L240 150" stroke={C.ink} strokeWidth={0} />}
      {look === "diver" && <rect x={120} y={140} width={120} height={50} rx={18} fill="#9fd4e4" stroke={C.ink} strokeWidth={4} opacity={0.85} />}
      {look === "diver" && <path d="M108 150 Q100 90 180 84 Q260 90 252 150" fill="none" stroke="#1e2530" strokeWidth={14} />}
    </svg>
  );
};

export const ShotPerson: React.FC<P & { look: Look; name: string; role: string; mood?: Mood; place?: "deck" | "office" | "underwater" | "court"; o?: Over; prop?: "papers" | "medal" | "camera" | "book" }> = ({
  dur,
  cam,
  seed,
  look,
  name,
  role,
  mood = "dusk",
  place = "deck",
  o = {},
  prop,
}) => {
  const frame = useCurrentFrame();
  const propP = usePop(Math.round(dur * 0.6), 10);
  const bg =
    place === "underwater" ? (
      <Underwater seabedY={640} seed={seed} />
    ) : place === "office" || place === "court" ? (
      <div style={{ position: "absolute", inset: -80, background: place === "court" ? "linear-gradient(#5a3e2e, #3a281e)" : "linear-gradient(#2f3d4f, #1e2834)" }}>
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 80 + i * 200, top: 80, width: 70, height: 760, background: place === "court" ? "#6d4c38" : "#2a3646", borderLeft: `3px solid ${C.ink}`, borderRight: `3px solid ${C.ink}` }} />
        ))}
        <div style={{ position: "absolute", left: 220 + (seed % 3) * 300, top: 120, width: 240, height: 170, background: "#a9c8d6", border: `4px solid ${C.ink}` }}>
          <Waves top={90} bottom={170} seed={seed} />
        </div>
      </div>
    ) : (
      <Ocean mood={mood} horizon={430} seed={seed} />
    );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        {bg}
        {place === "deck" && <div style={{ position: "absolute", left: -80, right: -80, top: 600, height: 200, background: "#8a6a4a", borderTop: `4px solid ${C.ink}` }} />}
        {place === "deck" && <div style={{ position: "absolute", left: -80, right: -80, top: 560, height: 10, background: "#e9e6dc", borderTop: `3px solid ${C.ink}` }} />}
        <Person look={look} x={820} y={740} scale={1.15} seed={seed} />
        {prop === "papers" && (
          <div style={{ position: "absolute", left: 600, top: 520, width: 150, height: 190, background: "#f4ecd8", border: `3px solid ${C.ink}`, transform: `rotate(-12deg) scale(${propP})` }} />
        )}
        {prop === "medal" && (
          <svg width={90} height={140} style={{ position: "absolute", left: 790, top: 520, transform: `scale(${propP})` }}>
            <path d="M25 0 L45 60 L65 0" fill="#2f6dd9" stroke={C.ink} strokeWidth={3} />
            <polygon points="45,60 58,85 86,88 64,106 72,134 45,118 18,134 26,106 4,88 32,85" fill="#e7c25a" stroke={C.ink} strokeWidth={3} />
          </svg>
        )}
        {prop === "camera" && (
          <svg width={160} height={110} style={{ position: "absolute", left: 600, top: 520, transform: `scale(${propP})` }}>
            <rect x={10} y={20} width={110} height={80} rx={10} fill="#2b2f36" stroke={C.ink} strokeWidth={3} />
            <circle cx={65} cy={60} r={24} fill="#5a6470" stroke={C.ink} strokeWidth={3} />
            <circle cx={140} cy={30} r={6} fill={C.red} opacity={frame % 30 < 15 ? 1 : 0.2} />
          </svg>
        )}
        {prop === "book" && (
          <div style={{ position: "absolute", left: 590, top: 510, width: 170, height: 210, background: "#2f6dd9", border: `4px solid ${C.ink}`, borderRadius: 6, transform: `rotate(-8deg) scale(${propP})`, color: "#fff", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 20, padding: 16 }}>
            LUSITANIA
          </div>
        )}
      </Cam>
      <NameCard name={name} role={role} at={Math.round(dur * 0.22)} x={70} y={520} />
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- foto real pegada
export const ShotPhoto: React.FC<P & { src: string; caption: string; mood?: Mood; o?: Over }> = ({ dur, cam, seed, src, caption, mood = "dusk", o = {} }) => {
  const frame = useCurrentFrame();
  const inP = usePop(0, 14);
  const capP = usePop(Math.round(dur * 0.35), 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={0.5}>
        <Ocean mood={mood} horizon={400} seed={seed} />
      </Cam>
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 330,
          transform: `translate(-50%, -50%) rotate(${-2.5 + (seed % 3) * 2.5 + Math.sin(frame / 40) * 0.6}deg) scale(${(0.8 + 0.2 * inP) * (1 + frame / dur * 0.06)})`,
          background: "#f4f1ea",
          padding: 12,
          boxShadow: "14px 16px 0 rgba(0,0,0,0.3)",
        }}
      >
        <Img src={staticFile(src)} style={{ width: 640, height: 400, objectFit: "cover", filter: "grayscale(0.85) contrast(1.1)", display: "block" }} />
        <div style={{ position: "absolute", left: -18, top: -10, width: 90, height: 30, background: "rgba(230,214,170,0.85)", transform: "rotate(-30deg)" }} />
        <div style={{ position: "absolute", right: -18, top: -10, width: 90, height: 30, background: "rgba(230,214,170,0.85)", transform: "rotate(30deg)" }} />
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 590, textAlign: "center", fontFamily: FONT_FAMILY, opacity: capP, transform: `translateY(${(1 - capP) * 20}px)` }}>
        <span style={{ background: "rgba(20,27,41,0.92)", color: "#fff", fontWeight: 800, fontSize: 26, padding: "8px 26px", borderRadius: 10, letterSpacing: 1 }}>{caption.toUpperCase()}</span>
      </div>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- memorial / corona
export const ShotWreath: React.FC<P & { mood?: Mood; o?: Over; ship?: ShipSpec; flag?: string[] }> = ({ dur, cam, seed, mood = "dusk", o = {}, ship, flag }) => {
  const frame = useCurrentFrame();
  const wP = usePop(3, 14);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={360} waterY={560} seed={seed}>
          <FlatShip spec={ship ?? { kind: (["tug", "research", "warship"] as const)[seed % 3] }} x={300 + frame * 0.5} waterY={445} width={ship ? 300 : 230} seed={seed} />
          {flag && (
            <svg width={120} height={240} style={{ position: "absolute", left: 1000, top: 250 }}>
              <line x1={10} y1={0} x2={10} y2={240} stroke={C.ink} strokeWidth={5} />
              {flag.map((c, i) => (
                <path key={i} d={`M${12 + i * 30} ${8 + Math.sin(frame / 6 + i) * 4} l30 ${Math.sin(frame / 6 + i + 1) * 4 - Math.sin(frame / 6 + i) * 4} l0 60 l-30 0 Z`} fill={c} stroke={C.ink} strokeWidth={2} />
              ))}
            </svg>
          )}
          <svg width={260} height={120} style={{ position: "absolute", left: 640 - 130, top: 520 + Math.sin(frame / 15) * 5, transform: `scale(${wP * 1.5})`, transformOrigin: "50% 50%" }}>
            <ellipse cx={130} cy={60} rx={120} ry={38} fill="#2f6b3a" stroke={C.ink} strokeWidth={4} />
            <ellipse cx={130} cy={58} rx={70} ry={18} fill="#163754" stroke={C.ink} strokeWidth={3} />
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <circle key={i} cx={130 + Math.cos(a) * 95} cy={60 + Math.sin(a) * 28} r={9} fill={i % 2 ? C.red : "#f4ecd8"} stroke={C.ink} strokeWidth={2} />;
            })}
          </svg>
          {Array.from({ length: 10 }).map((_, i) => {
            const t = ((frame + i * 17) % 160) / 160;
            return <div key={i} style={{ position: "absolute", left: 420 + rnd(seed, i) * 440, top: 560 + t * 40, width: 10, height: 6, borderRadius: 4, background: C.red, opacity: 1 - t }} />;
          })}
        </Ocean>
      </Cam>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- línea de tiempo
export const ShotTimeline: React.FC<P & { marks: { year: string; label: string }[]; mood?: Mood; o?: Over }> = ({ dur, cam, seed, marks, mood = "night", o = {} }) => {
  const frame = useCurrentFrame();
  const x0 = 180;
  const x1 = 1100;
  const t = interpolate(frame, [8, dur * 0.8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={0.6}>
        <Ocean mood={mood} horizon={520} seed={seed} />
      </Cam>
      <svg width={1280} height={720} style={{ position: "absolute", inset: 0 }}>
        <line x1={x0} y1={420} x2={x1} y2={420} stroke="#4a5d74" strokeWidth={10} strokeLinecap="round" />
        <line x1={x0} y1={420} x2={x0 + (x1 - x0) * t} y2={420} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
      </svg>
      {marks.map((m, i) => {
        const pos = marks.length === 1 ? 0.5 : i / (marks.length - 1);
        const on = t >= pos - 0.001;
        const p = on ? 1 : 0.35;
        const x = x0 + (x1 - x0) * pos;
        return (
          <div key={i} style={{ position: "absolute", left: x, top: 420, fontFamily: FONT_FAMILY, transform: "translate(-50%, -50%)" }}>
            <div style={{ width: 34, height: 34, borderRadius: 20, background: on ? C.red : "#4a5d74", border: "5px solid #fff", margin: "0 auto", transform: `scale(${on ? 1.1 : 0.8})` }} />
            <div style={{ position: "absolute", left: "50%", top: i % 2 === 0 ? -110 : 40, transform: "translateX(-50%)", textAlign: "center", opacity: p, whiteSpace: "nowrap" }}>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 30 }}>{m.year}</div>
              <div style={{ color: "#bcd0dc", fontWeight: 700, fontSize: 18, letterSpacing: 1.5 }}>{m.label.toUpperCase()}</div>
            </div>
          </div>
        );
      })}
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- casco del Utah
export const ShotHullUp: React.FC<P & { mood?: Mood; boat?: boolean; o?: Over; sign?: string; hand?: boolean }> = ({ dur, cam, seed, mood = "day", boat = true, o = {}, sign, hand }) => {
  const frame = useCurrentFrame();
  const boatX = interpolate(frame, [0, dur], [1150, 820]);
  const signP = usePop(Math.round(dur * 0.5), 9);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={340} waterY={470} seed={seed}>
          {/* costa de Ford Island al fondo */}
          <svg width={1280} height={300} style={{ position: "absolute", left: 0, top: 330 }}>
            <path d="M-40 90 Q200 60 420 82 L560 80 L560 92 L-40 92 Z" fill="#5d8a5a" stroke={C.ink} strokeWidth={3} />
            <rect x={140} y={56} width={60} height={30} fill="#d9d4c7" stroke={C.ink} strokeWidth={2} />
            <rect x={300} y={62} width={40} height={24} fill="#d9d4c7" stroke={C.ink} strokeWidth={2} />
          </svg>
          {/* casco volcado asomando, óxido y chapas */}
          <svg width={900} height={260} viewBox="0 0 900 260" style={{ position: "absolute", left: 190, top: 360 + Math.sin(frame / 40) * 1.5 }}>
            <path d="M20 110 Q60 60 200 52 L700 46 Q840 54 880 110 Z" fill="#6e4b3a" stroke={C.ink} strokeWidth={4} />
            {Array.from({ length: 14 }).map((_, i) => (
              <line key={i} x1={80 + i * 56} y1={56} x2={76 + i * 56} y2={108} stroke="#59392b" strokeWidth={3} />
            ))}
            {Array.from({ length: 34 }).map((_, i) => (
              <circle key={`r${i}`} cx={60 + i * 23} cy={70} r={2.5} fill="#3e2a20" />
            ))}
            {Array.from({ length: 9 }).map((_, i) => (
              <ellipse key={`o${i}`} cx={120 + rnd(seed, i) * 680} cy={80 + rnd(seed, i + 3) * 18} rx={18 + rnd(seed, i) * 20} ry={7} fill="#b86b3a" opacity={0.75} />
            ))}
            <rect x={300} y={22} width={14} height={32} fill="#5b3b2d" stroke={C.ink} strokeWidth={3} />
            <rect x={560} y={30} width={10} height={24} fill="#5b3b2d" stroke={C.ink} strokeWidth={3} />
          </svg>
          {boat && (
            <svg width={200} height={90} style={{ position: "absolute", left: boatX, top: 418 + Math.sin(frame / 9) * 4 }}>
              <path d="M10 40 L190 40 L170 70 L30 70 Z" fill="#f4ecd8" stroke={C.ink} strokeWidth={3} />
              <rect x={60} y={14} width={60} height={28} fill="#d9d4c7" stroke={C.ink} strokeWidth={3} />
              <circle cx={140} cy={30} r={9} fill="#e8b48f" stroke={C.ink} strokeWidth={2} />
              {hand && <path d={`M132 36 L${92 - Math.sin(frame / 8) * 6} 52`} stroke="#e8b48f" strokeWidth={8} strokeLinecap="round" />}
            </svg>
          )}
        </Ocean>
      </Cam>
      {sign && (
        <div style={{ position: "absolute", left: 640, top: 200, transform: `translate(-50%, -50%) scale(${signP})`, fontFamily: FONT_FAMILY, textAlign: "center" }}>
          <svg width={130} height={130} viewBox="0 0 130 130">
            <circle cx={65} cy={65} r={56} fill="#fff" stroke={C.red} strokeWidth={14} />
            <line x1={26} y1={104} x2={104} y2={26} stroke={C.red} strokeWidth={14} />
          </svg>
          <div style={{ color: "#fff", fontWeight: 800, fontSize: 24, letterSpacing: 2, textShadow: "0 3px 0 rgba(0,0,0,0.4)" }}>{sign}</div>
        </div>
      )}
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- base militar
export const ShotBase: React.FC<P & { o?: Over }> = ({ dur, cam, seed, o = {} }) => {
  const frame = useCurrentFrame();
  const busX = interpolate(frame, [0, dur], [-260, 900]);
  const gateP = usePop(Math.round(dur * 0.4), 10);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood="day" horizon={300} seed={seed}>
          <div style={{ position: "absolute", left: -80, right: -80, top: 420, height: 400, background: "#7d9a62", borderTop: `4px solid ${C.ink}` }} />
          <div style={{ position: "absolute", left: -80, right: -80, top: 530, height: 70, background: "#4a4f57", borderTop: `3px solid ${C.ink}`, borderBottom: `3px solid ${C.ink}` }} />
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} style={{ position: "absolute", left: 40 + i * 140, top: 562, width: 60, height: 6, background: "#e7c25a" }} />
          ))}
          {/* valla */}
          <svg width={1440} height={140} style={{ position: "absolute", left: -80, top: 380 }}>
            {Array.from({ length: 40 }).map((_, i) => (
              <line key={i} x1={i * 40} y1={10} x2={i * 40} y2={140} stroke={C.ink} strokeWidth={4} />
            ))}
            <line x1={0} y1={20} x2={1440} y2={20} stroke={C.ink} strokeWidth={4} />
            {Array.from({ length: 70 }).map((_, i) => (
              <line key={`d${i}`} x1={i * 22} y1={24} x2={i * 22 + 60} y2={136} stroke="#5a6470" strokeWidth={1.5} />
            ))}
          </svg>
          <svg width={300} height={140} style={{ position: "absolute", left: busX, top: 450 }}>
            <rect x={10} y={10} width={270} height={95} rx={14} fill="#2f6b3a" stroke={C.ink} strokeWidth={4} />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect key={i} x={26 + i * 40} y={26} width={30} height={30} fill="#bfe3ee" stroke={C.ink} strokeWidth={2} />
            ))}
            <circle cx={70} cy={108} r={20} fill="#22262d" stroke={C.ink} strokeWidth={3} />
            <circle cx={220} cy={108} r={20} fill="#22262d" stroke={C.ink} strokeWidth={3} />
          </svg>
        </Ocean>
      </Cam>
      <div style={{ position: "absolute", left: 860, top: 210, transform: `scale(${gateP})`, transformOrigin: "50% 100%", background: "#f4ecd8", border: `5px solid ${C.ink}`, padding: "12px 22px", fontFamily: FONT_FAMILY, textAlign: "center", boxShadow: "8px 8px 0 rgba(0,0,0,0.25)" }}>
        <div style={{ color: C.red, fontWeight: 800, fontSize: 24 }}>ZONA MILITAR</div>
        <div style={{ color: C.ink, fontWeight: 700, fontSize: 18 }}>SOLO PERSONAL AUTORIZADO</div>
      </div>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- explosión submarina
export const ShotBlastUnder: React.FC<P & { o?: Over; town?: boolean }> = ({ dur, cam, seed, o = {}, town }) => {
  const frame = useCurrentFrame();
  const at = Math.round(dur * 0.18);
  const f = frame - at;
  const ring = f > 0 ? f * 22 : 0;
  const shake = f > 0 && f < 20 ? Math.sin(f * 2.5) * (20 - f) * 0.8 : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden", transform: `translate(${shake}px, ${shake * 0.6}px)` }}>
      <Cam kind={cam} dur={dur}>
        {town ? (
          <Ocean mood="day" horizon={330} waterY={520} seed={seed}>
            <svg width={700} height={300} style={{ position: "absolute", left: -20, top: 250 }}>
              <path d="M0 300 L0 120 Q120 90 260 110 L420 140 L480 300 Z" fill="#e8e1c9" stroke={C.ink} strokeWidth={4} />
              {Array.from({ length: 9 }).map((_, i) => (
                <g key={i} transform={`translate(${30 + i * 42},${70 + (i % 3) * 8}) rotate(${f > 0 && f < 24 ? Math.sin(f + i) * 6 : 0})`}>
                  <rect width={34} height={40} fill={["#d9d4c7", "#c9a27a", "#e9e6dc"][i % 3]} stroke={C.ink} strokeWidth={2.5} />
                  <path d="M-4 0 L17 -18 L38 0 Z" fill={C.red} stroke={C.ink} strokeWidth={2.5} />
                </g>
              ))}
            </svg>
            {f > 0 && (
              <svg width={300} height={420} style={{ position: "absolute", left: 820, top: 520 - Math.min(380, f * 30) }}>
                <path d={`M150 0 Q210 ${Math.min(380, f * 30) * 0.5} 260 420 L40 420 Q90 ${Math.min(380, f * 30) * 0.5} 150 0 Z`} fill="#eef4f7" stroke={C.ink} strokeWidth={3} opacity={Math.max(0, 1 - f / 60)} />
              </svg>
            )}
          </Ocean>
        ) : (
          <Underwater seabedY={600} seed={seed} deep={0.3}>
            <SeabedWreck kind="cargo" x={640} y={610} width={760} seed={seed} broken={f > 0} />
            {f > 0 && (
              <>
                <div style={{ position: "absolute", left: 640 - ring, top: 520 - ring, width: ring * 2, height: ring * 2, borderRadius: "50%", border: `${Math.max(2, 14 - f / 4)}px solid rgba(255,240,200,${Math.max(0, 0.9 - f / 50)})` }} />
                <Blast x={640} y={540} at={at} size={1.8} />
                {/* nube de sedimento y restos que siguen en el agua tras la explosión */}
                {Array.from({ length: 14 }).map((_, i) => (
                  <div
                    key={`c${i}`}
                    style={{
                      position: "absolute",
                      left: 640 + Math.cos(i * 0.9) * (40 + f * (1.2 + (i % 3) * 0.5)) - 60,
                      top: 520 - Math.abs(Math.sin(i * 1.3)) * (20 + f * 1.4) - 40,
                      width: 120 + (i % 4) * 30,
                      height: 90 + (i % 3) * 25,
                      borderRadius: "50%",
                      background: "rgba(176,150,110,0.55)",
                      opacity: Math.max(0, 0.9 - f / 260),
                    }}
                  />
                ))}
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={`d${i}`}
                    style={{
                      position: "absolute",
                      left: 640 + Math.cos(i * 2.1) * f * (3 + (i % 3)),
                      top: 520 - Math.sin(i * 1.7 + 0.5) * f * 3 + f * f * 0.01,
                      width: 18,
                      height: 9,
                      background: "#5b3b2d",
                      border: "2px solid #1b1d22",
                      transform: `rotate(${f * (6 + i)}deg)`,
                    }}
                  />
                ))}
                <Bubbles x={600} y={520} seed={seed} n={14} />
                <Bubbles x={700} y={520} seed={seed + 1} n={14} />
              </>
            )}
          </Underwater>
        )}
      </Cam>
      {f > 0 && f < 5 && <AbsoluteFill style={{ background: "#fff6dd", opacity: 0.7 }} />}
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- saqueo
export const ShotLoot: React.FC<P & { o?: Over }> = ({ dur, cam, seed, o = {} }) => {
  const frame = useCurrentFrame();
  const lift = interpolate(frame, [dur * 0.25, dur * 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood="night" horizon={300} waterY={420} seed={seed}>
          <svg width={600} height={420} style={{ position: "absolute", left: 300, top: 120 }}>
            <path d="M20 290 L560 290 L530 340 L50 340 Z" fill="#3a3f46" stroke={C.ink} strokeWidth={4} />
            <rect x={60} y={240} width={120} height={50} fill="#5a6470" stroke={C.ink} strokeWidth={3} />
            <line x1={300} y1={290} x2={420} y2={40} stroke="#e7a93b" strokeWidth={12} />
            <line x1={420} y1={40} x2={440} y2={40 + 130 + lift * -60} stroke={C.ink} strokeWidth={3} />
            <circle cx={120} cy={262} r={8} fill="#ffd977" opacity={0.6 + 0.4 * Math.sin(frame / 4)} />
          </svg>
          {/* hélice de bronce subiendo del agua */}
          <svg width={160} height={160} style={{ position: "absolute", left: 670, top: 520 - lift * 200 }}>
            <g transform={`translate(80,80) rotate(${frame * 2})`}>
              {[0, 120, 240].map((a) => (
                <ellipse key={a} cx={0} cy={-36} rx={18} ry={38} fill="#c08a3e" stroke={C.ink} strokeWidth={3} transform={`rotate(${a})`} />
              ))}
              <circle r={14} fill="#8a5a2a" stroke={C.ink} strokeWidth={3} />
            </g>
          </svg>
          <svg width={240} height={60} style={{ position: "absolute", left: 120 + frame * 1.2, top: 395 + Math.sin(frame / 8) * 3 }}>
            <path d="M6 20 L230 20 L210 50 L26 50 Z" fill="#5a6470" stroke={C.ink} strokeWidth={3} />
            {[0, 1, 2].map((i) => (
              <rect key={i} x={40 + i * 50} y={4} width={36} height={18} fill="#8a6a3d" stroke={C.ink} strokeWidth={2} />
            ))}
          </svg>
        </Ocean>
      </Cam>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- garra de la CIA
export const ShotClaw: React.FC<P & { o?: Over }> = ({ dur, cam, seed, o = {} }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, dur], [0, 1], { easing: Easing.inOut(Easing.sin) });
  const clawY = 260 + t * 330;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <div style={{ position: "absolute", inset: -80, background: "linear-gradient(#0c1829 0%, #1a2f4d 22%, #1c4b66 24%, #0a2431 70%, #040e14 100%)" }} />
        <Waves top={250} bottom={330} seed={seed} />
        <svg width={760} height={260} style={{ position: "absolute", left: 260, top: 40 + Math.sin(frame / 20) * 3 }}>
          <path d="M10 170 L740 170 L700 220 L50 220 Z" fill="#e9e6dc" stroke={C.ink} strokeWidth={4} />
          <rect x={330} y={10} width={20} height={160} fill="#8a929c" stroke={C.ink} strokeWidth={3} />
          <rect x={410} y={10} width={20} height={160} fill="#8a929c" stroke={C.ink} strokeWidth={3} />
          <path d="M330 10 L430 10 L380 -30 Z" fill="#8a929c" stroke={C.ink} strokeWidth={3} />
          {Array.from({ length: 8 }).map((_, i) => (
            <line key={i} x1={330} y1={20 + i * 20} x2={430} y2={30 + i * 20} stroke={C.ink} strokeWidth={2} />
          ))}
          <rect x={560} y={110} width={120} height={60} fill="#d9d4c7" stroke={C.ink} strokeWidth={3} />
        </svg>
        <div style={{ position: "absolute", left: 636, top: 260, width: 8, height: clawY - 260, background: "#5a6470" }} />
        <svg width={260} height={140} style={{ position: "absolute", left: 510, top: clawY }}>
          <rect x={60} y={0} width={140} height={30} fill="#5a6470" stroke={C.ink} strokeWidth={3} />
          {[70, 110, 150, 190].map((x) => (
            <path key={x} d={`M${x} 30 L${x - 10} 100 L${x + 6} 120`} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
          ))}
        </svg>
        <Submarine x={640} y={700} width={380} color="#4f5862" />
        <Seabed y={780} seed={seed} />
      </Cam>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- misterio
export const ShotQuestion: React.FC<P & { o?: Over; reveal?: boolean; mood?: Mood }> = ({ dur, cam, seed, o = {}, reveal, mood = "night" }) => {
  const frame = useCurrentFrame();
  const qP = usePop(Math.round(dur * 0.35), 9);
  const light = reveal ? interpolate(frame, [dur * 0.3, dur * 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={430} seed={seed} />
        <div style={{ position: "absolute", left: 640 - 260, top: 0, width: 520, height: 720, background: "linear-gradient(rgba(255,244,194,0.28), rgba(255,244,194,0.02))", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)" }} />
        <svg width={300} height={420} viewBox="0 0 360 420" style={{ position: "absolute", left: 490, top: 300, filter: `brightness(${0.12 + light * 0.88})` }}>
          <path d="M40 420 Q40 270 180 260 Q320 270 320 420 Z" fill="#e9e7e0" stroke={C.ink} strokeWidth={4} />
          <rect x={160} y={220} width={40} height={50} fill="#e8b48f" stroke={C.ink} strokeWidth={4} />
          <ellipse cx={180} cy={170} rx={72} ry={82} fill="#e8b48f" stroke={C.ink} strokeWidth={4} />
          <path d="M108 140 Q120 80 180 84 Q240 80 252 140 Q240 110 180 110 Q120 110 108 140 Z" fill="#d9d4c7" stroke={C.ink} strokeWidth={4} />
          <circle cx={152} cy={170} r={7} fill={C.ink} />
          <circle cx={208} cy={170} r={7} fill={C.ink} />
        </svg>
      </Cam>
      {!reveal && (
        <div style={{ position: "absolute", left: 640, top: 300, transform: `translate(-50%,-50%) scale(${qP}) rotate(${Math.sin(frame / 10) * 5}deg)`, fontFamily: FONT_FAMILY, color: "#ffd977", fontWeight: 800, fontSize: 150, textShadow: "0 8px 0 rgba(0,0,0,0.4)" }}>
          ?
        </div>
      )}
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- niveles
export const ShotLevels: React.FC<P & { highlight?: number; upTo?: number; o?: Over }> = ({ dur, cam, seed, highlight = 0, upTo = 0, o = {} }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={0.6}>
        <Underwater seabedY={660} seed={seed} />
      </Cam>
      <div style={{ position: "absolute", left: 0, right: 0, top: 210, display: "flex", justifyContent: "center", gap: 22 }}>
        {LEVELS.map((lv, i) => {
          const p = usePop(4 + i * 6, 12);
          const hl = highlight === lv.n;
          const open = lv.n <= upTo;
          return (
            <div
              key={lv.n}
              style={{
                width: 170,
                height: 230,
                borderRadius: 18,
                background: hl ? lv.color : "rgba(20,27,41,0.92)",
                border: `4px solid ${hl ? "#fff" : lv.color}`,
                transform: `translateY(${(1 - p) * 60 + (hl ? -18 + Math.sin(frame / 8) * 4 : 0)}px) scale(${hl ? 1.1 : 1})`,
                opacity: p,
                fontFamily: FONT_FAMILY,
                textAlign: "center",
                paddingTop: 22,
                boxShadow: hl ? `0 0 40px ${lv.color}` : "0 8px 0 rgba(0,0,0,0.3)",
              }}
            >
              <svg width={60} height={60} viewBox="0 0 24 24">
                <path d={open ? "M8 10V7a4 4 0 0 1 8-.5" : "M8 10V7a4 4 0 0 1 8 0v3"} stroke={hl ? C.ink : lv.color} strokeWidth={2.4} fill="none" />
                <rect x={5} y={10} width={14} height={11} rx={2.5} fill={hl ? C.ink : lv.color} />
              </svg>
              <div style={{ color: hl ? C.ink : "#fff", fontWeight: 800, fontSize: 24, marginTop: 8 }}>NIVEL {lv.n}</div>
              <div style={{ color: hl ? C.ink : lv.color, fontWeight: 800, fontSize: 17, letterSpacing: 1, marginTop: 6, padding: "0 8px" }}>{lv.tag}</div>
            </div>
          );
        })}
      </div>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- clip real de buceo (Flow)
export const ShotDiveClip: React.FC<P & { src: string; o?: Over }> = ({ dur, o = {}, src }) => {
  const vertical = src === "dive_ascend.mp4";
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      {vertical && <OffthreadVideo src={staticFile(src)} muted style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: "blur(30px) brightness(0.55)", transform: "scale(1.15)" }} />}
      <OffthreadVideo src={staticFile(src)} muted style={vertical ? { position: "absolute", left: "50%", height: "100%", transform: "translateX(-50%)" } : { width: "100%", height: "100%", objectFit: "cover" }} />
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- comentarios / suscripción
export const ShotComments: React.FC<P & { o?: Over; items: string[] }> = ({ dur, cam, seed, o = {}, items }) => (
  <AbsoluteFill style={{ overflow: "hidden" }}>
    <Cam kind={cam} dur={dur}>
      <Ocean mood="dusk" horizon={420} seed={seed} />
    </Cam>
    {items.map((it, i) => {
      const p = usePop(8 + i * Math.round(dur / (items.length + 1)), 12);
      return (
        <div
          key={i}
          style={{
            position: "absolute",
            left: 200 + (i % 2) * 360,
            top: 170 + i * 120,
            transform: `scale(${p})`,
            transformOrigin: "0 50%",
            display: "flex",
            gap: 14,
            alignItems: "center",
            background: "#fff",
            borderRadius: 16,
            padding: "14px 22px",
            border: `3px solid ${C.ink}`,
            fontFamily: FONT_FAMILY,
            boxShadow: "8px 8px 0 rgba(0,0,0,0.25)",
          }}
        >
          <div style={{ width: 40, height: 40, borderRadius: 20, background: ["#2f6dd9", "#d9392f", "#e7a93b", "#2f8a4a"][i % 4] }} />
          <div style={{ color: C.ink, fontWeight: 800, fontSize: 21 }}>{it}</div>
        </div>
      );
    })}
    <Overlays o={o} dur={dur} />
  </AbsoluteFill>
);

export const ShotSubscribe: React.FC<P & { o?: Over; mood?: Mood; ship?: ShipSpec }> = ({ dur, cam, seed, o = {}, mood = "night", ship = { kind: "liner", funnels: 4 } }) => {
  const frame = useCurrentFrame();
  const p = usePop(3, 9);
  const bell = usePop(Math.round(dur * 0.3), 7);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={420} waterY={560} seed={seed}>
          <FlatShip spec={ship} x={300 + frame * 1.2} waterY={560} width={420} seed={seed} />
        </Ocean>
      </Cam>
      <div style={{ position: "absolute", left: 640, top: 250, transform: `translate(-50%,-50%) scale(${p})`, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ background: "#e02b20", color: "#fff", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 38, padding: "16px 44px", borderRadius: 14, boxShadow: "0 8px 0 rgba(0,0,0,0.3)" }}>SUSCRÍBETE</div>
        <svg width={90} height={90} viewBox="0 0 24 24" style={{ transform: `scale(${bell}) rotate(${Math.sin(frame / 2.5) * 18 * bell}deg)` }}>
          <path d="M12 3a6 6 0 0 0-6 6v4l-2 3h16l-2-3V9a6 6 0 0 0-6-6z" fill="#fff" stroke={C.ink} strokeWidth={1.2} />
          <circle cx={12} cy={19.5} r={2} fill="#fff" stroke={C.ink} strokeWidth={1} />
        </svg>
      </div>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- mapa
export const ShotMap: React.FC<P & { wreck: string; index: number; label: string; level: number; view?: "wide" | "zoom"; secret?: boolean; depth?: string; o?: Over }> = ({
  dur,
  wreck,
  index,
  label,
  level,
  view,
  secret,
  depth,
  o = {},
}) => (
  <AbsoluteFill>
    <RefMap wreck={wreck} index={index} total={13} label={label} levelColor={LEVELS[level - 1].color} dur={dur} view={view} secret={secret} depth={depth} />
    <Overlays o={o} dur={dur} />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- cifra sobre escena
export const ShotNumber: React.FC<P & { value: string; label: string; mood?: Mood; under?: boolean; ship?: ShipSpec; o?: Over }> = ({ dur, cam, seed, value, label, mood = "night", under, ship, o = {} }) => {
  const frame = useCurrentFrame();
  const p = usePop(3, 10);
  const l = usePop(Math.round(dur * 0.4), 12);
  const scene = under ? (
    <Underwater seabedY={600} seed={seed} deep={0.4}>
      <SeabedWreck kind="liner" x={640} y={610} width={900} seed={seed} />
    </Underwater>
  ) : (
    <Ocean mood={mood} horizon={400} waterY={560} seed={seed}>
      <FlatShip spec={ship ?? { kind: (["warship", "cargo", "liner", "research"] as const)[seed % 4] }} x={(ship ? 640 : 380) + frame * 0.6} waterY={560} width={ship ? 460 : 380} seed={seed} lights={!ship} />
    </Ocean>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>{scene}</Cam>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 35%, rgba(0,0,0,0) 0%, rgba(0,0,0,0.35) 70%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 120, textAlign: "center", fontFamily: FONT_FAMILY }}>
        <div style={{ color: "#fff", fontWeight: 800, fontSize: 54, lineHeight: 1, transform: `scale(${0.6 + 0.4 * p})`, opacity: p, textShadow: "0 8px 0 rgba(0,0,0,0.4)" }}>{value}</div>
        <div style={{ display: "inline-block", marginTop: 18, background: C.red, border: `3px solid ${C.redEdge}`, color: "#fff", fontWeight: 800, fontSize: 20, padding: "6px 24px", borderRadius: 999, transform: `scale(${l})` }}>{label.toUpperCase()}</div>
      </div>
      <Overlays o={o} dur={dur} />
    </AbsoluteFill>
  );
};

export const ShotRain: React.FC = () => <Rain />;
