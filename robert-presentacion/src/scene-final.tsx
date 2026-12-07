import React from "react";
import { useCurrentFrame } from "remotion";
import { C, DEGRADE, FONT, SAFE, CENTER_Y, entrada, prog } from "./brand";
import { Lockup } from "./Logo";
import { T } from "./timeline";

type Linea = { t: string }[];
const TITULOS: Linea[][] = [
  [[{ t: "Responde" }], [{ t: "al instante." }]],
  [[{ t: "Con tu" }], [{ t: "información." }]],
  [[{ t: "Y si hace" }], [{ t: "falta, te pasa" }], [{ t: "la charla." }]],
];
const base: React.CSSProperties = { position: "absolute", left: SAFE.side, width: 900, fontFamily: FONT.titulo, fontWeight: 600 };

/** Escena 4: tres funciones sobre el degradé de marca (un corte por título). */
export const Funciones: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let i = 0;
  T.funciones.forEach((s, k) => {
    if (t >= s - 1e-6) i = k;
  });
  const tit = TITULOS[i];
  const alto = tit.length * 110 * 1.04;
  return (
    <div style={{ position: "absolute", inset: 0, background: DEGRADE, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -300, top: -300, width: 1300, height: 1300, borderRadius: 650, background: "radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 65%)" }} />
      <div style={{ ...base, top: CENTER_Y - alto / 2, fontSize: 110, lineHeight: 1.04, letterSpacing: "-0.045em", color: "#fff", ...entrada(frame, T.funciones[i]) }}>
        {tit.map((l, k) => (
          <div key={k} style={{ whiteSpace: "nowrap" }}>{l[0].t}</div>
        ))}
      </div>
    </div>
  );
};

/** Escena 5: cierre. */
export const Cierre: React.FC = () => {
  const frame = useCurrentFrame();
  const pb = prog(frame, T.boton, 0.3);
  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg }}>
      <div style={{ ...base, top: 420, fontSize: 150, lineHeight: 1.04, letterSpacing: "-0.045em", color: C.ink, ...entrada(frame, T.cierre) }}>
        <div>Probalo</div>
        <div>gratis.</div>
      </div>
      <div style={{ position: "absolute", left: SAFE.side, top: 790, fontFamily: FONT.ui, fontWeight: 400, fontSize: 46, color: C.muted, ...entrada(frame, T.boton - 0.1) }}>
        Te lo armamos a tu medida.
      </div>
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          top: 930,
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
          <path d="M29 7C16.8 7 7 15.7 7 26.4c0 4.3 1.6 8.3 4.3 11.4L8.6 49.5l11.7-3.9c2.7 1 5.6 1.5 8.7 1.5 12.2 0 22-8.7 22-19.7C51 15.7 41.2 7 29 7z" stroke="#fff" strokeWidth="4.4" strokeLinejoin="round" />
        </svg>
        Escribinos por WhatsApp
      </div>
      <div style={{ position: "absolute", left: SAFE.side, top: 1370, ...entrada(frame, T.pieCierre) }}>
        <Lockup width={250} uid="ft" />
        <div style={{ marginTop: 22, fontFamily: FONT.ui, fontWeight: 400, fontSize: 32, color: C.muted }}>un producto de Shale Labs</div>
      </div>
    </div>
  );
};
