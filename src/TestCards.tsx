import React from "react";
import { AbsoluteFill, Sequence, staticFile } from "remotion";
import { DossierCard } from "./components/DossierCard";
import { PhotoCard } from "./components/PhotoCard";
import { LevelHud } from "./components/LevelHud";
import { NauticalMap } from "./components/NauticalMap";
import { SecretVault } from "./components/SecretVault";
import { RestrictedZoneCard } from "./components/RestrictedZoneCard";

export const TestCards: React.FC = () => {
  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={45}>
        <DossierCard title="RMS LUSITANIA" />
      </Sequence>
      <Sequence from={45} durationInFrames={45}>
        <PhotoCard
          imgSrc={staticFile("placeholder_photo.jpg")}
          caption="RMS LUSITANIA"
          credit="PHOTO: BAIN NEWS SERVICE / LIBRARY OF CONGRESS (PUBLIC DOMAIN)"
        />
      </Sequence>
      <Sequence from={90} durationInFrames={80}>
        <NauticalMap oceanLabel="ATLÁNTICO" placeLabel="Old Head of Kinsale" />
      </Sequence>
      <Sequence from={170} durationInFrames={80}>
        <SecretVault />
      </Sequence>
      <Sequence from={250} durationInFrames={80}>
        <RestrictedZoneCard title="FUERA DE LA LEY" />
      </Sequence>
      <Sequence from={0} durationInFrames={90}>
        <AbsoluteFill>
          <LevelHud index={2} name="LUSITANIA" total={17} currentLevel={1} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};
