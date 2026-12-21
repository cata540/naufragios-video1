import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate } from "remotion";
import { Diver } from "./components/Diver";
import { WreckHull } from "./components/WreckHull";
import { LevelHud } from "./components/LevelHud";
import { SkyHillBg } from "./components/SkyHillBg";

export const TestDiver: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 90], [1, 1.1]);
  const panX = interpolate(frame, [0, 90], [0, -25]);

  return (
    <AbsoluteFill style={{ background: "#3A4759", overflow: "hidden" }}>
      <AbsoluteFill
        style={{
          transform: `scale(${zoom}) translateX(${panX}px)`,
          transformOrigin: "center",
        }}
      >
        <SkyHillBg />
        <AbsoluteFill
          style={{
            top: "40%",
            background:
              "linear-gradient(180deg, #4A8C92 0%, #2E7D8C 10%, #1E5E6E 55%, #154652 100%)",
          }}
        />

        <WreckHull x={60} y={340} width={1160} label="UPTURNED HULL" />
        <Diver x={430} y={185} scale={0.38} angle={-6} />
      </AbsoluteFill>

      <LevelHud index={1} total={17} name="USS Monitor" currentLevel={1} />
    </AbsoluteFill>
  );
};
