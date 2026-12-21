import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { LevelHud } from "./components/LevelHud";
import { NauticalMap } from "./components/NauticalMap";
import { PhotoCard } from "./components/PhotoCard";
import { DossierCard } from "./components/DossierCard";
import { LevelOverviewCard } from "./components/LevelOverviewCard";
import { ClosingCommentsScene } from "./components/ClosingCommentsScene";
import { MysteryManScene } from "./components/MysteryManScene";
import { ArchivePhotoFrame } from "./components/ArchivePhotoFrame";
import { StatGauge } from "./components/StatGauge";
import { UrnSpotlightScene } from "./components/UrnSpotlightScene";
import { RainOverlay } from "./components/RainOverlay";
import { TimelineMarker } from "./components/TimelineMarker";
import { DeckCrewScene } from "./components/DeckCrewScene";
import { HullAboveWaterScene } from "./components/HullAboveWaterScene";

type Wreck = {
  name: string;
  ocean: string;
  place: string;
  visual: "photo" | "dossier" | "urn" | "archive" | "gauge" | "hull";
  hullColor?: string;
  photoSrc?: string;
  photoCredit?: string;
  year: string;
  crewCaption?: string;
  crewNight?: boolean;
};

type Segment =
  | { key: string; dur: number; type: "teaser" }
  | { key: string; dur: number; type: "juego" }
  | { key: string; dur: number; type: "nivel"; level: number; wrecks: Wreck[] }
  | { key: string; dur: number; type: "advertencia" }
  | { key: string; dur: number; type: "cierre" };

const SEGMENTS: Segment[] = [
  { key: "gancho", dur: 16.812, type: "teaser" },
  { key: "juego", dur: 62.053, type: "juego" },
  {
    key: "nivel1",
    dur: 175.26,
    type: "nivel",
    level: 1,
    wrecks: [
      { name: "RMS Lusitania", ocean: "ATLÁNTICO", place: "Old Head of Kinsale", visual: "photo", hullColor: "#6b7580", year: "1915", crewCaption: "Un solo torpedo. 18 minutos.", crewNight: false },
      { name: "HMHS Britannic", ocean: "MAR EGEO", place: "Isla de Kea", visual: "dossier", year: "1916" },
      { name: "SS Thistlegorm", ocean: "MAR ROJO", place: "Ras Mohammed", visual: "photo", hullColor: "#4a5b4a", year: "1941" },
    ],
  },
  {
    key: "nivel2",
    dur: 119.199,
    type: "nivel",
    level: 2,
    wrecks: [
      { name: "MV Le Joola", ocean: "ATLÁNTICO", place: "Costa de Gambia", visual: "dossier", year: "2002" },
      { name: "MV Goya", ocean: "MAR BÁLTICO", place: "Costa polaca", visual: "photo", hullColor: "#5a6b78", year: "1945" },
      { name: "MV Doña Paz", ocean: "MAR DE SIBUYAN", place: "Filipinas", visual: "dossier", year: "1987" },
    ],
  },
  {
    key: "nivel3",
    dur: 102.955,
    type: "nivel",
    level: 3,
    wrecks: [
      { name: "Bretagne", ocean: "MEDITERRÁNEO", place: "Mers-el-Kébir", visual: "photo", hullColor: "#3d4a52", year: "1940" },
      { name: "USS Utah", ocean: "PACÍFICO", place: "Pearl Harbor", visual: "hull", year: "1941", crewCaption: "Peter Tomich se quedó abajo asegurando las calderas", crewNight: false },
    ],
  },
  {
    key: "nivel4",
    dur: 112.09,
    type: "nivel",
    level: 4,
    wrecks: [
      { name: "U-166", ocean: "GOLFO DE MÉXICO", place: "Delta del Misisipi", visual: "dossier", year: "1942" },
      {
        name: "K-129",
        ocean: "OCÉANO PACÍFICO",
        place: "Clasificado",
        visual: "archive",
        photoSrc: "photos/k129.jpg",
        photoCredit: "Foto: CIA (dominio público, circa 1968)",
        year: "1968",
      },
    ],
  },
  { key: "advertencia", dur: 56.96, type: "advertencia" },
  {
    key: "nivel5",
    dur: 92.653,
    type: "nivel",
    level: 5,
    wrecks: [{ name: "RMS Titanic", ocean: "ATLÁNTICO NORTE", place: "3.800 metros", visual: "photo", hullColor: "#30383f", year: "1912", crewCaption: "Robert Ballard, el mismo que exploró el Lusitania", crewNight: true }],
  },
  {
    key: "nivel6",
    dur: 110.508,
    type: "nivel",
    level: 6,
    wrecks: [
      { name: "SS Andrea Doria", ocean: "ATLÁNTICO", place: "Frente a Nantucket", visual: "dossier", year: "1956" },
      { name: "SS Kielce", ocean: "CANAL DE LA MANCHA", place: "Folkestone", visual: "gauge", year: "1967" },
    ],
  },
  { key: "cierre", dur: 24.77, type: "cierre" },
];

const TOTAL_WRECKS = 13;

const CREW_PALETTES: { coatColor: string; hatColor: string }[] = [
  { coatColor: "#c0392b", hatColor: "#2a7d7d" },
  { coatColor: "#34495e", hatColor: "#c0392b" },
  { coatColor: "#6b4a30", hatColor: "#2c3e50" },
  { coatColor: "#1a5276", hatColor: "#a1887f" },
];

const WreckVisual: React.FC<{ wreck: Wreck; durFrames: number; progress: number }> = ({
  wreck,
  durFrames,
  progress,
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timelineDur = 40;
  const crewDur = wreck.crewCaption ? 90 : 0;
  const introDur = timelineDur + crewDur;
  if (localFrame < timelineDur) {
    return <TimelineMarker yearLabel={wreck.year} progress={progress} />;
  }
  if (wreck.crewCaption && localFrame < introDur) {
    const crew = Array.from({ length: 4 }).map((_, i) => ({
      x: 440 + i * 120,
      coatColor: CREW_PALETTES[i % CREW_PALETTES.length].coatColor,
      hatColor: CREW_PALETTES[i % CREW_PALETTES.length].hatColor,
      pointing: i === 2,
    }));
    return <DeckCrewScene crew={crew} caption={wreck.crewCaption} night={wreck.crewNight ?? true} />;
  }

  const mainVisual = () => {
    if (wreck.visual === "photo") {
      return <PhotoCard caption={wreck.name.toUpperCase()} hullColor={wreck.hullColor ?? "#8a929c"} />;
    }
    if (wreck.visual === "dossier") {
      return <DossierCard title={wreck.name.toUpperCase()} />;
    }
    if (wreck.visual === "urn") {
      return <UrnSpotlightScene caption="Sigue dentro, con sus compañeros" variant="locker" />;
    }
    if (wreck.visual === "hull") {
      return (
        <AbsoluteFill style={{ background: "#000" }}>
          <HullAboveWaterScene />
          <div
            style={{
              position: "absolute",
              left: 60,
              bottom: 70,
              background: "#1A1E23",
              color: "#fff",
              fontFamily: "inherit",
              fontWeight: 800,
              fontSize: 22,
              padding: "10px 20px",
              borderRadius: 10,
            }}
          >
            No es un efecto: el casco real, todavía ahí
          </div>
        </AbsoluteFill>
      );
    }
    if (wreck.visual === "archive") {
      return (
        <ArchivePhotoFrame
          src={staticFile(wreck.photoSrc ?? "")}
          caption={wreck.name.toUpperCase()}
          credit={wreck.photoCredit ?? ""}
        />
      );
    }
    return <StatGauge label="RIESGO DE EXPLOSIÓN" value={0.8} danger={0.65} />;
  };

  // Ninguna pantalla aguanta más de ~6s seguidos: alterna mapa / visual
  // principal / mapa en bloques cortos durante todo lo que dure el pecio,
  // en vez de quedarse fija el resto del bloque.
  const CYCLE = Math.round(6 * fps);
  const sinceIntro = localFrame - introDur;
  const cyclePos = ((sinceIntro % (CYCLE * 2)) + CYCLE * 2) % (CYCLE * 2);
  if (cyclePos < CYCLE) {
    return <NauticalMap oceanLabel={wreck.ocean} placeLabel={wreck.place} />;
  }
  return mainVisual();
};

export const FullVideo: React.FC = () => {
  const { fps } = useVideoConfig();
  let cursorFrames = 0;
  let wreckCounter = 0;

  const rendered = SEGMENTS.map((seg) => {
    const OVERLAP = 12;
    const durFrames = Math.round(seg.dur * fps);
    const from = cursorFrames;
    cursorFrames += durFrames - OVERLAP;

    const segIndex = SEGMENTS.indexOf(seg);
    const audioSrc = staticFile(`voice/l_${String(segIndex).padStart(2, "0")}.mp3`);

    let body: React.ReactNode = null;

    if (seg.type === "teaser") {
      body = (
        <AbsoluteFill style={{ background: "#000" }}>
          <HullAboveWaterScene />
        </AbsoluteFill>
      );
    } else if (seg.type === "juego") {
      const split = Math.floor(durFrames * 0.55);
      body = (
        <>
          <Sequence from={0} durationInFrames={split}>
            <LevelOverviewCard />
          </Sequence>
          <Sequence from={split} durationInFrames={durFrames - split}>
            <MysteryManScene />
          </Sequence>
        </>
      );
    } else if (seg.type === "advertencia") {
      const half = Math.floor(durFrames / 2);
      body = (
        <>
          <Sequence from={0} durationInFrames={half}>
            <ArchivePhotoFrame
              src={staticFile("photos/prince_of_wales.jpg")}
              caption="HMS PRINCE OF WALES"
              credit="Foto: Royal Navy, dic. 1941 (dominio público, IWM A 6786)"
            />
            <RainOverlay opacity={0.35} />
          </Sequence>
          <Sequence from={half} durationInFrames={durFrames - half}>
            <ArchivePhotoFrame
              src={staticFile("photos/repulse.jpg")}
              caption="HMS REPULSE"
              credit="Foto: US Navy (dominio público)"
            />
            <RainOverlay opacity={0.35} />
          </Sequence>
        </>
      );
    } else if (seg.type === "cierre") {
      const overviewDur = Math.floor(durFrames * 0.6);
      body = (
        <>
          <Sequence from={0} durationInFrames={overviewDur}>
            <LevelOverviewCard allComplete />
          </Sequence>
          <Sequence from={overviewDur} durationInFrames={durFrames - overviewDur}>
            <ClosingCommentsScene />
          </Sequence>
        </>
      );
    } else if (seg.type === "nivel") {
      const perWreck = Math.floor(durFrames / seg.wrecks.length);
      body = (
        <>
          {seg.wrecks.map((w, i) => {
            wreckCounter += 1;
            const wStart = i * perWreck;
            const wDur = i === seg.wrecks.length - 1 ? durFrames - wStart : perWreck;
            const idx = wreckCounter;
            return (
              <Sequence key={w.name} from={wStart} durationInFrames={wDur}>
                <WreckVisual wreck={w} durFrames={wDur} progress={(idx - 1) / (TOTAL_WRECKS - 1)} />
                <LevelHud index={idx} total={TOTAL_WRECKS} name={w.name} currentLevel={seg.level} year={w.year} />
              </Sequence>
            );
          })}
        </>
      );
    }

    return (
      <Sequence key={seg.key} from={from} durationInFrames={durFrames}>
        {seg.type !== "teaser" && <AbsoluteFill style={{ background: "#0B1420" }} />}
        {body}
        <Audio src={audioSrc} />
      </Sequence>
    );
  });

  return <AbsoluteFill style={{ background: "#000" }}>{rendered}</AbsoluteFill>;
};

export const FULL_VIDEO_DURATION_FRAMES = Math.round(
  SEGMENTS.reduce((acc, s) => acc + s.dur, 0) * 30
);
