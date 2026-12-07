import React from "react";
import { useCurrentFrame } from "remotion";
import { C, CENTER_Y, FONT, SAFE, entrada, prog } from "./brand";
import { Lockup } from "./Logo";
import { T } from "./timeline";

const TITULOS = [
  { lineas: [[{ t: "A cualquier" }], [{ t: "hora." }]] },
  { lineas: [[{ t: "Con tus" }], [{ t: "precios" }], [{ t: "reales." }]] },
  { lineas: [[{ t: "Y si hace" }], [{ t: "falta, " }, { t: "te pasa", v: true }], [{ t: "la charla.", v: true }]] },
];

const base: React.CSSProperties = { position: "absolute", left: SAFE.side, width: 900, fontFamily: FONT.titulo, fontWeight: 600 };

/** Escena 4: tres títulos, uno por corte seco. */
export const Titulos: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let i = 0;
  T.titulos.forEach((s, k) => {
    if (t >= s - 1e-6) i = k;
  });
  const tit = TITULOS[i];
  const alto = tit.lineas.length * 110 * 1.04;
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg }}>
      <div style={{ ...base, top: CENTER_Y - alto / 2, fontSize: 110, lineHeight: 1.04, letterSpacing: "-0.045em", color: C.ink, ...entrada(frame, T.titulos[i]) }}>
        {tit.lineas.map((l, k) => (
          <div key={k} style={{ whiteSpace: "nowrap" }}>
            {l.map((p, j) => (
              <span key={j} style={{ color: (p as { v?: boolean }).v ? C.primaryText : C.ink }}>{p.t}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

/** Escena 5: logo (esfera crece 0,6 s, palabra barre de izquierda a derecha 0,6 s). */
export const LogoEscena: React.FC = () => {
  const frame = useCurrentFrame();
  const esfera = prog(frame, T.logo, 0.6);
  const palabra = prog(frame, T.palabra, 0.6);
  const ANCHO = 820;
  const alto = (ANCHO * 48) / 186;
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg }}>
      <div style={{ position: "absolute", left: (1080 - ANCHO) / 2, top: CENTER_Y - alto / 2 - 40 }}>
        <Lockup width={ANCHO} uid="lg" esfera={esfera} palabra={palabra} />
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1080,
          top: CENTER_Y + alto / 2 + 20,
          textAlign: "center",
          fontFamily: FONT.ui,
          fontWeight: 400,
          fontSize: 36,
          color: C.muted,
          ...entrada(frame, T.subtitulo),
        }}
      >
        Un producto de Shale Labs
      </div>
    </div>
  );
};

/** Escena 6: cierre. */
export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const pb = prog(frame, T.boton, 0.3);
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg }}>
      <div style={{ ...base, top: 520, fontSize: 150, lineHeight: 1.04, letterSpacing: "-0.045em", color: C.ink, ...entrada(frame, T.cierre) }}>
        <div>Probalo</div>
        <div>gratis.</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          top: 960,
          height: 124,
          borderRadius: 30,
          background: C.primary,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          gap: 26,
          padding: "0 54px 0 46px",
          fontFamily: FONT.ui,
          fontWeight: 600,
          fontSize: 44,
          transformOrigin: "0% 50%",
          opacity: Math.min(1, pb * 2),
          transform: `translateY(${(1 - pb) * 36}px)`,
        }}
      >
        <svg width="58" height="58" viewBox="0 0 58 58" fill="none">
          <path d="M29 7C16.800 7 7 15.700 7 26.400c0 4.300 1.600 8.300 4.300 11.400L8.600 49.500l11.700-3.900c2.700 1 5.600 1.500 8.700 1.500 12.200 0 22-8.700 22-19.700C51 15.700 41.200 7 29 7z" stroke="#fff" strokeWidth="4.400" strokeLinejoin="round" />
        </svg>
        Escribinos por WhatsApp
      </div>
      <div style={{ position: "absolute", left: SAFE.side, top: 1390, ...entrada(frame, T.pie) }}>
        <Lockup width={250} uid="ft" />
        <div style={{ marginTop: 22, fontFamily: FONT.ui, fontWeight: 400, fontSize: 32, color: C.muted }}>un producto de Shale Labs</div>
      </div>
    </div>
  );
};
