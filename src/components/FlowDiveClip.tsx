import React from "react";
import { AbsoluteFill, Loop, OffthreadVideo, staticFile, useVideoConfig } from "remotion";

// Lista de clips reales generados en Flow que se usan en la rotación.
// "dive_entry_flow.mp4" se excluye a propósito (bug 3.5.1 de
// TAREA_CLAUDE_CODE.md): lleva un buzo de traje NEGRO con correas
// naranjas, un personaje distinto del traje ROJO de los otros 3 — mezclar
// los dos hacía que "el buzo fuera otra persona" según el naufragio. La
// solución rápida es dejar solo los 3 clips consistentes; si Katy quiere
// recuperar ese clip, hay que regenerarlo en Flow con el prompt de traje
// rojo para que combine.
export const DIVE_CLIPS: string[] = ["dive_arm_touch.mp4", "dive_mask_closeup.mp4", "dive_ascend.mp4"];

// Duración real (en segundos, medida con ffprobe) de cada clip: hace falta
// para que el <Loop> no se quede congelado en el último fotograma cuando el
// beat dura más que el clip.
const CLIP_DURATION_SECONDS: Record<string, number> = {
  "dive_entry_flow.mp4": 8.042667,
  "dive_arm_touch.mp4": 4.032,
  "dive_mask_closeup.mp4": 4.032,
  "dive_ascend.mp4": 4.032,
};

// "dive_ascend.mp4" salió vertical (360x640) de Flow, el resto del vídeo es
// horizontal (bug 3.5.2). En vez de recortarlo con cover (se vería con zoom
// roto) o descartarlo, se centra con contain sobre un fondo relleno con el
// mismo clip ampliado y desenfocado, como hacen los vídeos verticales
// insertados en un vídeo horizontal.
const VERTICAL_CLIPS = new Set(["dive_ascend.mp4"]);

export const FlowDiveClip: React.FC<{ src?: string }> = ({ src }) => {
  const { fps } = useVideoConfig();
  const clipName = src ?? DIVE_CLIPS[0];
  const durationSeconds = CLIP_DURATION_SECONDS[clipName] ?? 4.032;
  const loopDur = Math.round(durationSeconds * fps);
  const isVertical = VERTICAL_CLIPS.has(clipName);

  if (isVertical) {
    return (
      <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
        <Loop durationInFrames={loopDur}>
          <OffthreadVideo
            src={staticFile(clipName)}
            style={{
              position: "absolute",
              width: "100%",
              height: "100%",
              objectFit: "cover",
              filter: "blur(30px) brightness(0.55)",
              transform: "scale(1.15)",
            }}
          />
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
            <OffthreadVideo src={staticFile(clipName)} style={{ height: "100%", width: "auto" }} />
          </AbsoluteFill>
        </Loop>
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Loop durationInFrames={loopDur}>
        <OffthreadVideo
          src={staticFile(clipName)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Loop>
    </AbsoluteFill>
  );
};
