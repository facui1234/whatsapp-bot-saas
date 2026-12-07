import { Easing, interpolate } from "remotion";
import { FPS } from "./timeline";

export const C = {
  bg: "#fbfbfd",
  surface: "#ffffff",
  surface2: "#f2f2f7",
  border: "#d2d2d7",
  ink: "#1d1d1f",
  muted: "#6e6e73",
  primary: "#a044d6",
  primaryText: "#9437cc",
  primarySoft: "#f5e9fc",
  success: "#1b7d36",
  bubbleCliente: "#e9e9eb",
  // modo oscuro
  dBg: "#000000",
  dSurface: "#1c1c1e",
  dSurface2: "#2c2c2e",
  dInk: "#f5f5f7",
  dMuted: "#98989d",
  dPrimary: "#bf5af2",
  dPrimaryText: "#c77dff",
  // pedido expreso para el contador del gancho
  alerta: "#ff3b30",
  // ícono de notificación de WhatsApp
  whatsapp: "#25d366",
};

export const FONT = {
  titulo: "Sora, sans-serif",
  ui: "Inter, sans-serif",
  mono: "'Geist Mono', monospace",
};

export const DEGRADE = "linear-gradient(155deg, #d08bff 0%, #af52de 50%, #7a2fc4 100%)";

/** Zona segura de Reels/TikTok. */
export const SAFE = { top: 240, bottom: 330, side: 90, w: 1080, h: 1920 };
export const CONTENT_W = SAFE.w - SAFE.side * 2; // 900
export const CENTER_Y = SAFE.top + (SAFE.h - SAFE.top - SAFE.bottom) / 2; // 915

/** Curva maestra cubic-bezier(0.2, 0.6, 0.3, 1). */
export const ease = Easing.bezier(0.2, 0.6, 0.3, 1);

/** Progreso 0→1 con la curva maestra, empezando en t0 (s) y durando dur (s). */
export const prog = (frame: number, t0: number, dur: number) =>
  interpolate(frame, [t0 * FPS, (t0 + dur) * FPS], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });

/** Progreso lineal (para opacidades cortas / pulsos). */
export const lin = (frame: number, t0: number, dur: number) =>
  interpolate(frame, [t0 * FPS, (t0 + dur) * FPS], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** Entrada de texto: fade + subida de 36 px en 0,3 s. */
export const entrada = (frame: number, t0: number) => {
  const p = prog(frame, t0, 0.3);
  return { opacity: Math.min(1, lin(frame, t0, 0.2)), transform: `translateY(${(1 - p) * 36}px)` } as const;
};

export const mix = (a: [number, number, number], b: [number, number, number], p: number) =>
  `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",")})`;
