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
import { SecretVault } from "./components/SecretVault";
import { RestrictedZoneCard } from "./components/RestrictedZoneCard";
import { FactCallout } from "./components/FactCallout";
import { LevelVaultTransition } from "./components/LevelVaultTransition";
import { IncidentScene } from "./components/IncidentScene";
import { FlowDiveClip, DIVE_CLIPS } from "./components/FlowDiveClip";
import { AirGauge } from "./components/AirGauge";
import { DepthRuler } from "./components/DepthRuler";
import { PermitStampCard } from "./components/PermitStampCard";
import { CoordinateLockCard } from "./components/CoordinateLockCard";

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
  facts?: { value: string; label: string }[]; // cifras reales del guion (data/lines.json): víctimas, profundidad, fechas clave
  incident?: { kind: "torpedo" | "mine" | "bomb" | "collision" | "iceberg" | "storm" | "explosion"; label: string };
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
      { name: "RMS Lusitania", ocean: "ATLÁNTICO", place: "Old Head of Kinsale", visual: "photo", photoSrc: "photos/rms_lusitania.jpg", hullColor: "#6b7580", year: "1915", crewCaption: "Un solo torpedo. 18 minutos.", crewNight: false, facts: [{ value: "~1.200", label: "MUERTOS" }, { value: "90 M", label: "DE PROFUNDIDAD" }], incident: { kind: "torpedo", label: "Un solo torpedo del U-20. Hundido en 18 minutos." } },
      { name: "HMHS Britannic", ocean: "MAR EGEO", place: "Isla de Kea", visual: "dossier", year: "1916", crewCaption: "Jacques Cousteau lo encontró en 1975, tumbado de lado", crewNight: false, facts: [{ value: "120 M", label: "DE PROFUNDIDAD" }, { value: "<55 MIN", label: "EN HUNDIRSE" }], incident: { kind: "mine", label: "Chocó con una mina submarina alemana." } },
      { name: "SS Thistlegorm", ocean: "MAR ROJO", place: "Ras Mohammed", visual: "photo", photoSrc: "photos/ss_thistlegorm.jpg", hullColor: "#4a5b4a", year: "1941", facts: [{ value: "1941", label: "HUNDIDO POR BOMBARDEROS" }], incident: { kind: "bomb", label: "Hundido por bombarderos alemanes." } },
    ],
  },
  {
    key: "nivel2",
    dur: 119.199,
    type: "nivel",
    level: 2,
    wrecks: [
      { name: "MV Le Joola", ocean: "ATLÁNTICO", place: "Costa de Gambia", visual: "dossier", year: "2002", facts: [{ value: "~1.863", label: "MUERTOS" }], incident: { kind: "storm", label: "Sobrecargado, volcó en minutos en plena tormenta." } },
      { name: "MV Goya", ocean: "MAR BÁLTICO", place: "Costa polaca", visual: "photo", photoSrc: "photos/mv_goya.jpg", hullColor: "#5a6b78", year: "1945", facts: [{ value: "6-7 MIL", label: "MUERTOS" }, { value: "75 M", label: "DE PROFUNDIDAD" }], incident: { kind: "torpedo", label: "Dos torpedos del submarino soviético L-3. Partido en dos." } },
      { name: "MV Doña Paz", ocean: "MAR DE SIBUYAN", place: "Filipinas", visual: "dossier", year: "1987", crewCaption: "Sobrecargado muy por encima de su límite", crewNight: true, facts: [{ value: "+4.000", label: "MUERTOS" }], incident: { kind: "collision", label: "Chocó con el petrolero MT Vector. Fuego y pánico." } },
    ],
  },
  {
    key: "nivel3",
    dur: 102.955,
    type: "nivel",
    level: 3,
    wrecks: [
      { name: "Bretagne", ocean: "MEDITERRÁNEO", place: "Mers-el-Kébir", visual: "photo", photoSrc: "photos/bretagne.jpg", hullColor: "#3d4a52", year: "1940", crewCaption: "Operación Catapult, por orden directa de Churchill", crewNight: false, facts: [{ value: "~977", label: "MUERTOS A BORDO" }], incident: { kind: "explosion", label: "Una explosión en su santabárbara, atacado por la Royal Navy." } },
      { name: "USS Utah", ocean: "PACÍFICO", place: "Pearl Harbor", visual: "hull", year: "1941", crewCaption: "Peter Tomich se quedó abajo asegurando las calderas", crewNight: false, facts: [{ value: "58", label: "MUERTOS" }], incident: { kind: "torpedo", label: "Dos torpedos japoneses lo hicieron volcar en minutos." } },
    ],
  },
  {
    key: "nivel4",
    dur: 112.09,
    type: "nivel",
    level: 4,
    wrecks: [
      { name: "U-166", ocean: "GOLFO DE MÉXICO", place: "Delta del Misisipi", visual: "dossier", year: "1942", facts: [{ value: "1.500 M", label: "DE PROFUNDIDAD" }], incident: { kind: "explosion", label: "Hundido por un guardacostas estadounidense tras atacar al Robert E. Lee." } },
      {
        name: "K-129",
        ocean: "OCÉANO PACÍFICO",
        place: "Clasificado",
        visual: "archive",
        photoSrc: "photos/k129.jpg",
        photoCredit: "Foto: CIA (dominio público, circa 1968)",
        year: "1968",
        facts: [{ value: "98", label: "TRIPULANTES" }],
        incident: { kind: "explosion", label: "Se hundió por una causa que la URSS nunca aclaró del todo." },
      },
    ],
  },
  { key: "advertencia", dur: 56.96, type: "advertencia" },
  {
    key: "nivel5",
    dur: 92.653,
    type: "nivel",
    level: 5,
    wrecks: [{ name: "RMS Titanic", ocean: "ATLÁNTICO NORTE", place: "3.800 metros", visual: "photo", photoSrc: "photos/rms_titanic.jpg", hullColor: "#30383f", year: "1912", crewCaption: "Robert Ballard, el mismo que exploró el Lusitania", crewNight: true, facts: [{ value: "+1.500", label: "MUERTOS" }, { value: "3.800 M", label: "DE PROFUNDIDAD" }, { value: "1985", label: "BALLARD LO ENCUENTRA" }, { value: "600 M", label: "ENTRE LAS DOS SECCIONES" }, { value: "2001/2012", label: "CONVENIO UNESCO" }], incident: { kind: "iceberg", label: "Chocó con un iceberg en su viaje inaugural." } }],
  },
  {
    key: "nivel6",
    dur: 110.508,
    type: "nivel",
    level: 6,
    wrecks: [
      { name: "SS Andrea Doria", ocean: "ATLÁNTICO", place: "Frente a Nantucket", visual: "dossier", year: "1956", crewCaption: "El Everest del buceo", crewNight: true, facts: [{ value: "46", label: "MUERTOS" }, { value: "70 M", label: "DE PROFUNDIDAD" }], incident: { kind: "collision", label: "Colisionó de noche con el MS Stockholm." } },
      { name: "SS Kielce", ocean: "CANAL DE LA MANCHA", place: "Folkestone", visual: "gauge", year: "1967", facts: [{ value: "1967", label: "EXPLOSIÓN ACCIDENTAL" }], incident: { kind: "explosion", label: "Parte de su munición de guerra explotó de forma accidental." } },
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

function hashStr(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

const WreckVisual: React.FC<{ wreck: Wreck; durFrames: number; progress: number; level: number }> = ({
  wreck,
  durFrames,
  progress,
  level,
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
      return (
        <PhotoCard
          caption={wreck.name.toUpperCase()}
          hullColor={wreck.hullColor ?? "#8a929c"}
          photoSrc={wreck.photoSrc}
        />
      );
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

  // Ninguna pantalla aguanta más de unos segundos seguidos. En vez de
  // alternar siempre las mismas 2 vistas (mapa / visual principal) para
  // TODO el pecio -aunque dure 60-90s-, rotamos entre 3 bloques distintos:
  // mapa, visual principal, y un tercer "beat" que depende del nivel
  // (zona restringida en nivel VIGILADO, bóveda secreta en nivel SECRETO,
  // o un primer plano humano/solemne en el resto). El orden de arranque y
  // la duración de cada bloque varían por pecio (seed = nombre), para que
  // no se sienta metronómico ni se repita el mismo patrón en cada nivel.
  // 22-dic: para nivel 1-2 siempre caía en el mismo UrnSpotlightScene
  // (Katy: "repetido mil veces"). Ahora rota entre 3 pantallas distintas
  // según el pecio, igual que hace la competencia con documento/
  // coordenadas/urna, no la misma composición para todos.
  const extraBeats: (() => React.ReactNode)[] = [];
  if (level === 4) {
    extraBeats.push(() => <SecretVault />);
  } else if (level === 3) {
    extraBeats.push(() => <RestrictedZoneCard title={wreck.place.toUpperCase()} />);
  } else {
    extraBeats.push(() => (
      <UrnSpotlightScene
        caption="Lo que queda, todavía ahí abajo"
        variant={wreck.visual === "hull" ? "ring" : "locker"}
        tag={wreck.place.toUpperCase()}
      />
    ));
    extraBeats.push(() => <PermitStampCard place={wreck.place} year={wreck.year} />);
    extraBeats.push(() => <CoordinateLockCard seedKey={wreck.name} />);
  }

  const riskBeat = () => (
    <StatGauge
      label={wreck.incident ? wreck.incident.label.slice(0, 26).toUpperCase() : "ESTADO DEL PECIO"}
      value={0.55 + (hashStr(wreck.name + "risk") % 40) / 100}
      danger={0.6}
    />
  );

  // 22-dic: antes una sola pantalla "factsBeat" ciclaba internamente
  // entre las cifras cada 4s — pero el array `beats` la trataba como UN
  // beat, así que con 2 cifras ocupaba el mismo hueco que cualquier otra
  // pantalla sin sumar variedad real. Ahora cada cifra es su propio beat.
  const factBeats = (wreck.facts ?? []).map((f) => () => <FactCallout value={f.value} label={f.label} />);

  const incidentBeat = () =>
    wreck.incident ? <IncidentScene kind={wreck.incident.kind} label={wreck.incident.label} /> : null;

  const diveClipSrc = DIVE_CLIPS[hashStr(wreck.name + "dive") % DIVE_CLIPS.length];
  const showGauges = hashStr(wreck.name + "gauge") % 2 === 0;
  const diveBeat = () => (
    <>
      <FlowDiveClip src={diveClipSrc} />
      {showGauges && (
        <>
          <DepthRuler x={1120} y={120} height={170} startFrame={8} />
          <AirGauge x={70} y={90} height={180} startFrame={8} durationFrames={160} />
        </>
      )}
    </>
  );

  const seed = hashStr(wreck.name);
  const beats = [
    () => <NauticalMap oceanLabel={wreck.ocean} placeLabel={wreck.place} />,
    mainVisual,
    ...extraBeats,
    diveBeat,
    riskBeat,
    ...factBeats,
    ...(wreck.incident ? [incidentBeat] : []),
  ];
  const rotation = seed % beats.length;
  const orderedBeats = beats.map((_, i) => beats[(i + rotation) % beats.length]);

  // 22-dic, corrección sobre corrección: el documento de tarea es
  // explícito — NO alargar el beat para rellenar tiempo (la competencia
  // corta RÁPIDO, 2-6s, nunca sostiene la misma pantalla). La solución al
  // repetido es SIEMPRE más beats distintos (ver más abajo, array
  // `beats` ampliado), nunca beats más largos. BEAT_LEN vuelve a ser
  // corto y fijo, igual que antes de mi intento fallido de estirarlo.
  const BEAT_LEN = Math.round((5 + (seed % 3)) * fps); // 5-7s, varía por pecio
  const TOTAL_CYCLE = BEAT_LEN * orderedBeats.length;
  const sinceIntro = localFrame - introDur;
  const cyclePos = ((sinceIntro % TOTAL_CYCLE) + TOTAL_CYCLE) % TOTAL_CYCLE;
  const beatIndex = Math.min(orderedBeats.length - 1, Math.floor(cyclePos / BEAT_LEN));
  return orderedBeats[beatIndex]();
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
                <WreckVisual wreck={w} durFrames={wDur} progress={(idx - 1) / (TOTAL_WRECKS - 1)} level={seg.level} />
                <LevelHud index={idx} total={TOTAL_WRECKS} name={w.name} currentLevel={seg.level} year={w.year} />
              </Sequence>
            );
          })}
          <Sequence from={0} durationInFrames={Math.min(80, durFrames)}>
            <LevelVaultTransition level={seg.level} />
          </Sequence>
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
