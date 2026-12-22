import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig } from "remotion";
import SENTENCES from "../data/sentences.json";
import { TIMELINE, HUD, Spec } from "./ref/timeline";
import { CAMS, CamKind, hashStr } from "./ref/base";
import { LevelHud } from "./components/LevelHud";
import {
  ShotAttack,
  ShotBase,
  ShotBlastUnder,
  ShotClaw,
  ShotComments,
  ShotDepth,
  ShotDiveClip,
  ShotDoc,
  ShotDots,
  ShotHullUp,
  ShotLevels,
  ShotLoot,
  ShotMap,
  ShotNumber,
  ShotPerson,
  ShotPhoto,
  ShotQuestion,
  ShotSail,
  ShotSinking,
  ShotSubscribe,
  ShotTimeline,
  ShotWreath,
  ShotWreck,
} from "./ref/shots";
import { ShotAscent, ShotCemetery, ShotCourt, ShotDiveIn, ShotExplore, ShotGov, ShotIcons, ShotLab, ShotLocked, ShotNewspaper, ShotROV, ShotRadar, ShotTV, ShotYou } from "./ref/shots2";
import { ShotBinocular, ShotBuoy, ShotCrane, ShotCrowd, ShotPie, ShotRadio, ShotSize, ShotSpot, ShotVault } from "./ref/shots3";

type Sent = { seg: number; dur: number; sentences: { text: string; start: number; end: number }[] };
const SEG_DATA = SENTENCES as unknown as Sent[];
const OVERLAP = 12;
const LEVEL_OF_SEG: Record<number, number> = { 2: 1, 3: 2, 4: 3, 5: 4, 7: 5, 8: 6 };

export type PlacedShot = { seg: number; sent: number; from: number; dur: number; spec: Spec; cam: CamKind; seed: number };

// Reparte cada frase entre sus planos y asigna a cada plano un movimiento
// de cámara distinto del anterior.
export function placeShots(fps: number) {
  const out: PlacedShot[] = [];
  let prevCam: CamKind | null = null;
  let wreckN = 0;
  SEG_DATA.forEach((sd, seg) => {
    const segFrames = Math.round(sd.dur * fps);
    const plan = TIMELINE[seg];
    if (plan.length !== sd.sentences.length) throw new Error(`Segmento ${seg}: ${plan.length} grupos de planos para ${sd.sentences.length} frases`);
    sd.sentences.forEach((s, i) => {
      const a = i === 0 ? 0 : Math.round(s.start * fps);
      const b = i === sd.sentences.length - 1 ? segFrames : Math.round(sd.sentences[i + 1].start * fps);
      const shots = plan[i];
      shots.forEach((spec0, j) => {
        let spec = spec0;
        if (spec.k === "wreck") {
          spec = { framing: wreckN % 4, tint: (wreckN * 2) % 5, ...spec };
          wreckN++;
        }
        const from = a + Math.round(((b - a) * j) / shots.length);
        const to = a + Math.round(((b - a) * (j + 1)) / shots.length);
        const seed = (hashStr(`${seg}-${i}-${j}-${spec.k}`) % 97) + 1;
        let cam = CAMS[seed % CAMS.length];
        if (cam === prevCam) cam = CAMS[(seed + 3) % CAMS.length];
        prevCam = cam;
        out.push({ seg, sent: i, from, dur: to - from, spec, cam, seed });
      });
    });
  });
  return out;
}

export const segStarts = (fps: number) => {
  const starts: number[] = [];
  let cur = 0;
  SEG_DATA.forEach((sd) => {
    starts.push(cur);
    cur += Math.round(sd.dur * fps) - OVERLAP;
  });
  return { starts, total: cur + OVERLAP };
};

const ShotView: React.FC<{ s: PlacedShot }> = ({ s }) => {
  const { spec, dur, cam, seed } = s;
  const p = { ...spec, dur, cam, seed } as any;
  switch (spec.k) {
    case "sail":
      return <ShotSail {...p} />;
    case "attack":
      return <ShotAttack {...p} />;
    case "sinking":
      return <ShotSinking {...p} />;
    case "wreck":
      return <ShotWreck {...p} />;
    case "depth":
      return <ShotDepth {...p} />;
    case "dots":
      return <ShotDots {...p} />;
    case "doc":
      return <ShotDoc {...p} />;
    case "person":
      return <ShotPerson {...p} />;
    case "photo":
      return <ShotPhoto {...p} />;
    case "wreath":
      return <ShotWreath {...p} />;
    case "timeline":
      return <ShotTimeline {...p} />;
    case "hullUp":
      return <ShotHullUp {...p} />;
    case "base":
      return <ShotBase {...p} />;
    case "blast":
      return <ShotBlastUnder {...p} />;
    case "loot":
      return <ShotLoot {...p} />;
    case "claw":
      return <ShotClaw {...p} />;
    case "question":
      return <ShotQuestion {...p} />;
    case "levels":
      return <ShotLevels {...p} />;
    case "dive":
      return <ShotDiveClip {...p} />;
    case "comments":
      return <ShotComments {...p} />;
    case "subscribe":
      return <ShotSubscribe {...p} />;
    case "map":
      return <ShotMap {...p} level={LEVEL_OF_SEG[s.seg] ?? 1} />;
    case "number":
      return <ShotNumber {...p} />;
    case "diveIn":
      return <ShotDiveIn {...p} />;
    case "ascent":
      return <ShotAscent {...p} />;
    case "explore":
      return <ShotExplore {...p} />;
    case "you":
      return <ShotYou {...p} />;
    case "cemetery":
      return <ShotCemetery {...p} />;
    case "newspaper":
      return <ShotNewspaper {...p} />;
    case "radar":
      return <ShotRadar {...p} />;
    case "court":
      return <ShotCourt {...p} />;
    case "lab":
      return <ShotLab {...p} />;
    case "tv":
      return <ShotTV {...p} />;
    case "rov":
      return <ShotROV {...p} />;
    case "icons":
      return <ShotIcons {...p} />;
    case "gov":
      return <ShotGov {...p} />;
    case "locked":
      return <ShotLocked {...p} />;
    case "vault":
      return <ShotVault {...p} />;
    case "pie":
      return <ShotPie {...p} />;
    case "crowd":
      return <ShotCrowd {...p} />;
    case "radio":
      return <ShotRadio {...p} />;
    case "size":
      return <ShotSize {...p} />;
    case "crane":
      return <ShotCrane {...p} />;
    case "binocular":
      return <ShotBinocular {...p} />;
    case "buoy":
      return <ShotBuoy {...p} />;
    case "spot":
      return <ShotSpot {...p} />;
    default:
      throw new Error(`Plano desconocido: ${spec.k}`);
  }
};

export const FullVideo2: React.FC = () => {
  const { fps } = useVideoConfig();
  const shots = placeShots(fps);
  const { starts } = segStarts(fps);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {SEG_DATA.map((sd, seg) => {
        const segFrames = Math.round(sd.dur * fps);
        const hud = HUD[seg];
        return (
          <Sequence key={seg} from={starts[seg]} durationInFrames={segFrames}>
            {shots
              .filter((s) => s.seg === seg)
              .map((s, i) => (
                <Sequence key={i} from={s.from} durationInFrames={s.dur}>
                  <ShotView s={s} />
                </Sequence>
              ))}
            {hud &&
              hud.map((h, i) => {
                const a = h.from === 0 ? 0 : Math.round(sd.sentences[h.from].start * fps);
                const b = i === hud.length - 1 ? segFrames : Math.round(sd.sentences[hud[i + 1].from].start * fps);
                return (
                  <Sequence key={`h${i}`} from={a} durationInFrames={b - a}>
                    <LevelHud index={h.index} total={13} name={h.name} currentLevel={h.level} year={h.year} />
                  </Sequence>
                );
              })}
            <Audio src={staticFile(`voice/l_${String(seg).padStart(2, "0")}.mp3`)} volume={1.4} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
