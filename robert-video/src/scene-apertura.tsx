import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, CENTER_Y, FONT, SAFE, ease, lin, mix, prog } from "./brand";
import { Sphere } from "./Logo";
import { FPS, T } from "./timeline";

const NOTIFS = [
  { n: "Martina", m: "¿precio del set?", h: "23:52" },
  { n: "Diego", m: "¿hacen envíos a Rosario?", h: "23:55" },
  { n: "Caro", m: "¿tienen el top en M?", h: "23:57" },
  { n: "Lucas", m: "¿siguen abiertos?", h: "23:58" },
];
const CARD_H = 150;
const GAP = 176;
const TOP0 = 520;
const SPHERE = 380;
const SX = 540;
const SY = CENTER_Y;
const DROP = [0.36, 0.3, 0.24, 0.2]; // cada caída dura menos: "cada vez más rápido"

const IconoWA: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill={C.whatsapp} />
    <path d="M32 14c-9.4 0-17 7.2-17 16.1 0 3.4 1.1 6.6 3 9.2L16 50l11.2-3.4c1.5.5 3.1.7 4.8.7 9.4 0 17-7.2 17-16.1S41.4 14 32 14z" fill="#fff" />
  </svg>
);

/** Escenas 1 + 2: gancho oscuro y aparición de Robert (las notificaciones son absorbidas por la esfera). */
export const Apertura: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  // fondo: negro → bg en 0,4 s desde 2,2 s
  const fondo = mix([0, 0, 0], [251, 251, 253], prog(frame, T.esfera, 0.4));

  // reloj: sale justo cuando empieza la absorción
  const relojOp = 1 - lin(frame, T.absorbe - 0.1, 0.2);
  const llegadas = T.notifs.map((s) => Math.min(1, lin(frame, s, 0.001)));
  const cuenta = llegadas.reduce((a, b) => a + b, 0);

  // esfera
  const aparece = prog(frame, T.esfera, 0.25);
  const crece = prog(frame, T.absorbe, 1.4);
  const pulsos = NOTIFS.reduce((acc, _, i) => {
    const tc = T.absorbe + 0.7 + i * 0.1;
    const d = t - tc;
    return acc + (d > 0 && d < 0.35 ? 0.028 * Math.sin((d / 0.35) * Math.PI) : 0);
  }, 0);
  const respira = t > T.absorbe + 1.6 ? 0.014 * Math.sin((t - T.absorbe - 1.6) * Math.PI) : 0; // respiración suave mientras habla
  const escala = (0.06 + 0.2 * aparece + 0.74 * crece) * (1 + pulsos + respira);
  const brillo = prog(frame, T.absorbe + 0.2, 1.3);

  return (
    <div style={{ position: "absolute", inset: 0, background: fondo, overflow: "hidden" }}>
      {/* reloj */}
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          top: SAFE.top + 10,
          fontFamily: FONT.titulo,
          fontWeight: 600,
          fontSize: 200,
          lineHeight: 1,
          letterSpacing: "-0.045em",
          color: C.dInk,
          opacity: relojOp,
        }}
      >
        23:58
      </div>

      {/* contador */}
      {cuenta > 0 && (
        <div
          style={{
            position: "absolute",
            left: SAFE.side,
            top: TOP0 + 3 * GAP + CARD_H + 48,
            display: "flex",
            alignItems: "center",
            gap: 18,
            fontFamily: FONT.ui,
            fontWeight: 600,
            fontSize: 46,
            color: C.alerta,
            opacity: 1 - lin(frame, T.absorbe, 0.2),
          }}
        >
          <span style={{ width: 22, height: 22, borderRadius: 11, background: C.alerta }} />
          <span>{Math.round(cuenta)} sin responder</span>
        </div>
      )}

      {/* brillo violeta detrás de la esfera */}
      <div
        style={{
          position: "absolute",
          left: SX - 560,
          top: SY - 560,
          width: 1120,
          height: 1120,
          borderRadius: 560,
          background: "radial-gradient(circle, rgba(175,82,222,0.34) 0%, rgba(175,82,222,0.14) 38%, rgba(175,82,222,0) 68%)",
          opacity: brillo,
          transform: `scale(${0.6 + 0.4 * brillo})`,
        }}
      />


      {/* notificaciones */}
      {NOTIFS.map((n, i) => {
        const ini = T.notifs[i];
        const caida = prog(frame, ini, DROP[i]);
        if (t < ini) return null;
        // cuántas llegaron después: cada una empuja a esta un casillero hacia abajo
        let slot = 0;
        for (let j = i + 1; j < NOTIFS.length; j++) slot += prog(frame, T.notifs[j], DROP[j]);
        const y0 = TOP0 + slot * GAP - (1 - caida) * 230;
        const x0 = SAFE.side;
        // absorción hacia el centro de la esfera
        const orden = NOTIFS.length - 1 - i; // la de arriba (más nueva) sale primero
        const a = prog(frame, T.absorbe + orden * 0.1, 0.8);
        const cx = x0 + 450;
        const cy = y0 + CARD_H / 2;
        const px = cx + (SX - cx) * a;
        const py = cy + (SY - cy) * a;
        const sc = 1 - 0.92 * a;
        const op = Math.min(1, lin(frame, ini, 0.12)) * (1 - interpolate(a, [0.78, 1], [0, 1], { extrapolateLeft: "clamp" }));
        if (op <= 0) return null;
        return (
          <div
            key={n.n}
            style={{
              position: "absolute",
              left: px - 450,
              top: py - CARD_H / 2,
              width: 900,
              height: CARD_H,
              borderRadius: 40,
              background: C.dSurface,
              transform: `scale(${sc})`,
              opacity: op,
              display: "flex",
              alignItems: "center",
              gap: 28,
              padding: "0 34px",
              boxSizing: "border-box",
            }}
          >
            <IconoWA s={78} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONT.ui }}>
                <span style={{ fontWeight: 600, fontSize: 38, color: C.dInk }}>{n.n}</span>
                <span style={{ fontWeight: 400, fontSize: 30, color: C.dMuted }}>{n.h}</span>
              </div>
              <div style={{ fontFamily: FONT.ui, fontWeight: 400, fontSize: 38, color: C.dInk, marginTop: 6, whiteSpace: "nowrap" }}>{n.m}</div>
            </div>
          </div>
        );
      })}
      {/* esfera: por delante, así las notificaciones entran en ella */}
      <div style={{ position: "absolute", left: SX - SPHERE / 2, top: SY - SPHERE / 2, transform: `scale(${escala})`, opacity: Math.min(1, aparece * 2) }}>
        <Sphere size={SPHERE} uid="ap" />
      </div>
    </div>
  );
};
