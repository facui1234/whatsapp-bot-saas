import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT, SAFE, entrada, lin, prog } from "./brand";
import { Sphere } from "./Logo";
import { FPS, T } from "./timeline";

type Rubro = { label: string[]; negocio: string; cliente: string; razon: string; robert: string };
const RUBROS: Rubro[] = [
  { label: ["Consultorios"], negocio: "Consultorio Alba", cliente: "¿Tienen turno esta semana?", razon: "REVISÓ LA AGENDA", robert: "Sí, hay lugar el jueves por la mañana. ¿Te lo agendo?" },
  { label: ["Comercios"], negocio: "Casa Olmo", cliente: "¿Tenés el negro en M?", razon: "CONSULTÓ STOCK · NEGRO M = 2", robert: "Sí, quedan 2. ¿Te lo reservo?" },
  { label: ["Asesores", "financieros"], negocio: "Asesoría Norte", cliente: "¿Qué necesito para empezar a invertir?", razon: "REVISÓ LOS REQUISITOS", robert: "Te explico los pasos y, si querés, te paso con un asesor." },
  { label: ["Estudios", "jurídicos"], negocio: "Estudio Lagos", cliente: "Necesito una consulta por un contrato.", razon: "DERIVÓ AL ESTUDIO", robert: "Claro. Te paso con el estudio para coordinar." },
];

const CARD_TOP = 730;
const CARD_H = 570;
const HEAD = 120;
const PAD = 40;
// tiempos dentro de cada tarjeta (s desde su corte)
export const DENTRO = { cliente: 0.3, razon: 0.55, robert: 0.95 };

const Pop: React.FC<{ t0: number; lado: "cliente" | "robert"; children: React.ReactNode; style?: React.CSSProperties }> = ({ t0, lado, children, style }) => {
  const frame = useCurrentFrame();
  if (frame < t0 * FPS) return null;
  const p = prog(frame, t0, 0.3);
  const robert = lado === "robert";
  return (
    <div
      style={{
        alignSelf: robert ? "flex-end" : "flex-start",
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
        maxWidth: 700,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Razon: React.FC<{ t0: number; texto: string }> = ({ t0, texto }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (t < t0) return null;
  const n = Math.ceil(texto.length * Math.min(1, lin(frame, t0, 0.35)));
  const pulso = 0.75 + 0.25 * Math.sin((t - t0) * Math.PI * 2.4 - Math.PI / 2);
  return (
    <div style={{ height: 40, display: "flex", alignItems: "center", gap: 16, paddingLeft: 6, opacity: lin(frame, t0, 0.1) }}>
      <span style={{ width: 14, height: 14, borderRadius: 7, background: C.primary, opacity: pulso }} />
      <span style={{ fontFamily: FONT.mono, fontWeight: 500, fontSize: 24, letterSpacing: "0.04em", color: C.muted, whiteSpace: "pre" }}>{texto.slice(0, n)}</span>
    </div>
  );
};

/** Escena 3: una tarjeta por rubro, corte seco entre rubros. */
export const Industrias: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  let i = 0;
  T.industrias.forEach((s, k) => {
    if (t >= s - 1e-6) i = k;
  });
  const r = RUBROS[i];
  const t0 = T.industrias[i];
  const deriva = 0.988 + 0.012 * ((t - t0) / 1.5); // movimiento lento de cámara (nunca pasa de 1,0: respeta el margen)
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg }}>
      {/* rubro */}
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          top: CARD_TOP - 60 - 230,
          width: 900,
          height: 230,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          fontFamily: FONT.titulo,
          fontWeight: 600,
          fontSize: 96,
          lineHeight: 1.04,
          letterSpacing: "-0.045em",
          color: C.ink,
          ...entrada(frame, t0),
        }}
      >
        {r.label.map((l) => (
          <div key={l} style={{ whiteSpace: "nowrap" }}>{l}</div>
        ))}
      </div>

      {/* tarjeta de chat */}
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          top: CARD_TOP,
          width: 900,
          height: CARD_H,
          borderRadius: 56,
          background: C.surface2,
          border: `1px solid ${C.border}`,
          boxShadow: "0 30px 80px rgba(29,29,31,0.10)",
          overflow: "hidden",
          transform: `scale(${deriva})`,
          transformOrigin: "50% 40%",
        }}
      >
        <div style={{ height: HEAD, background: C.surface, borderBottom: `1px solid ${C.border}`, display: "flex", alignItems: "center", gap: 22, paddingLeft: 40, boxSizing: "border-box" }}>
          <Sphere size={60} uid="ind" />
          <div style={{ fontFamily: FONT.ui, fontSize: 36, color: C.ink, whiteSpace: "nowrap" }}>
            <span style={{ fontWeight: 600 }}>{r.negocio}</span>
            <span style={{ fontWeight: 400, color: C.muted }}> · Atiende Robert</span>
          </div>
        </div>
        <div style={{ padding: `${PAD}px ${PAD}px`, display: "flex", flexDirection: "column", gap: 26 }}>
          <Pop t0={t0 + DENTRO.cliente} lado="cliente">{r.cliente}</Pop>
          <Razon t0={t0 + DENTRO.razon} texto={r.razon} />
          <Pop t0={t0 + DENTRO.robert} lado="robert">{r.robert}</Pop>
        </div>
      </div>
    </div>
  );
};
