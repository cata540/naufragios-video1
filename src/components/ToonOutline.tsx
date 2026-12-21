import React from "react";

// Filtro SVG reutilizable: dilata el canal alfa del grupo y pinta un
// contorno negro alrededor de la silueta COMBINADA de todas las formas
// que esten dentro, sin importar cuantas piezas se superpongan.
// Asi nunca hay huecos entre partes de un personaje, aunque cada parte
// sea una forma simple sin su propio borde.
export const ToonOutlineDefs: React.FC<{ id: string; color?: string; radius?: number }> = ({
  id,
  color = "#161B20",
  radius = 4,
}) => (
  <defs>
    <filter id={id} x="-40%" y="-40%" width="180%" height="180%">
      <feMorphology operator="dilate" radius={radius} in="SourceAlpha" result="dilated" />
      <feFlood floodColor={color} result="black" />
      <feComposite in="black" in2="dilated" operator="in" result="outline" />
      <feMerge>
        <feMergeNode in="outline" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
  </defs>
);
