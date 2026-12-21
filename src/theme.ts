export const LEVELS = [
  { n: 1, tag: "PERMISO", color: "#34D399" }, // verde menta
  { n: 2, tag: "TUMBA DE GUERRA", color: "#E8C98A" }, // caqui
  { n: 3, tag: "VIGILADO", color: "#3B82F6" }, // azul
  { n: 4, tag: "SECRETO", color: "#A855F7" }, // violeta
  { n: 5, tag: "TRATADO", color: "#22D3EE" }, // cian
  { n: 6, tag: "PELIGRO", color: "#EF4444" }, // rojo
] as const;

export const PANEL_BG = "#10161D";
export const PANEL_BORDER_DEFAULT = "#283241";

import { loadFont } from "@remotion/google-fonts/Baloo2";

const { fontFamily } = loadFont();
export const FONT_FAMILY = fontFamily;
