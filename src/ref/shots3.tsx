import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BigText, C, Cam, CamKind, NameCard, Pill, Stamp, rnd, usePop } from "./base";
import { FlatShip, Mood, Ocean, ShipSpec } from "./ocean";
import { SeabedWreck, Underwater, WreckKind } from "./under";
import { FONT_FAMILY, LEVELS } from "../theme";
import type { Over } from "./shots";

type P = { dur: number; cam: CamKind; seed: number };

const Ov: React.FC<{ o: Over; dur: number }> = ({ o, dur }) => {
  const a = Math.round(Math.min(dur * 0.18, 18));
  const b = Math.round(dur * 0.42);
  const c = Math.round(dur * 0.62);
  return (
    <>
      {o.text && <BigText text={o.text} sub={o.sub} at={a} top={Math.max(o.textTop ?? 140, 130)} size={o.textSize ?? 46} />}
      {o.pill && <Pill text={o.pill} color={o.pillColor ?? "blue"} at={o.text ? b : a} y={o.pillY ?? (o.text ? 300 : 150)} />}
      {o.pill2 && <Pill text={o.pill2} color={o.pill2Color ?? "red"} at={c} y={(o.pillY ?? (o.text ? 300 : 150)) + 70} />}
      {o.name && <NameCard name={o.name} role={o.role ?? ""} at={b} />}
      {o.stamp && <Stamp text={o.stamp} at={c} x={640} y={430} color={o.stampColor ?? C.red} />}
    </>
  );
};

const Label: React.FC<{ text: string; at?: number; bottom?: number }> = ({ text, at = 10, bottom = 46 }) => {
  const p = usePop(at, 12);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom, textAlign: "center", opacity: p, transform: `translateY(${(1 - p) * 24}px)` }}>
      <span style={{ background: "rgba(20,27,41,0.94)", color: "#fff", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 24, padding: "8px 24px", borderRadius: 8, letterSpacing: 1 }}>{text.toUpperCase()}</span>
    </div>
  );
};

const GridBg: React.FC = () => (
  <svg width={1440} height={880} style={{ position: "absolute", left: -80, top: -80 }}>
    <rect width={1440} height={880} fill="#121c2a" />
    {Array.from({ length: 30 }).map((_, i) => (
      <line key={i} x1={i * 60} y1={0} x2={i * 60} y2={880} stroke="#1a2738" strokeWidth={2} />
    ))}
    {Array.from({ length: 16 }).map((_, i) => (
      <line key={`h${i}`} x1={0} y1={i * 60} x2={1440} y2={i * 60} stroke="#1a2738" strokeWidth={2} />
    ))}
  </svg>
);

// Caja fuerte del nivel: "NIVEL 3 /6" + rueda girando que se abre.
export const ShotVault: React.FC<P & { level: number; caption: string }> = ({ dur, cam, seed, level, caption }) => {
  const frame = useCurrentFrame();
  const lv = LEVELS[level - 1];
  const rot = interpolate(frame, [0, dur * 0.7], [0, 300], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
  const open = interpolate(frame, [dur * 0.7, dur * 0.85], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const tP = usePop(2, 11);
  const cP = usePop(Math.round(dur * 0.35), 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={0.4}>
        <GridBg />
        <div style={{ position: "absolute", left: 640, top: 360, width: 900, height: 900, marginLeft: -450, marginTop: -450, borderRadius: 450, background: `radial-gradient(${lv.color}22, transparent 60%)` }} />
        <svg width={300} height={300} style={{ position: "absolute", left: 490, top: 190, transform: `scale(${1 + open * 0.08})` }}>
          <circle cx={150} cy={150} r={140} fill="#3a4658" stroke={C.ink} strokeWidth={6} />
          <circle cx={150} cy={150} r={118} fill="#4f5d72" stroke="#2a3446" strokeWidth={4} />
          {Array.from({ length: 12 }).map((_, i) => {
            const a = (i / 12) * Math.PI * 2;
            return <circle key={i} cx={150 + Math.cos(a) * 128} cy={150 + Math.sin(a) * 128} r={5} fill="#9aa7b8" />;
          })}
          <g transform={`rotate(${rot} 150 150)`}>
            {[0, 60, 120].map((a) => (
              <rect key={a} x={142} y={58} width={16} height={184} rx={8} fill="#c9d2de" stroke={C.ink} strokeWidth={3} transform={`rotate(${a} 150 150)`} />
            ))}
            <circle cx={150} cy={150} r={34} fill={lv.color} stroke={C.ink} strokeWidth={4} />
          </g>
          <rect x={270} y={136} width={22} height={28} rx={4} fill={open > 0.5 ? "#3fbf6a" : "#2a3446"} stroke={C.ink} strokeWidth={3} />
        </svg>
      </Cam>
      <div style={{ position: "absolute", left: 0, right: 0, top: 70, textAlign: "center", transform: `scale(${tP})` }}>
        <span style={{ display: "inline-block", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 46, color: "#fff", padding: "6px 26px", border: `4px solid ${lv.color}`, borderRadius: 12, background: "rgba(14,20,30,0.9)" }}>
          NIVEL {level}
          <span style={{ fontSize: 22, color: "#8b96a3" }}> /6</span>
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 90, textAlign: "center", opacity: cP, transform: `translateY(${(1 - cP) * 20}px)`, fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 40, color: lv.color, letterSpacing: 1 }}>
        {caption.toUpperCase()}
      </div>
    </AbsoluteFill>
  );
};

// Silueta y tarta de propiedad que se llena.
export const ShotPie: React.FC<P & { to: number; label: string; o?: Over }> = ({ dur, cam, seed, to, label, o = {} }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [8, dur * 0.6], [0, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const a = v * Math.PI * 2;
  const end = [Math.sin(a) * 120, -Math.cos(a) * 120];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <div style={{ position: "absolute", inset: -80, background: "radial-gradient(#22324a, #0f1724 70%)" }} />
        <svg width={260} height={420} style={{ position: "absolute", left: 230, top: 210 }}>
          <circle cx={130} cy={70} r={52} fill="#0b1018" />
          <path d="M30 420 Q30 150 130 140 Q230 150 230 420 Z" fill="#0b1018" />
        </svg>
        <svg width={300} height={300} style={{ position: "absolute", left: 640, top: 180 }}>
          <circle cx={150} cy={150} r={120} fill="#2a3446" stroke="#5d6b80" strokeWidth={3} />
          {v >= 0.999 ? (
            <circle cx={150} cy={150} r={120} fill="#f0c93a" />
          ) : (
            <path d={`M150 150 L150 30 A120 120 0 ${v > 0.5 ? 1 : 0} 1 ${150 + end[0]} ${150 + end[1]} Z`} fill="#f0c93a" />
          )}
          <text x={150} y={164} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={42} fill={C.ink}>
            {Math.round(v * 100)}%
          </text>
        </svg>
      </Cam>
      <Label text={label} at={Math.round(dur * 0.45)} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

const Person: React.FC<{ x: number; y: number; coat: string; skin: string; hat?: "cap" | "navy" | "none"; seed: number; s?: number }> = ({ x, y, coat, skin, hat = "none", seed, s = 1 }) => {
  const frame = useCurrentFrame();
  const b = Math.sin(frame / 14 + seed) * 2;
  return (
    <svg width={70 * s} height={190 * s} viewBox="0 0 70 190" style={{ position: "absolute", left: x - 35 * s, top: y - 190 * s + b }}>
      <rect x={18} y={120} width={14} height={68} fill="#22283a" stroke={C.ink} strokeWidth={2} />
      <rect x={38} y={120} width={14} height={68} fill="#22283a" stroke={C.ink} strokeWidth={2} />
      <rect x={12} y={60} width={46} height={66} rx={10} fill={coat} stroke={C.ink} strokeWidth={3} />
      <circle cx={35} cy={38} r={20} fill={skin} stroke={C.ink} strokeWidth={3} />
      <circle cx={28} cy={38} r={2.5} fill={C.ink} />
      <circle cx={42} cy={38} r={2.5} fill={C.ink} />
      {hat === "cap" && <path d="M14 30 Q35 6 56 30 Z" fill="#eeeae0" stroke={C.ink} strokeWidth={3} />}
      {hat === "navy" && <rect x={14} y={14} width={42} height={12} rx={3} fill="#1d2a44" stroke={C.ink} strokeWidth={3} />}
    </svg>
  );
};

// Fila de personas en la orilla (familias, guardias, comunidad).
export const ShotCrowd: React.FC<P & { label: string; mood?: Mood; kind?: "families" | "guards"; o?: Over }> = ({ dur, cam, seed, label, mood = "dusk", kind = "families", o = {} }) => {
  const coats = kind === "guards" ? ["#1d2a44", "#b8322a", "#1d2a44", "#b8322a", "#1d2a44"] : ["#3d4f7a", "#6b8a3a", "#a8452f", "#e7a93b", "#5a6470"];
  const skins = ["#e8b48f", "#a06a48", "#f1c6a2", "#7a4a30", "#d39a72"];
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={430} seed={seed} />
        <div style={{ position: "absolute", left: -80, right: -80, top: 560, bottom: -80, background: "#c8a066", borderTop: `4px solid ${C.ink}` }} />
        {coats.map((c, i) => {
          const p = usePop(4 + i * 5, 12);
          return (
            <div key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * 30}px)` }}>
              <Person x={400 + i * 120} y={600} coat={c} skin={skins[(i + seed) % 5]} hat={kind === "guards" ? "navy" : i === 2 ? "cap" : "none"} seed={seed + i} s={1.1} />
            </div>
          );
        })}
      </Cam>
      <Label text={label} at={Math.round(dur * 0.4)} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Barco emitiendo llamadas de socorro (anillos de radio) y el operador.
export const ShotRadio: React.FC<P & { ship: ShipSpec; label: string; bubble?: string; mood?: Mood; o?: Over }> = ({ dur, cam, seed, ship, label, bubble, mood = "night", o = {} }) => {
  const frame = useCurrentFrame();
  const bP = usePop(Math.round(dur * 0.45), 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={470} seed={seed} />
        <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
          {[0, 1, 2, 3].map((i) => {
            const r = ((frame * 3 + i * 90) % 360) + 20;
            return <circle key={i} cx={560} cy={330} r={r} fill="none" stroke="#e8f4f8" strokeWidth={3} opacity={Math.max(0, 1 - r / 380)} />;
          })}
        </svg>
        <FlatShip spec={ship} x={560} waterY={472} width={560} seed={seed} />
      </Cam>
      {bubble && (
        <div style={{ position: "absolute", right: 90, top: 170, transform: `scale(${bP})`, transformOrigin: "0% 100%", background: "#fff", border: `4px solid ${C.ink}`, borderRadius: 26, padding: "16px 26px", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 30, color: C.ink, maxWidth: 380, textAlign: "center" }}>
          {bubble.toUpperCase()}
        </div>
      )}
      <Label text={label} at={Math.round(dur * 0.25)} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Comparación de tamaño: el barco con flecha de medida y una casa al lado.
export const ShotSize: React.FC<P & { ship: ShipSpec; value: string; label: string; mood?: Mood; o?: Over }> = ({ dur, cam, seed, ship, value, label, mood = "day", o = {} }) => {
  const frame = useCurrentFrame();
  const m = interpolate(frame, [10, dur * 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={430} seed={seed} />
        <FlatShip spec={ship} x={700} waterY={480} width={760} seed={seed} />
        <svg width={120} height={110} style={{ position: "absolute", left: 120, top: 380 }}>
          <path d="M10 50 L60 10 L110 50 Z" fill="#c8302a" stroke={C.ink} strokeWidth={3} />
          <rect x={20} y={50} width={80} height={56} fill="#f0e2bf" stroke={C.ink} strokeWidth={3} />
          <rect x={50} y={70} width={20} height={36} fill="#6b4a30" />
        </svg>
        <svg width={1280} height={120} style={{ position: "absolute", left: 0, top: 140 }}>
          <line x1={320} y1={60} x2={320 + 760 * m} y2={60} stroke="#f0c93a" strokeWidth={5} />
          <line x1={320} y1={40} x2={320} y2={80} stroke="#f0c93a" strokeWidth={5} />
          {m > 0.98 && <line x1={1080} y1={40} x2={1080} y2={80} stroke="#f0c93a" strokeWidth={5} />}
          <text x={700} y={38} textAnchor="middle" fontFamily={FONT_FAMILY} fontWeight={800} fontSize={38} fill="#f0c93a" opacity={m}>
            {value}
          </text>
        </svg>
      </Cam>
      <Label text={label} at={Math.round(dur * 0.5)} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Barco con grúa bajando un robot / subiendo un objeto.
export const ShotCrane: React.FC<P & { label: string; lift?: boolean; o?: Over; wreck?: WreckKind }> = ({ dur, cam, seed, label, lift, o = {}, wreck = "liner" }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, dur], lift ? [1, 0.15] : [0.1, 1], { easing: Easing.inOut(Easing.quad) });
  const hookY = 320 + t * 300;
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={0.6}>
        <div style={{ position: "absolute", inset: -80, background: "linear-gradient(#0f2030 0%, #183a52 32%, #0e2a3c 33%, #061620 100%)" }} />
        <FlatShip spec={{ kind: "research", hull: "#e8e4da" }} x={760} waterY={258} width={380} seed={seed} />
        <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d="M700 230 L580 120 L560 130" stroke="#e7a93b" strokeWidth={10} fill="none" />
          <line x1={566} y1={128} x2={566} y2={hookY} stroke="#d8dde3" strokeWidth={3} />
          <path d={`M566 ${hookY} L760 720 L380 720 Z`} fill="#fff4c2" opacity={0.08} />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, top: 560, height: 200 }}>
          <SeabedWreck kind={wreck} x={760} y={140} width={700} seed={seed} />
        </div>
        <svg width={90} height={60} style={{ position: "absolute", left: 521, top: hookY }}>
          {lift ? (
            <path d="M15 50 Q15 6 45 4 Q75 6 75 50 Z" fill="#c08a3e" stroke={C.ink} strokeWidth={3} />
          ) : (
            <>
              <rect x={5} y={8} width={80} height={40} rx={6} fill="#e7a93b" stroke={C.ink} strokeWidth={3} />
              <circle cx={78} cy={28} r={8} fill="#fff4c2" stroke={C.ink} strokeWidth={2} />
            </>
          )}
        </svg>
      </Cam>
      <Label text={label} at={Math.round(dur * 0.3)} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Multa: documento + fajos de billetes que se apilan.
export const ShotMoney: React.FC<P & { amount: string; o?: Over }> = ({ dur, cam, seed, amount, o = {} }) => {
  const frame = useCurrentFrame();
  const n = Math.min(9, Math.floor(interpolate(frame, [10, dur * 0.6], [0, 9.9], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })));
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <div style={{ position: "absolute", inset: -80, background: "linear-gradient(#6b4a36, #4a3326)" }} />
        <div style={{ position: "absolute", left: 300, top: 170, width: 300, height: 380, background: "#f4efe2", border: `3px solid ${C.ink}`, transform: "rotate(-4deg)", padding: 24, fontFamily: FONT_FAMILY }}>
          <div style={{ fontWeight: 800, fontSize: 30, color: C.ink, textAlign: "center" }}>MULTA</div>
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} style={{ height: 8, background: "#c9c0ab", margin: "18px 0", width: `${60 + rnd(seed, i) * 40}%` }} />
          ))}
        </div>
        {Array.from({ length: n }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 760 + (i % 3) * 8, top: 520 - i * 30, width: 220, height: 34, background: "#5fa86a", border: `3px solid ${C.ink}`, borderRadius: 4 }}>
            <div style={{ position: "absolute", left: 90, top: 0, width: 40, height: 28, background: "#e7c25a" }} />
          </div>
        ))}
      </Cam>
      <div style={{ position: "absolute", left: 0, right: 0, top: 110, textAlign: "center" }}>
        <span style={{ background: "#e7a93b", color: C.ink, fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 34, padding: "6px 22px", borderRadius: 8, border: `3px solid ${C.ink}` }}>{amount.toUpperCase()}</span>
      </div>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Vista con prismáticos: un barco vigila el sitio.
export const ShotBinocular: React.FC<P & { ship: ShipSpec; label: string; buoy?: boolean; o?: Over }> = ({ dur, cam, seed, ship, label, buoy = true, o = {} }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, dur], [520, 760]);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0a0f16" }}>
      <div style={{ position: "absolute", inset: 0, clipPath: "url(#bino)" }}>
        <Cam kind={cam} dur={dur}>
          <Ocean mood="day" horizon={380} seed={seed} />
          <FlatShip spec={ship} x={x} waterY={400} width={300} seed={seed} />
          {buoy && (
            <svg width={60} height={90} style={{ position: "absolute", left: 640, top: 380 + Math.sin(frame / 8) * 5 }}>
              <path d="M10 70 L30 10 L50 70 Z" fill="#2f8a4a" stroke={C.ink} strokeWidth={3} />
              <rect x={6} y={66} width={48} height={14} fill="#c8302a" stroke={C.ink} strokeWidth={3} />
            </svg>
          )}
        </Cam>
      </div>
      <svg width={0} height={0}>
        <clipPath id="bino">
          <circle cx={470} cy={360} r={260} />
          <circle cx={810} cy={360} r={260} />
        </clipPath>
      </svg>
      <Label text={label} at={Math.round(dur * 0.35)} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Boya que marca el lugar exacto del pecio.
export const ShotBuoy: React.FC<P & { label: string; mood?: Mood; wreck?: WreckKind; o?: Over }> = ({ dur, cam, seed, label, mood = "dusk", wreck = "warship", o = {} }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood={mood} horizon={330} seed={seed} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 540, height: 200, opacity: 0.55 }}>
          <SeabedWreck kind={wreck} x={640} y={150} width={760} seed={seed} />
        </div>
        <svg width={4} height={200} style={{ position: "absolute", left: 640, top: 400 }}>
          <line x1={2} y1={0} x2={2} y2={200} stroke="#e8f4f8" strokeWidth={2} strokeDasharray="6 6" />
        </svg>
        <svg width={90} height={130} style={{ position: "absolute", left: 595, top: 250 + Math.sin(frame / 9) * 7, transform: `rotate(${Math.sin(frame / 11) * 6}deg)` }}>
          <path d="M20 100 L45 10 L70 100 Z" fill="#2f8a4a" stroke={C.ink} strokeWidth={4} />
          <rect x={12} y={96} width={66} height={22} rx={4} fill="#c8302a" stroke={C.ink} strokeWidth={4} />
          <circle cx={45} cy={12} r={7} fill="#fff4c2" opacity={0.5 + 0.5 * Math.sin(frame / 5)} />
        </svg>
      </Cam>
      <Label text={label} at={Math.round(dur * 0.3)} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Pecio oscuro iluminado por focos (como los suyos en negro).
export const ShotSpot: React.FC<P & { kind: WreckKind; o?: Over; flag?: boolean }> = ({ dur, cam, seed, kind, o = {} }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Underwater seabedY={600} seed={seed} deep={1} fish={false}>
          <SeabedWreck kind={kind} x={640} y={610} width={1150} seed={seed} />
          {[0, 1].map((i) => (
            <div key={i} style={{ position: "absolute", left: 140 + i * 620 + Math.sin(frame / 25 + i) * 60, top: -60, width: 380, height: 720, background: "linear-gradient(rgba(255,244,194,0.25), rgba(255,244,194,0.03))", clipPath: "polygon(45% 0, 55% 0, 100% 100%, 0 100%)" }} />
          ))}
        </Underwater>
      </Cam>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};
