import React from "react";
import { useCurrentFrame } from "remotion";
import { C, CENTER_Y, FONT, SAFE, lin, prog } from "./brand";
import { Sphere } from "./Logo";
import { FPS, T } from "./timeline";

const W = 900;
const H = 790;
const TOP = CENTER_Y - H / 2; // 520
const HEAD = 120;
const PAD = 40;
const Y = { m1: TOP + HEAD + PAD, razon: 0, m2: 0, m3: 0, pastilla: 0 };
Y.razon = Y.m1 + 104 + 28;
Y.m2 = Y.razon + 40 + 28;
Y.m3 = Y.m2 + 104 + 28;
Y.pastilla = Y.m3 + 104 + 34;

const Burbuja: React.FC<{ t0: number; y: number; lado: "cliente" | "robert"; children: string }> = ({ t0, y, lado, children }) => {
  const frame = useCurrentFrame();
  if (frame < t0 * FPS) return null;
  const p = prog(frame, t0, 0.3);
  const robert = lado === "robert";
  return (
    <div
      style={{
        position: "absolute",
        top: y,
        [robert ? "right" : "left"]: PAD,
        // pop de escala 0,9 → 1 desde la esquina de la cola (cliente: abajo-izquierda; Robert: abajo-derecha)
        transformOrigin: robert ? "100% 100%" : "0% 100%",
        transform: `scale(${0.9 + 0.1 * p})`,
        opacity: lin(frame, t0, 0.15),
        background: robert ? C.primary : C.bubbleCliente,
        color: robert ? "#fff" : C.ink,
        fontFamily: FONT.ui,
        fontWeight: 400,
        fontSize: 40,
        lineHeight: "52px",
        padding: "26px 36px",
        borderRadius: 44,
        [robert ? "borderBottomRightRadius" : "borderBottomLeftRadius"]: 12,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </div>
  );
};

const FilaRazon: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t < T.razon) return null;
  const texto = "CONSULTÓ STOCK · NEGRO M = 2";
  const n = Math.ceil(texto.length * Math.min(1, lin(frame, T.razon, 0.5)));
  const pulso = 0.75 + 0.25 * Math.sin((t - T.razon) * Math.PI * 2.4 - Math.PI / 2); // 0,5 → 1
  return (
    <div style={{ position: "absolute", left: PAD + 6, top: Y.razon, height: 40, display: "flex", alignItems: "center", gap: 16, opacity: lin(frame, T.razon, 0.12) }}>
      <span style={{ width: 14, height: 14, borderRadius: 7, background: C.primary, opacity: pulso }} />
      <span style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, letterSpacing: "0.04em", color: C.muted, whiteSpace: "pre" }}>{texto.slice(0, n)}</span>
    </div>
  );
};

export const Chat: React.FC = () => {
  const frame = useCurrentFrame();
  const pastilla = prog(frame, T.pastilla, 0.3);
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg }}>
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          top: TOP,
          width: W,
          height: H,
          borderRadius: 56,
          background: C.surface2,
          border: `1px solid ${C.border}`,
          boxShadow: "0 30px 80px rgba(29,29,31,0.10)",
          overflow: "hidden",
        }}
      >
        {/* cabecera */}
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: HEAD, background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 22, paddingLeft: 40, boxSizing: "border-box" }}>
          <Sphere size={60} uid="hd" />
          <div style={{ fontFamily: FONT.ui, fontSize: 36, color: C.ink, whiteSpace: "nowrap" }}>
            <span style={{ fontWeight: 600 }}>Casa Olmo</span>
            <span style={{ fontWeight: 400, color: C.muted }}> · Atiende Robert</span>
          </div>
        </div>
        {/* mensajes: coordenadas relativas a la tarjeta */}
        <div style={{ position: "absolute", left: 0, top: -TOP, width: W, height: 1920 }}>
          <Burbuja t0={T.burbuja1} y={Y.m1} lado="cliente">¿Tenés el negro en M?</Burbuja>
          <FilaRazon />
          <Burbuja t0={T.burbuja2} y={Y.m2} lado="robert">Sí, quedan 2. ¿Te lo reservo?</Burbuja>
          <Burbuja t0={T.burbuja3} y={Y.m3} lado="cliente">¡Dale!</Burbuja>
          {frame >= T.pastilla * FPS && (
            <div
              style={{
                position: "absolute",
                left: PAD,
                top: Y.pastilla,
                height: 84,
                borderRadius: 42,
                background: C.success,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                gap: 18,
                padding: "0 38px 0 22px",
                fontFamily: FONT.ui,
                fontWeight: 600,
                fontSize: 38,
                transformOrigin: "0% 50%",
                transform: `scale(${0.9 + 0.1 * pastilla})`,
                opacity: lin(frame, T.pastilla, 0.15),
              }}
            >
              <svg width="44" height="44" viewBox="0 0 44 44">
                <circle cx="22" cy="22" r="22" fill="#fff" />
                <path d="M12.5 22.8l6.2 6.2 12.8-13.6" fill="none" stroke={C.success} strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Venta cerrada
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
