import React from "react";
import { AbsoluteFill } from "remotion";
import { LevelHud } from "./components/LevelHud";
import { TextPill } from "./components/TextPill";

// Composicion de prueba: solo para comparar fidelidad del HUD contra el original,
// antes de construir escenas reales.
export const TestHUD: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: "#0E2A3D" }}>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, #123145 0%, #0c2838 55%, #06161f 100%)",
        }}
      />
      {/* placeholder de barco plano, solo para encuadre */}
      <svg
        viewBox="0 0 400 140"
        width={420}
        style={{
          position: "absolute",
          left: "50%",
          top: "58%",
          transform: "translate(-50%, -50%)",
        }}
      >
        <rect x={20} y={70} width={360} height={30} rx={4} fill="#7C8691" />
        <rect x={60} y={40} width={120} height={34} rx={3} fill="#9AA3AC" />
        <rect x={250} y={20} width={10} height={60} fill="#555" />
        <rect x={300} y={10} width={10} height={70} fill="#555" />
        <polygon points="380,70 400,70 380,100" fill="#555" />
      </svg>

      <TextPill text="Holds Human Remains" top={120} />

      <LevelHud index={2} total={17} name="Lusitania" currentLevel={2} />
    </AbsoluteFill>
  );
};
