import React from "react";

// Cielo gris-azulado oscuro con nubes suaves y una colina verde curva detras
// del agua, como en el canal de referencia (en vez del verde plano liso).
export const SkyHillBg: React.FC = () => {
  return (
    <>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, #C3CBCE 0%, #D4DADC 55%, #E2E6E7 100%)",
        }}
      />
      {[
        { left: "8%", top: "14%", w: 220, h: 50 },
        { left: "38%", top: "8%", w: 280, h: 60 },
        { left: "68%", top: "18%", w: 200, h: 44 },
      ].map((c, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: c.left,
            top: c.top,
            width: c.w,
            height: c.h,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.75)",
            filter: "blur(10px)",
          }}
        />
      ))}
      <div
        style={{
          position: "absolute",
          left: "-10%",
          top: "8%",
          width: "120%",
          height: 160,
          borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
          background: "#5A8A4A",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: "-10%",
          top: "16%",
          width: "120%",
          height: 120,
          borderRadius: "50% 50% 0 0 / 100% 100% 0 0",
          background: "#4C7A3E",
        }}
      />
    </>
  );
};
