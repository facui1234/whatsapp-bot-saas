import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FONT, H, W } from "./theme";
import type { Escena, Pagina, VideoProps } from "./data";
import { EscenaCtx, GlobalDefs, frameDePalabra, pulse, ramp, useS } from "./ui";
import {
  Escena1, Escena2, Escena3, Escena4, Escena5, Escena6, Escena7, Escena8, Escena9,
} from "./scenes";

const ESCENAS = [Escena1, Escena2, Escena3, Escena4, Escena5, Escena6, Escena7, Escena8, Escena9];

/** Palabras clave que disparan un zoom punch (además de todos los números y MAYÚSCULAS). */
const CLAVES: string[][] = [
  ["locos"],
  ["escandalo", "reclutada", "china"],
  ["infidelidad", "renuncio"],
  ["doble"],
  ["caer", "peor"],
  ["volvio", "disparo"],
  ["congreso"],
  ["china", "niega"],
  ["compras"],
];

/* ---------- fondo: siempre en movimiento, nunca cambia entre escenas ---------- */
const Fondo: React.FC = () => {
  const frame = useCurrentFrame();
  const scroll = (frame * 0.8) % 90;
  const barrido = ((frame * 6) % (H + 400)) - 200;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(900px 700px at 50% 38%, rgba(118,185,0,${0.09 + 0.02 * Math.sin(frame / 18)}), transparent 70%)`,
        }}
      />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.16 }}>
        {Array.from({ length: 24 }, (_, i) => (
          <line key={"h" + i} x1={0} x2={W} y1={i * 90 - 90 + scroll} y2={i * 90 - 90 + scroll} stroke={C.green} strokeWidth={1.5} />
        ))}
        {Array.from({ length: 13 }, (_, i) => (
          <line key={"v" + i} y1={0} y2={H} x1={i * 90} x2={i * 90} stroke={C.green} strokeWidth={1.5} />
        ))}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          width: W,
          top: barrido,
          height: 160,
          background: "linear-gradient(transparent, rgba(255,255,255,0.045), transparent)",
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.75))" }} />
    </AbsoluteFill>
  );
};

/* ---------- barra de progreso + etiqueta de fecha ---------- */
const Hud: React.FC<{ escenas: Escena[] }> = ({ escenas }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const actual = [...escenas].reverse().find((e) => frame >= e.from) ?? escenas[0];
  const pop = useS(actual.from, { damping: 12, stiffness: 260, mass: 0.5 });
  const progreso = Math.min(1, frame / (durationInFrames - 1));
  return (
    <>
      <div style={{ position: "absolute", left: 60, top: 56, width: 960, height: 14, borderRadius: 8, background: "rgba(255,255,255,0.16)" }}>
        <div
          style={{
            width: `${progreso * 100}%`,
            height: "100%",
            borderRadius: 8,
            background: C.green,
            boxShadow: `0 0 18px ${C.green}`,
          }}
        />
      </div>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 96,
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "10px 22px",
          borderRadius: 999,
          border: `3px solid ${C.green}`,
          background: "rgba(0,0,0,0.65)",
          transform: `scale(${0.8 + 0.2 * pop}) translateX(${(1 - pop) * -40}px)`,
          transformOrigin: "left center",
          opacity: Math.min(1, pop * 2),
        }}
      >
        <span
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            background: C.red,
            opacity: 0.55 + 0.45 * Math.sin(frame / 4),
            boxShadow: `0 0 12px ${C.red}`,
          }}
        />
        <span style={{ fontFamily: FONT, fontSize: 36, color: C.white, letterSpacing: 2 }}>{actual.fecha}</span>
      </div>
    </>
  );
};

/* ---------- subtítulos estilo TikTok ---------- */
const Subtitulos: React.FC<{ paginas: Pagina[] }> = ({ paginas }) => {
  const frame = useCurrentFrame();
  const pagina = paginas.find((p) => frame >= p.from && frame < p.to);
  if (!pagina) return null;
  const chars = pagina.palabras.reduce((s, w) => s + w.texto.length, 0);
  // tamaño que entra en una línea (≈ 860 px de ancho útil)
  const size = Math.min(100, Math.floor(860 / (chars * 0.6 + (pagina.palabras.length - 1) * 0.55)));
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        width: 940,
        top: 1395,
        height: 230,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "center",
        alignContent: "center",
        columnGap: 48,
        rowGap: 4,
      }}
    >
      {pagina.palabras.map((w, i) => {
        const activa = frame >= w.from && frame < w.to;
        const pop = activa ? ramp(frame, w.from, w.from + 5, 0.9, 1.07, (t) => 1 - Math.pow(1 - t, 3)) : 1;
        const color = w.amarillo ? C.yellow : activa ? C.green : C.white;
        return (
          <span
            key={i}
            style={{
              fontFamily: FONT,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1.05,
              color,
              display: "inline-block",
              transform: `scale(${pop})`,
              WebkitTextStroke: `${Math.round(size * 0.13)}px #000`,
              paintOrder: "stroke fill",
              textTransform: "none",
              filter: activa ? `drop-shadow(0 0 16px ${w.amarillo ? "rgba(255,214,10,.45)" : "rgba(118,185,0,.55)"})` : undefined,
            }}
          >
            {w.texto}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- contenedor de escena: corte rápido + zoom punch ---------- */
const Escenario: React.FC<{ escena: Escena; children: React.ReactNode }> = ({ escena, children }) => {
  const frame = useCurrentFrame();
  const dur = escena.durationInFrames;

  const golpes: number[] = [];
  const claves = CLAVES[escena.id - 1] ?? [];
  claves.forEach((k) => {
    const f = frameDePalabra(escena, k, -1);
    if (f >= 0) golpes.push(f);
  });
  escena.palabras.forEach((p) => p.amarillo && golpes.push(Math.round(p.inicio * 30)));
  golpes.sort((a, b) => a - b);
  const filtrados = golpes.filter((g, i) => i === 0 || g - golpes[i - 1] >= 9);

  const punch = filtrados.reduce((s, g) => s + 0.065 * pulse(frame, g, 5), 0);
  const corte = pulse(frame, 0, 4); // zoom + destello al entrar
  const push = ramp(frame, 0, dur, 0, 0.045, (t) => t); // empuje lento: nada queda quieto
  const scale = 1 + push + punch + 0.07 * corte;

  return (
    <EscenaCtx.Provider value={escena}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "540px 760px" }}>{children}</AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: 0.2 * corte, pointerEvents: "none" }} />
    </EscenaCtx.Provider>
  );
};

export const Video: React.FC<VideoProps> = ({ escenas, paginas }) => {
  if (!escenas.length) return <AbsoluteFill style={{ background: C.bg }} />;
  return (
    <AbsoluteFill style={{ background: C.bg, fontFamily: FONT, fontWeight: 900 }}>
      <GlobalDefs />
      <Fondo />
      {escenas.map((e, i) => {
        const Contenido = ESCENAS[i];
        return (
          <Sequence key={e.id} from={e.from} durationInFrames={e.durationInFrames}>
            <Audio src={staticFile(e.archivo)} />
            <Escenario escena={e}>
              <Contenido />
            </Escenario>
          </Sequence>
        );
      })}
      <Hud escenas={escenas} />
      <Subtitulos paginas={paginas} />
    </AbsoluteFill>
  );
};
