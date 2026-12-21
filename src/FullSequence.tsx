import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, staticFile } from "remotion";
import { DossierCard } from "./components/DossierCard";
import { PhotoCard } from "./components/PhotoCard";
import { WreckHull } from "./components/WreckHull";
import { Diver } from "./components/Diver";
import { LevelHud } from "./components/LevelHud";
import { SkyHillBg } from "./components/SkyHillBg";

const SwimScene: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 90], [1, 1.1]);
  const panX = interpolate(frame, [0, 90], [0, -25]);

  return (
    <AbsoluteFill style={{ background: "#3A4759", overflow: "hidden" }}>
      <AbsoluteFill
        style={{ transform: `scale(${zoom}) translateX(${panX}px)`, transformOrigin: "center" }}
      >
        <SkyHillBg />
        <AbsoluteFill
          style={{
            top: "40%",
            background: "linear-gradient(180deg, #4A8C92 0%, #2E7D8C 10%, #1E5E6E 55%, #154652 100%)",
          }}
        />
        <WreckHull x={60} y={340} width={1160} label="LUSITANIA" />
        <Diver x={430} y={185} scale={0.38} angle={-6} />
      </AbsoluteFill>
      <LevelHud index={2} total={17} name="LUSITANIA" currentLevel={1} />
    </AbsoluteFill>
  );
};

export const FullSequence: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={50}>
        <DossierCard title="RMS LUSITANIA" />
      </Sequence>
      <Sequence from={50} durationInFrames={50}>
        <PhotoCard
          imgSrc={staticFile("placeholder_photo.jpg")}
          caption="RMS LUSITANIA"
          credit="PHOTO: BAIN NEWS SERVICE / LIBRARY OF CONGRESS (PUBLIC DOMAIN)"
        />
      </Sequence>
      <Sequence from={100} durationInFrames={90}>
        <SwimScene />
      </Sequence>
    </AbsoluteFill>
  );
};
