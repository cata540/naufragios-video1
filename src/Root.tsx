import React from "react";
import { Composition } from "remotion";
import { TestHUD } from "./TestHUD";
import { TestDiver } from "./TestDiver";
import { TestCards } from "./TestCards";
import { FullSequence } from "./FullSequence";
import { DiveEntry } from "./DiveEntry";
import { TestNewScenes } from "./TestNewScenes";
import { FullVideo } from "./FullVideo";
import { FullVideo2, segStarts } from "./FullVideo2";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TestHUD"
        component={TestHUD}
        durationInFrames={150}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="TestDiver"
        component={TestDiver}
        durationInFrames={90}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="TestCards"
        component={TestCards}
        durationInFrames={330}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="DiveEntry"
        component={DiveEntry}
        durationInFrames={240}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="TestNewScenes"
        component={TestNewScenes}
        durationInFrames={350}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FullVideo"
        component={FullVideo}
        durationInFrames={26090}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="Naufragios"
        component={FullVideo2}
        durationInFrames={segStarts(30).total}
        fps={30}
        width={1280}
        height={720}
      />
      <Composition
        id="FullSequence"
        component={FullSequence}
        durationInFrames={190}
        fps={30}
        width={1280}
        height={720}
      />
    </>
  );
};
