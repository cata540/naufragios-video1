import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { LevelOverviewCard } from "./components/LevelOverviewCard";
import { MysteryManScene } from "./components/MysteryManScene";
import { ArchivePhotoFrame } from "./components/ArchivePhotoFrame";
import { StatGauge } from "./components/StatGauge";
import { UrnSpotlightScene } from "./components/UrnSpotlightScene";

export const TestNewScenes: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={70}>
        <LevelOverviewCard activeLevel={3} />
      </Sequence>
      <Sequence from={70} durationInFrames={70}>
        <MysteryManScene leftIcon="🚢" rightIcon="🛳️" />
      </Sequence>
      <Sequence from={140} durationInFrames={70}>
        <ArchivePhotoFrame
          src={staticFile("placeholder_photo.jpg")}
          caption="SUBMARINO SOVIÉTICO"
          credit="FOTO: ARCHIVO PÚBLICO"
        />
      </Sequence>
      <Sequence from={210} durationInFrames={70}>
        <StatGauge label="RADIOACTIVIDAD" value={0.85} danger={0.7} />
      </Sequence>
      <Sequence from={280} durationInFrames={70}>
        <UrnSpotlightScene caption="Sigue dentro, con sus compañeros" variant="ring" />
      </Sequence>
    </AbsoluteFill>
  );
};
