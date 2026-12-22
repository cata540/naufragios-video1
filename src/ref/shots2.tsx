import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, Cam, CamKind, Pill, rnd, usePop } from "./base";
import { FlatShip, Mood, Ocean, ShipSpec, Waves } from "./ocean";
import { Bubbles, Seabed, SeabedWreck, Underwater, WreckKind } from "./under";
import { StandDiver, SwimDiver } from "./diver";
import { FONT_FAMILY, LEVELS } from "../theme";
import type { Over } from "./shots";
import { BigText, NameCard, Stamp } from "./base";

type P = { dur: number; cam: CamKind; seed: number };

const Ov: React.FC<{ o: Over; dur: number }> = ({ o, dur }) => {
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

const AirGauge: React.FC<{ from: number; to: number; dur: number }> = ({ from, to, dur }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [0, dur], [from, to], { extrapolateRight: "clamp" });
  const a = -150 + 120 * v;
  const col = v < 0.3 ? C.red : v < 0.6 ? "#e7a93b" : "#3fbf6a";
  return (
    <div style={{ position: "absolute", right: 60, bottom: 50, width: 190, height: 130, background: "rgba(20,27,41,0.92)", borderRadius: 16, border: "3px solid #2a3852", fontFamily: FONT_FAMILY }}>
      <svg width={190} height={110}>
        <path d="M30 96 A65 65 0 0 1 160 96" stroke="#2a3852" strokeWidth={14} fill="none" />
        <path d="M30 96 A65 65 0 0 1 160 96" stroke={col} strokeWidth={14} fill="none" strokeDasharray={`${204 * v} 300`} />
        <line x1={95} y1={96} x2={95 + Math.cos((a * Math.PI) / 180) * 52} y2={96 + Math.sin((a * Math.PI) / 180) * 52} stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        <circle cx={95} cy={96} r={8} fill="#fff" />
      </svg>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 6, textAlign: "center", color: "#fff", fontWeight: 800, fontSize: 18, letterSpacing: 2 }}>AIRE {Math.round(v * 100)}%</div>
    </div>
  );
};


// Bandera ondeando: tricolor vertical, o EE. UU. / Reino Unido dibujadas de verdad.
const US_KEY = JSON.stringify(["#2f4f9e", "#c8302a", "#f4ecd8"]);
const UK_KEY = JSON.stringify(["#2f4f9e", "#f4ecd8", "#c8302a", "#2f4f9e"]);
const Flag: React.FC<{ colors: string[]; x: number; y: number; w?: number }> = ({ colors, x, y, w = 110 }) => {
  const frame = useCurrentFrame();
  const h = w * 0.62;
  const key = JSON.stringify(colors);
  const wave = (i: number) => Math.sin(frame / 6 + i) * 4;
  return (
    <svg width={w + 30} height={260} style={{ position: "absolute", left: x, top: y, overflow: "visible" }}>
      <line x1={10} y1={0} x2={10} y2={260} stroke={C.ink} strokeWidth={5} />
      <g transform={`translate(12 ${6 + wave(0)}) skewY(${Math.sin(frame / 8) * 3})`}>
        {key === US_KEY ? (
          <>
            {Array.from({ length: 7 }).map((_, i) => (
              <rect key={i} x={0} y={(i * h) / 7} width={w} height={h / 7} fill={i % 2 ? "#f4ecd8" : "#c8302a"} />
            ))}
            <rect x={0} y={0} width={w * 0.42} height={(h * 4) / 7} fill="#2f4f9e" />
            {Array.from({ length: 9 }).map((_, i) => (
              <circle key={i} cx={6 + (i % 3) * (w * 0.13)} cy={6 + Math.floor(i / 3) * (h * 0.17)} r={2.5} fill="#f4ecd8" />
            ))}
          </>
        ) : key === UK_KEY ? (
          <>
            <rect x={0} y={0} width={w} height={h} fill="#2f4f9e" />
            <path d={`M0 0 L${w} ${h} M${w} 0 L0 ${h}`} stroke="#f4ecd8" strokeWidth={h * 0.2} />
            <path d={`M0 0 L${w} ${h} M${w} 0 L0 ${h}`} stroke="#c8302a" strokeWidth={h * 0.07} />
            <path d={`M${w / 2} 0 V${h} M0 ${h / 2} H${w}`} stroke="#f4ecd8" strokeWidth={h * 0.3} />
            <path d={`M${w / 2} 0 V${h} M0 ${h / 2} H${w}`} stroke="#c8302a" strokeWidth={h * 0.17} />
          </>
        ) : (
          colors.map((c, i) => <rect key={i} x={(i * w) / colors.length} y={0} width={w / colors.length + 0.5} height={h} fill={c} />)
        )}
        <rect x={0} y={0} width={w} height={h} fill="none" stroke={C.ink} strokeWidth={3} />
      </g>
    </svg>
  );
};

// Buzo que cruza la superficie en picado desde la barca, con medidor de aire.
export const ShotDiveIn: React.FC<P & { mood?: Mood; o?: Over; boat?: ShipSpec }> = ({ dur, cam, seed, mood = "day", o = {}, boat = { kind: "tug" } }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [0, dur], [0, 1], { easing: Easing.inOut(Easing.cubic) });
  const camY = -t * 520;
  const dx = interpolate(frame, [0, dur * 0.25, dur], [780, 860, 1030]);
  const dy = interpolate(frame, [0, dur * 0.25, dur], [300, 420, 900], { easing: Easing.in(Easing.quad) });
  const splash = frame > dur * 0.22 && frame < dur * 0.45;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0c2c40" }}>
      <div style={{ position: "absolute", left: 0, top: camY, width: 1280, height: 1400 }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 440, background: mood === "dusk" ? `linear-gradient(${C.duskTop}, ${C.duskGlow})` : `linear-gradient(${C.dayTop}, ${C.dayBot})` }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 440, height: 960, background: "linear-gradient(#2f7d97, #15455a 50%, #0a2431)" }} />
        <Waves top={440} bottom={520} seed={seed} />
        <FlatShip spec={boat} x={620} waterY={445} width={360} seed={seed} />
        {splash && (
          <svg width={200} height={120} style={{ position: "absolute", left: 770, top: 360 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M100 110 Q${40 + i * 30} ${40 - i * 6} ${30 + i * 35} 10`} stroke="#eef4f7" strokeWidth={8} fill="none" strokeLinecap="round" />
            ))}
          </svg>
        )}
        <SwimDiver x={dx} y={dy} tilt={70} seed={seed} scale={0.5} />
        {Array.from({ length: 18 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: rnd(seed, i) * 1280, top: 520 + rnd(seed, i + 9) * 860, width: 5, height: 5, borderRadius: 3, background: "#cfeaf2", opacity: 0.4 }} />
        ))}
        <div style={{ position: "absolute", left: 0, right: 0, top: 1250, height: 150 }}>
          <Seabed y={20} seed={seed} />
        </div>
      </div>
      <AirGauge from={1} to={0.82} dur={dur} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Subida lenta con paradas de descompresión.
export const ShotAscent: React.FC<P & { o?: Over }> = ({ dur, cam, seed, o = {} }) => {
  const frame = useCurrentFrame();
  const stops = [0.35, 0.65];
  const raw = frame / dur;
  let y = 560 - raw * 380;
  stops.forEach((s) => {
    if (raw > s && raw < s + 0.12) y = 560 - s * 380;
  });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={0.5}>
        <Underwater seabedY={700} seed={seed} tint={4}>
          <div style={{ position: "absolute", left: 640, top: 0, width: 4, height: 720, background: "rgba(230,240,245,0.5)" }} />
          {[0.35, 0.65].map((s, i) => (
            <div key={i} style={{ position: "absolute", left: 600, top: 560 - s * 380 - 6, width: 84, height: 12, background: "#e7a93b", borderRadius: 6 }} />
          ))}
          <SwimDiver x={690} y={y} tilt={-80} seed={seed} scale={0.5} />
        </Underwater>
      </Cam>
      <div style={{ position: "absolute", right: 70, top: 300, fontFamily: FONT_FAMILY, color: "#fff", fontWeight: 800, fontSize: 24, textAlign: "right" }}>
        PARADA DE
        <br />
        DESCOMPRESIÓN
      </div>
      <AirGauge from={0.42} to={0.14} dur={dur} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Buceador por el pecio (con su buzo, no el genérico), linterna encendida.
export const ShotExplore: React.FC<P & { kind: WreckKind; n?: number; broken?: boolean; o?: Over; deep?: number }> = ({ dur, cam, seed, kind, n = 1, broken, o = {}, deep = 0.3 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Underwater seabedY={620} seed={seed} deep={deep} tint={seed}>
          <SeabedWreck kind={kind} x={700} y={640} width={1300} seed={seed} broken={broken} tilt={-3} />
          {Array.from({ length: n }).map((_, i) => (
            <SwimDiver key={i} x={-140 + frame * (2.4 + i * 0.3) + i * 160} y={250 + i * 70} seed={seed + i} torch scale={0.46 - i * 0.04} />
          ))}
        </Underwater>
      </Cam>
      <AirGauge from={0.7} to={0.6} dur={dur} />
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Panel de niveles con el buzo "TÚ" señalando (pantalla de la competencia).
export const ShotYou: React.FC<P & { o?: Over; current?: number }> = ({ dur, cam, seed, o = {}, current = 1 }) => {
  const frame = useCurrentFrame();
  const youP = usePop(Math.round(dur * 0.3), 10);
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#121c2a" }}>
      <Cam kind={cam} dur={dur} strength={0.5}>
        <svg width={1440} height={880} style={{ position: "absolute", left: -80, top: -80 }}>
          {Array.from({ length: 30 }).map((_, i) => (
            <line key={i} x1={i * 60} y1={0} x2={i * 60} y2={880} stroke="#1d2a3c" strokeWidth={2} />
          ))}
          {Array.from({ length: 16 }).map((_, i) => (
            <line key={`h${i}`} x1={0} y1={i * 60} x2={1440} y2={i * 60} stroke="#1d2a3c" strokeWidth={2} />
          ))}
        </svg>
        <StandDiver x={330} y={560} scale={0.62} seed={seed} />
        <div style={{ position: "absolute", left: 470, top: 120, width: 640, padding: 16, background: "rgba(14,20,30,0.95)", border: "3px solid #2a3852", borderRadius: 18 }}>
          {[...LEVELS].reverse().map((lv, i) => {
            const p = usePop(4 + i * 5, 12);
            const hl = lv.n === current;
            return (
              <div key={lv.n} style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 10, transform: `translateX(${(1 - p) * 80}px)`, opacity: p }}>
                <div style={{ width: 230, height: 58, borderRadius: 12, background: lv.color, border: `3px solid ${hl ? "#fff" : C.ink}`, fontFamily: FONT_FAMILY, padding: "4px 14px", boxShadow: hl ? `0 0 26px ${lv.color}` : undefined }}>
                  <div style={{ fontWeight: 800, fontSize: 22, color: C.ink, lineHeight: 1.1 }}>NIVEL {lv.n}</div>
                  <div style={{ fontWeight: 800, fontSize: 13, color: C.ink, letterSpacing: 1 }}>{lv.tag}</div>
                </div>
                {Array.from({ length: [3, 2, 2, 2, 3, 3][lv.n - 1] }).map((_, j) => (
                  <div key={j} style={{ width: 40, height: 40, borderRadius: 20, border: "3px solid #4a5d74", color: "#8b96a3", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
                    ?
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </Cam>
      <div style={{ position: "absolute", left: 290, top: 250, transform: `scale(${youP})`, background: "#e7a93b", color: C.ink, fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 21, padding: "4px 18px", borderRadius: 10, border: `3px solid ${C.ink}` }}>TÚ</div>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Cementerio con lápidas blancas y bandera.
export const ShotCemetery: React.FC<P & { o?: Over; flag?: string[]; label?: string }> = ({ dur, cam, seed, o = {}, flag, label }) => {
  const frame = useCurrentFrame();
  const fP = usePop(Math.round(dur * 0.45), 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <div style={{ position: "absolute", inset: -80, background: "linear-gradient(#a9cfe0, #e3eef2 60%)" }} />
        <div style={{ position: "absolute", left: -80, right: -80, top: 300, bottom: -80, background: "#6fa25a", borderTop: `4px solid ${C.ink}` }} />
        {[200, 1050].map((x, i) => (
          <svg key={i} width={90} height={140} style={{ position: "absolute", left: x, top: 190 }}>
            <rect x={40} y={70} width={10} height={70} fill="#6b4a30" />
            <circle cx={45} cy={50} r={40} fill="#3f7a3a" stroke={C.ink} strokeWidth={3} />
          </svg>
        ))}
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 16 }).map((__, c) => (
            <div key={`${r}-${c}`} style={{ position: "absolute", left: 20 + c * 80 + (r % 2) * 40, top: 330 + r * 80, width: 30 + r * 4, height: 40 + r * 6, background: "#f4f1ea", border: `3px solid ${C.ink}`, borderRadius: "14px 14px 3px 3px" }} />
          ))
        )}
        {flag && <Flag colors={flag} x={590} y={90} />}
        <svg width={120} height={70} style={{ position: "absolute", left: 590, top: 590, transform: `scale(${fP})` }}>
          <ellipse cx={60} cy={35} rx={52} ry={22} fill="#2f6b3a" stroke={C.ink} strokeWidth={3} />
          {Array.from({ length: 8 }).map((_, i) => (
            <circle key={i} cx={60 + Math.cos(i * 0.8) * 42} cy={35 + Math.sin(i * 0.8) * 16} r={6} fill={C.red} />
          ))}
        </svg>
      </Cam>
      {label && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center" }}>
          <span style={{ background: "rgba(20,27,41,0.92)", color: "#fff", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 20, padding: "8px 24px", borderRadius: 8, letterSpacing: 1 }}>{label.toUpperCase()}</span>
        </div>
      )}
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Periódico de la época girando hasta quedarse quieto.
export const ShotNewspaper: React.FC<P & { head: string; kicker?: string; date?: string; o?: Over }> = ({ dur, cam, seed, head, kicker = "EXTRA", date = "", o = {} }) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, 22], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.4)) });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood="night" horizon={420} seed={seed} />
      </Cam>
      <div
        style={{
          position: "absolute",
          left: 640,
          top: 360,
          width: 560,
          height: 420,
          marginLeft: -280,
          marginTop: -210,
          background: "#efe7d2",
          border: `3px solid ${C.ink}`,
          boxShadow: "14px 14px 0 rgba(0,0,0,0.3)",
          transform: `rotate(${(1 - p) * 540 - 4}deg) scale(${0.2 + 0.8 * p})`,
          fontFamily: FONT_FAMILY,
          padding: "18px 26px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 800, fontSize: 16, color: "#3a3226", borderBottom: `3px solid ${C.ink}`, paddingBottom: 6 }}>
          <span>{kicker}</span>
          <span>{date}</span>
        </div>
        <div style={{ fontWeight: 800, fontSize: 40, lineHeight: 1.0, color: C.ink, marginTop: 14, textAlign: "center" }}>{head.toUpperCase()}</div>
        <div style={{ display: "flex", gap: 16, marginTop: 18 }}>
          <div style={{ width: 200, height: 150, background: "#9a9384", border: `2px solid ${C.ink}` }} />
          <div style={{ flex: 1 }}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} style={{ height: 9, background: "#bdb39c", marginBottom: 9, width: `${70 + rnd(seed, i) * 30}%` }} />
            ))}
          </div>
        </div>
      </div>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Pantalla de radar con barrido.
export const ShotRadar: React.FC<P & { blips?: number; lost?: boolean; o?: Over; label?: string }> = ({ dur, cam, seed, blips = 2, lost, o = {}, label }) => {
  const frame = useCurrentFrame();
  const ang = (frame * 4) % 360;
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: "#0b1a14" }}>
      <Cam kind={cam} dur={dur} strength={0.6}>
        <svg width={1280} height={720}>
          <circle cx={640} cy={380} r={290} fill="#0f2a1e" stroke="#3fbf6a" strokeWidth={4} />
          {[90, 180, 260].map((r) => (
            <circle key={r} cx={640} cy={380} r={r} fill="none" stroke="#2a6b47" strokeWidth={2} />
          ))}
          <line x1={350} y1={380} x2={930} y2={380} stroke="#2a6b47" strokeWidth={2} />
          <line x1={640} y1={90} x2={640} y2={670} stroke="#2a6b47" strokeWidth={2} />
          <g transform={`rotate(${ang} 640 380)`}>
            <path d="M640 380 L930 380 A290 290 0 0 0 891 235 Z" fill="rgba(63,191,106,0.35)" />
            <line x1={640} y1={380} x2={930} y2={380} stroke="#7dffb0" strokeWidth={3} />
          </g>
          {Array.from({ length: blips }).map((_, i) => {
            const bx = 640 + Math.cos(i * 2.4 + seed) * (110 + i * 60) + (i === 1 ? -frame * 0.4 : frame * 0.4);
            const by = 380 + Math.sin(i * 2.4 + seed) * (110 + i * 60);
            const gone = lost && i === 0 && frame > dur * 0.5;
            return gone ? null : <circle key={i} cx={bx} cy={by} r={9} fill="#7dffb0" opacity={0.5 + 0.5 * Math.sin(frame / 4 + i)} />;
          })}
        </svg>
      </Cam>
      {label && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 34, textAlign: "center" }}>
          <span style={{ background: "rgba(20,27,41,0.92)", color: "#fff", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 20, padding: "8px 24px", borderRadius: 8 }}>{label.toUpperCase()}</span>
        </div>
      )}
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Tribunal con estrado y jueces.
export const ShotCourt: React.FC<P & { o?: Over; label?: string }> = ({ dur, cam, seed, o = {}, label }) => {
  const frame = useCurrentFrame();
  const g = Math.round(dur * 0.5);
  const rot = interpolate(frame, [g - 8, g, g + 5], [-40, 10, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <div style={{ position: "absolute", inset: -80, background: "linear-gradient(#6b4a36, #4a3326)" }} />
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 20 + i * 170, top: -80, width: 60, height: 520, background: "#7d5a42", borderLeft: `3px solid ${C.ink}`, borderRight: `3px solid ${C.ink}` }} />
        ))}
        <div style={{ position: "absolute", left: 200, right: 200, top: 380, height: 300, background: "#5a3d2c", border: `4px solid ${C.ink}`, borderRadius: 8 }} />
        <div style={{ position: "absolute", left: 600, top: 420, width: 80, height: 80, borderRadius: 40, background: "#c8a24a", border: `4px solid ${C.ink}` }} />
        {[420, 640, 860].map((x, i) => (
          <svg key={i} width={140} height={180} style={{ position: "absolute", left: x - 70, top: 220 + Math.sin(frame / 20 + i) * 2 }}>
            <path d="M10 180 Q10 100 70 96 Q130 100 130 180 Z" fill="#1d2027" stroke={C.ink} strokeWidth={3} />
            <circle cx={70} cy={60} r={36} fill={["#e8b48f", "#d39a72", "#f1c6a2"][i]} stroke={C.ink} strokeWidth={3} />
            <path d="M34 54 Q36 18 70 20 Q104 18 106 54 Q96 38 70 38 Q44 38 34 54 Z" fill="#eeeae0" stroke={C.ink} strokeWidth={3} />
          </svg>
        ))}
        <svg width={220} height={200} style={{ position: "absolute", left: 900, top: 300, transform: `rotate(${rot}deg)`, transformOrigin: "30px 170px" }}>
          <rect x={22} y={70} width={16} height={120} rx={5} fill="#8a5a32" stroke={C.ink} strokeWidth={3} />
          <rect x={-10} y={30} width={86} height={46} rx={8} fill="#6b4224" stroke={C.ink} strokeWidth={3} />
        </svg>
      </Cam>
      {label && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 40, textAlign: "center" }}>
          <span style={{ background: "rgba(20,27,41,0.92)", color: "#fff", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 20, padding: "8px 24px", borderRadius: 8 }}>{label.toUpperCase()}</span>
        </div>
      )}
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Laboratorio: un trozo recuperado en un tanque, dos técnicos con linternas.
export const ShotLab: React.FC<P & { o?: Over; object?: "hull" | "bell" | "propeller" }> = ({ dur, cam, seed, o = {}, object = "hull" }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <div style={{ position: "absolute", inset: -80, background: "#3a4350" }} />
        {Array.from({ length: 7 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: -80 + i * 230, top: -80, width: 4, height: 560, background: "#2c333d" }} />
        ))}
        <div style={{ position: "absolute", left: -80, right: -80, top: 520, bottom: -80, background: "#2a3038" }} />
        <div style={{ position: "absolute", left: 390, top: 250, width: 500, height: 280, background: "rgba(63,160,200,0.75)", border: `5px solid ${C.ink}` }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 18, background: "#bfe3ee", borderBottom: `3px solid ${C.ink}` }} />
          <Bubbles x={140} y={260} seed={seed} n={6} />
          <Bubbles x={360} y={260} seed={seed + 2} n={6} />
          <svg width={300} height={200} style={{ position: "absolute", left: 100, top: 60 }}>
            {object === "hull" && <path d="M10 180 Q20 60 150 40 Q280 60 290 180 Z" fill="#7a5644" stroke={C.ink} strokeWidth={4} />}
            {object === "hull" && [60, 110, 160, 210].map((x) => <circle key={x} cx={x} cy={120} r={10} fill="#2a1d17" />)}
            {object === "bell" && <path d="M90 180 Q90 40 150 30 Q210 40 210 180 Z" fill="#c08a3e" stroke={C.ink} strokeWidth={4} />}
            {object === "propeller" &&
              [0, 120, 240].map((a) => <ellipse key={a} cx={150} cy={60} rx={26} ry={58} fill="#c08a3e" stroke={C.ink} strokeWidth={3} transform={`rotate(${a + frame * 0.3} 150 110)`} />)}
          </svg>
        </div>
        {[220, 1060].map((x, i) => (
          <svg key={i} width={160} height={300} style={{ position: "absolute", left: x - 80, top: 300 }}>
            <path d="M20 300 Q20 170 80 166 Q140 170 140 300 Z" fill={i ? "#4f7a46" : "#3d4f7a"} stroke={C.ink} strokeWidth={3} />
            <circle cx={80} cy={130} r={38} fill={i ? "#d39a72" : "#e8b48f"} stroke={C.ink} strokeWidth={3} />
            <rect x={i ? 0 : 120} y={190} width={40} height={16} rx={6} fill="#2b2f36" />
          </svg>
        ))}
        <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={`M340 500 L520 ${330 + Math.sin(frame / 15) * 20} L540 ${420 + Math.sin(frame / 15) * 20} Z`} fill="#fff4c2" opacity={0.25} />
          <path d={`M940 500 L760 ${340 + Math.cos(frame / 17) * 20} L740 ${430 + Math.cos(frame / 17) * 20} Z`} fill="#fff4c2" opacity={0.25} />
        </svg>
      </Cam>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Televisor antiguo con imagen dentro (grabación de época).
export const ShotTV: React.FC<P & { o?: Over; scene?: "burial" | "wreck" }> = ({ dur, cam, seed, o = {}, scene = "burial" }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <div style={{ position: "absolute", inset: -80, background: "linear-gradient(#26303d, #141b24)" }} />
        <div style={{ position: "absolute", left: 300, top: 120, width: 680, height: 470, background: "#a8743d", border: `5px solid ${C.ink}`, borderRadius: 30 }}>
          <div style={{ position: "absolute", left: 30, top: 30, width: 480, height: 400, borderRadius: 24, overflow: "hidden", border: `5px solid ${C.ink}`, filter: "grayscale(1) contrast(1.15)" }}>
            <div style={{ position: "absolute", inset: 0, background: "linear-gradient(#9aa7b0, #c9d1d6 55%, #5f6c75 56%)" }} />
            {scene === "burial" ? (
              <>
                <svg width={480} height={400} style={{ position: "absolute", inset: 0 }}>
                  <path d="M20 300 L460 300 L430 340 L50 340 Z" fill="#3a3f46" />
                  {[120, 180, 240, 300].map((x) => (
                    <rect key={x} x={x} y={250} width={22} height={50} fill="#1d2027" />
                  ))}
                  <rect x={330} y={262 + Math.min(40, frame * 0.4)} width={90} height={22} fill="#eeeae0" transform={`rotate(${Math.min(25, frame * 0.3)} 375 272)`} />
                </svg>
              </>
            ) : (
              <SeabedWreck kind="sub" x={240} y={330} width={380} seed={seed} />
            )}
            {Array.from({ length: 40 }).map((_, i) => (
              <div key={i} style={{ position: "absolute", left: 0, right: 0, top: i * 10, height: 2, background: "rgba(0,0,0,0.15)" }} />
            ))}
            <div style={{ position: "absolute", inset: 0, background: `rgba(255,255,255,${0.04 + 0.04 * Math.sin(frame * 1.7)})` }} />
          </div>
          {[0, 1].map((i) => (
            <div key={i} style={{ position: "absolute", left: 560, top: 70 + i * 110, width: 70, height: 70, borderRadius: 40, background: "#3a2a1c", border: `4px solid ${C.ink}`, transform: `rotate(${frame * (i ? 1 : -1)}deg)` }}>
              <div style={{ width: 8, height: 30, background: "#d9a441", margin: "6px auto" }} />
            </div>
          ))}
        </div>
      </Cam>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Robot submarino (ROV) con focos sobre el pecio.
export const ShotROV: React.FC<P & { kind: WreckKind; o?: Over }> = ({ dur, cam, seed, kind, o = {} }) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [0, dur], [260, 820]);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Underwater seabedY={620} seed={seed} deep={0.85}>
          <SeabedWreck kind={kind} x={700} y={640} width={1000} seed={seed} />
          <div style={{ position: "absolute", left: x + 40, top: -100, width: 3, height: 340, background: "#e7a93b" }} />
          <svg width={420} height={330} style={{ position: "absolute", left: x + 60, top: 230 }}>
            <path d="M20 40 L420 250 L420 330 L0 120 Z" fill="#fff4c2" opacity={0.18} />
          </svg>
          <svg width={130} height={90} style={{ position: "absolute", left: x - 20, top: 210 + Math.sin(frame / 10) * 4 }}>
            <rect x={10} y={20} width={100} height={52} rx={6} fill="#e7a93b" stroke={C.ink} strokeWidth={3} />
            <rect x={18} y={6} width={84} height={16} fill="#2b2f36" stroke={C.ink} strokeWidth={3} />
            <circle cx={104} cy={46} r={10} fill="#fff4c2" stroke={C.ink} strokeWidth={3} />
            <rect x={0} y={70} width={120} height={10} fill="#5a6470" stroke={C.ink} strokeWidth={2} />
          </svg>
        </Underwater>
      </Cam>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Fila de iconos de prohibido (como "WHALES · CORAL REEFS" o "DIVE · FILM").
export const ShotIcons: React.FC<P & { items: { label: string; icon: "dive" | "film" | "take" | "touch" | "boat" | "anchor" }[]; o?: Over; mood?: Mood }> = ({ dur, cam, seed, items, o = {} }) => {
  const draw = (k: string) => {
    switch (k) {
      case "dive":
        return <path d="M20 50 L60 40 L70 30 L80 45 L60 60 Z" fill="#fff" />;
      case "film":
        return (
          <>
            <rect x={22} y={34} width={42} height={30} rx={4} fill="#fff" />
            <path d="M64 42 L80 34 L80 64 L64 56 Z" fill="#fff" />
          </>
        );
      case "take":
        return <path d="M30 70 L30 40 L50 26 L70 40 L70 70 Z" fill="#fff" />;
      case "touch":
        return <path d="M40 70 L40 34 Q46 28 50 34 L50 50 L52 30 Q58 24 62 30 L62 52 L64 38 Q70 34 72 40 L72 70 Z" fill="#fff" />;
      case "boat":
        return <path d="M18 56 L82 56 L72 70 L28 70 Z M44 30 L44 56 L66 56 Z" fill="#fff" />;
      default:
        return <path d="M50 22 L50 70 M34 58 Q50 76 66 58 M40 30 L60 30" stroke="#fff" strokeWidth={6} fill="none" />;
    }
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur} strength={0.5}>
        <Underwater seabedY={640} seed={seed} />
      </Cam>
      <div style={{ position: "absolute", left: 0, right: 0, top: 260, display: "flex", justifyContent: "center", gap: 70 }}>
        {items.map((it, i) => {
          const p = usePop(6 + i * Math.round(dur / (items.length + 1.5)), 10);
          return (
            <div key={i} style={{ textAlign: "center", transform: `scale(${p})`, fontFamily: FONT_FAMILY }}>
              <svg width={150} height={150} viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={44} fill={C.blue} stroke={C.ink} strokeWidth={3} />
                {draw(it.icon)}
                <circle cx={50} cy={50} r={42} fill="none" stroke={C.red} strokeWidth={8} />
                <line x1={20} y1={80} x2={80} y2={20} stroke={C.red} strokeWidth={8} />
              </svg>
              <div style={{ color: "#fff", fontWeight: 800, fontSize: 22, marginTop: 8, letterSpacing: 1 }}>{it.label.toUpperCase()}</div>
            </div>
          );
        })}
      </div>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Edificio de gobierno con bandera (Gobierno, Ministerio, CIA...).
export const ShotGov: React.FC<P & { label: string; flag?: string[]; o?: Over; dome?: boolean }> = ({ dur, cam, seed, label, flag = ["#2f4f9e", "#f4ecd8", "#c8302a"], o = {}, dome }) => {
  const frame = useCurrentFrame();
  const lP = usePop(Math.round(dur * 0.35), 12);
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Ocean mood="day" horizon={520} seed={seed} />
        <svg width={760} height={420} style={{ position: "absolute", left: 260, top: 160 }}>
          {dome && <path d="M280 130 Q380 10 480 130 Z" fill="#f4f1ea" stroke={C.ink} strokeWidth={4} />}
          <path d="M120 170 L380 90 L640 170 Z" fill="#f4f1ea" stroke={C.ink} strokeWidth={4} />
          <rect x={120} y={170} width={520} height={30} fill="#e3ddd0" stroke={C.ink} strokeWidth={4} />
          {Array.from({ length: 8 }).map((_, i) => (
            <rect key={i} x={140 + i * 64} y={200} width={26} height={150} fill="#f4f1ea" stroke={C.ink} strokeWidth={3} />
          ))}
          <rect x={100} y={350} width={560} height={30} fill="#e3ddd0" stroke={C.ink} strokeWidth={4} />
          <rect x={80} y={380} width={600} height={30} fill="#d6cfbf" stroke={C.ink} strokeWidth={4} />
        </svg>
        <Flag colors={flag} x={1040} y={180} />
      </Cam>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 50, textAlign: "center", transform: `translateY(${(1 - lP) * 30}px)`, opacity: lP }}>
        <span style={{ background: "rgba(20,27,41,0.94)", color: "#fff", fontFamily: FONT_FAMILY, fontWeight: 800, fontSize: 21, padding: "8px 26px", borderRadius: 8 }}>{label.toUpperCase()}</span>
      </div>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};

// Dos pecios bajo candado iluminados por focos (los "más vigilados").
export const ShotLocked: React.FC<P & { o?: Over; kinds?: WreckKind[] }> = ({ dur, cam, seed, o = {}, kinds = ["liner", "liner"] }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Cam kind={cam} dur={dur}>
        <Underwater seabedY={600} seed={seed} deep={0.9} fish={false}>
          {kinds.map((k, i) => (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: 160 + i * 560, top: -40, width: 400, height: 700, background: "linear-gradient(rgba(255,244,194,0.22), rgba(255,244,194,0.04))", clipPath: "polygon(40% 0, 60% 0, 100% 100%, 0 100%)", opacity: 0.6 + 0.4 * Math.sin(frame / 12 + i) }} />
              <SeabedWreck kind={k} x={360 + i * 560} y={610} width={480} seed={seed + i} />
              <svg width={70} height={80} viewBox="0 0 24 28" style={{ position: "absolute", left: 325 + i * 560, top: 300 + Math.sin(frame / 14 + i) * 6 }}>
                <path d="M7 12V8a5 5 0 0 1 10 0v4" stroke="#f4ecd8" strokeWidth={2.4} fill="none" />
                <rect x={4} y={12} width={16} height={13} rx={3} fill="#f4ecd8" />
              </svg>
            </React.Fragment>
          ))}
        </Underwater>
      </Cam>
      <Ov o={o} dur={dur} />
    </AbsoluteFill>
  );
};
