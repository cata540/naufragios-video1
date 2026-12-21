import React from "react";
import { FONT_FAMILY } from "../theme";

export const TextPill: React.FC<{
  text: string;
  bg?: string;
  color?: string;
  top: number;
  rotate?: number;
}> = ({ text, bg = "#141A22", color = "#fff", top, rotate = 0 }) => (
  <div
    style={{
      position: "absolute",
      top,
      left: "50%",
      transform: `translateX(-50%) rotate(${rotate}deg)`,
      background: bg,
      color,
      fontFamily: FONT_FAMILY,
      fontWeight: 800,
      fontSize: 26,
      letterSpacing: 0.5,
      padding: "12px 30px",
      borderRadius: 999,
      whiteSpace: "nowrap",
      boxShadow: "0 6px 16px rgba(0,0,0,0.3)",
    }}
  >
    {text.toUpperCase()}
  </div>
);
