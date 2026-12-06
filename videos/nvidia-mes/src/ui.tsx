import React, { createContext, useContext } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { C, FPS, W, H } from "./theme";
import type { Escena } from "./data";

export const EscenaCtx = createContext<Escena | null>(null);
export const useEscena = () => {
  const e = useContext(EscenaCtx);
  if (!e) throw new Error("useEscena fuera de una escena");
  return e;
};

export const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

/** Frame (relativo a la escena) en el que se DICE una palabra. Si no la encuentra, usa frac * duración del audio. */
export const frameDePalabra = (e: Escena, pat: string, frac: number, nth = 0): number => {
  const n = norm(pat);
  let c = 0;
  for (const p of e.palabras) {
    if (norm(p.texto).startsWith(n)) {
      if (c === nth) return Math.round(p.inicio * FPS);
      c++;
    }
  }
  return Math.round(frac * e.audioFrames);
};

export const useSync = () => {
  const e = useEscena();
  return (pat: string, frac: number, nth = 0) => frameDePalabra(e, pat, frac, nth);
};

type SpringCfg = { damping?: number; stiffness?: number; mass?: number };
export const useS = (delay = 0, cfg: SpringCfg = {}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({
    frame: frame - delay,
    fps,
    config: { damping: cfg.damping ?? 14, stiffness: cfg.stiffness ?? 170, mass: cfg.mass ?? 0.7 },
  });
};

export const ramp = (
  frame: number,
  a: number,
  b: number,
  from = 0,
  to = 1,
  easing: (t: number) => number = Easing.out(Easing.cubic),
) =>
  interpolate(frame, [a, Math.max(b, a + 0.001)], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Impulso que decae: vale 1 en `at` y baja con constante de tiempo `tau`. */
export const pulse = (frame: number, at: number, tau = 8) =>
  frame < at ? 0 : Math.exp(-(frame - at) / tau);

export const fmtMiles = (n: number) => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

/* ---------- defs globales (filtros de brillo) ---------- */
export const GlobalDefs: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>
      <filter id="glowG" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="10" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="glowR" x="-40%" y="-40%" width="180%" height="180%">
        <feGaussianBlur stdDeviation="10" result="b" />
        <feMerge>
          <feMergeNode in="b" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse">
        <circle cx="9" cy="9" r="2.6" fill="#76B900" opacity="0.55" />
      </pattern>
    </defs>
  </svg>
);

export const SvgLayer: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);

/* ---------- piezas dibujadas con código ---------- */

export const Person: React.FC<{
  x: number;
  y: number;
  s?: number;
  fill?: string;
  stroke?: string;
  opacity?: number;
  rot?: number;
}> = ({ x, y, s = 1, fill = "#d4d4d4", stroke = "none", opacity = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <circle cx={0} cy={-130} r={64} fill={fill} stroke={stroke} strokeWidth={6} />
    <path
      d="M -150 130 C -150 -10 -95 -50 0 -50 C 95 -50 150 -10 150 130 Z"
      fill={fill}
      stroke={stroke}
      strokeWidth={6}
    />
  </g>
);

export const Chair: React.FC<{
  x: number;
  y: number;
  s?: number;
  color?: string;
  rot?: number;
  opacity?: number;
}> = ({ x, y, s = 1, color = C.green, rot = 0, opacity = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={opacity}>
    <rect x={-110} y={-330} width={220} height={260} rx={44} fill="#0d1106" stroke={color} strokeWidth={9} />
    <rect x={-14} y={-6} width={28} height={118} fill={color} />
    <path d="M -175 150 L 0 118 L 175 150" stroke={color} strokeWidth={15} strokeLinecap="round" fill="none" />
    {[-175, 0, 175].map((cx, i) => (
      <circle key={i} cx={cx} cy={i === 1 ? 134 : 166} r={16} fill="#0d1106" stroke={color} strokeWidth={8} />
    ))}
    <rect x={-155} y={-70} width={310} height={62} rx={30} fill="#141a09" stroke={color} strokeWidth={9} />
  </g>
);

export const Slab: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
  text: string;
  size: number;
  rot?: number;
  scale?: number;
  textColor?: string;
  opacity?: number;
  glow?: "glowR" | "glowG" | null;
}> = ({ x, y, w, h, color, text, size, rot = 0, scale = 1, textColor = "#fff", opacity = 1, glow = null }) => (
  <g
    transform={`translate(${x} ${y}) rotate(${rot}) scale(${scale})`}
    opacity={opacity}
    filter={glow ? `url(#${glow})` : undefined}
  >
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill={color} />
    <text y={size * 0.36} textAnchor="middle" fontSize={size} fill={textColor}>
      {text}
    </text>
  </g>
);

export const ChipIcon: React.FC<{ x: number; y: number; s?: number; color?: string; label?: string; glow?: number }> = ({
  x,
  y,
  s = 1,
  color = C.green,
  label = "AI",
  glow = 0.6,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-60, -20, 20, 60].map((p) => (
      <g key={p} stroke={color} strokeWidth={8} strokeLinecap="round">
        <line x1={p} y1={-92} x2={p} y2={-124} />
        <line x1={p} y1={92} x2={p} y2={124} />
        <line x1={-92} y1={p} x2={-124} y2={p} />
        <line x1={92} y1={p} x2={124} y2={p} />
      </g>
    ))}
    <rect x={-92} y={-92} width={184} height={184} rx={24} fill="#0b1203" stroke={color} strokeWidth={8} />
    <rect x={-48} y={-48} width={96} height={96} rx={12} fill={color} opacity={0.2 + 0.35 * glow} />
    <text y={24} textAnchor="middle" fontSize={68} fill={color}>
      {label}
    </text>
  </g>
);
