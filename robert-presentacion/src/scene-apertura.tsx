import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, CENTER_Y, FONT, SAFE, entrada, lin, prog } from "./brand";
import { Lockup, Sphere } from "./Logo";
import { FPS, T } from "./timeline";

const NOTIFS = [
  { n: "Martina", m: "¿Tienen turno para el jueves?", h: "9:12" },
  { n: "Diego", m: "¿Hacen envíos a Rosario?", h: "9:14" },
  { n: "Caro", m: "¿Me pasan el presupuesto?", h: "9:15" },
  { n: "Lucas", m: "¿Atienden por obra social?", h: "9:16" },
];
const CARD_H = 150;
const GAP = 172;
const TOP0 = 660;
const SPHERE = 380;
const SX = 540;
const SY = CENTER_Y;
const DROP = [0.36, 0.3, 0.24, 0.2];
// logo final: 820 px de ancho, centrado
const LOGO_W = 820;
const LK = LOGO_W / 186;
const LOGO_LEFT = (1080 - LOGO_W) / 2;
const LOGO_H = 48 * LK;
const LOGO_TOP = 740;
const SPH_FIN = { x: LOGO_LEFT + 24 * LK, y: LOGO_TOP + 24 * LK, s: (36 * LK) / SPHERE };

const IconoWA: React.FC<{ s: number }> = ({ s }) => (
  <svg width={s} height={s} viewBox="0 0 64 64">
    <rect width="64" height="64" rx="15" fill={C.whatsapp} />
    <path d="M32 14c-9.4 0-17 7.2-17 16.1 0 3.4 1.1 6.6 3 9.2L16 50l11.2-3.4c1.5.5 3.1.7 4.8.7 9.4 0 17-7.2 17-16.1S41.4 14 32 14z" fill="#fff" />
  </svg>
);

/** Escenas 1 + 2: mensajes que no paran → la esfera los absorbe → se vuelve el logo. */
export const Apertura: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;

  const titularOp = 1 - lin(frame, T.absorbe - 0.1, 0.25);
  const llegadas = T.notifs.map((s) => Math.min(1, lin(frame, s, 0.001)));
  const cuenta = llegadas.reduce((a, b) => a + b, 0);

  const aparece = prog(frame, T.esfera, 0.25);
  const crece = prog(frame, T.absorbe, 0.9);
  const morph = prog(frame, T.morph, 0.6);
  const pulsos = NOTIFS.reduce((acc, _, i) => {
    const tc = T.absorbe + 0.45 + i * 0.07;
    const d = t - tc;
    return acc + (d > 0 && d < 0.35 ? 0.028 * Math.sin((d / 0.35) * Math.PI) : 0);
  }, 0);
  const base = (0.06 + 0.2 * aparece + 0.74 * crece) * (1 + pulsos);
  const escala = base + (SPH_FIN.s - base) * morph; // hacia el tamaño que tiene en el logo
  const cx = SX + (SPH_FIN.x - SX) * morph;
  const cy = SY + (SPH_FIN.y - SY) * morph;
  const brillo = prog(frame, T.absorbe + 0.2, 0.9) * (1 - morph);

  return (
    <div style={{ position: "absolute", inset: 0, background: C.bg, overflow: "hidden" }}>
      {/* titular */}
      <div
        style={{
          position: "absolute",
          left: SAFE.side,
          top: SAFE.top + 20,
          fontFamily: FONT.titulo,
          fontWeight: 600,
          fontSize: 130,
          lineHeight: 1.04,
          letterSpacing: "-0.045em",
          color: C.ink,
          opacity: titularOp * entrada(frame, T.titular).opacity,
          transform: entrada(frame, T.titular).transform,
        }}
      >
        <div>Mensajes</div>
        <div>todo el día.</div>
      </div>

      {/* contador */}
      {cuenta > 0 && (
        <div
          style={{
            position: "absolute",
            left: SAFE.side,
            top: TOP0 + 3 * GAP + CARD_H + 44,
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

      {/* brillo violeta */}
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

      {/* notificaciones (claras) */}
      {NOTIFS.map((n, i) => {
        const ini = T.notifs[i];
        if (t < ini) return null;
        const caida = prog(frame, ini, DROP[i]);
        let slot = 0;
        for (let j = i + 1; j < NOTIFS.length; j++) slot += prog(frame, T.notifs[j], DROP[j]);
        const y0 = TOP0 + slot * GAP - (1 - caida) * 230;
        const orden = NOTIFS.length - 1 - i;
        const a = prog(frame, T.absorbe + orden * 0.07, 0.6);
        const ccx = SAFE.side + 450;
        const ccy = y0 + CARD_H / 2;
        const px = ccx + (SX - ccx) * a;
        const py = ccy + (SY - ccy) * a;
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
              background: C.surface,
              border: `1px solid ${C.border}`,
              boxSizing: "border-box",
              transform: `scale(${sc})`,
              opacity: op,
              display: "flex",
              alignItems: "center",
              gap: 28,
              padding: "0 34px",
            }}
          >
            <IconoWA s={78} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", fontFamily: FONT.ui }}>
                <span style={{ fontWeight: 600, fontSize: 38, color: C.ink }}>{n.n}</span>
                <span style={{ fontWeight: 400, fontSize: 30, color: C.muted }}>{n.h}</span>
              </div>
              <div style={{ fontFamily: FONT.ui, fontWeight: 400, fontSize: 38, color: C.ink, marginTop: 6, whiteSpace: "nowrap" }}>{n.m}</div>
            </div>
          </div>
        );
      })}

      {/* palabra del logo (la esfera es la de abajo) */}
      {t >= T.palabra - 0.05 && (
        <div style={{ position: "absolute", left: LOGO_LEFT, top: LOGO_TOP }}>
          <Lockup width={LOGO_W} uid="ap-lk" esfera={0} palabra={prog(frame, T.palabra, 0.6)} />
        </div>
      )}

      {/* esfera: por delante, así las notificaciones entran en ella; luego viaja a su lugar en el logo */}
      <div style={{ position: "absolute", left: cx - SPHERE / 2, top: cy - SPHERE / 2, transform: `scale(${escala})`, opacity: Math.min(1, aparece * 2) }}>
        <Sphere size={SPHERE} uid="ap" />
      </div>

      {/* texto bajo el logo */}
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1080,
          top: LOGO_TOP + LOGO_H + 54,
          textAlign: "center",
          fontFamily: FONT.ui,
          fontWeight: 600,
          fontSize: 46,
          color: C.ink,
          ...entrada(frame, T.tagline),
        }}
      >
        La IA que atiende tu WhatsApp.
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: 1080,
          top: LOGO_TOP + LOGO_H + 54 + 76,
          textAlign: "center",
          fontFamily: FONT.ui,
          fontWeight: 400,
          fontSize: 34,
          color: C.muted,
          ...entrada(frame, T.pie),
        }}
      >
        Un producto de Shale Labs
      </div>
    </div>
  );
};
