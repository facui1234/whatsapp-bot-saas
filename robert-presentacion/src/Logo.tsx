import React from "react";
import { ROBERT_WORD_PATH } from "./logo-data";

const GRAD = (id: string) => (
  <linearGradient id={id} x1="0.15" y1="0.05" x2="0.85" y2="0.95">
    <stop offset="0" stopColor="#d08bff" />
    <stop offset="0.5" stopColor="#af52de" />
    <stop offset="1" stopColor="#7a2fc4" />
  </linearGradient>
);
const CORTE = (id: string) => (
  <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="32">
    <rect width="32" height="32" fill="#fff" />
    <path d="M15.2 8.6A7.6 7.6 0 0 1 23.4 15.6" fill="none" stroke="#000" strokeWidth="2.8" strokeLinecap="round" />
  </mask>
);

/** Esfera de Robert (public/robert-sphere.svg), el círculo llena el cuadro de `size` px. */
export const Sphere: React.FC<{ size: number; uid: string; style?: React.CSSProperties }> = ({ size, uid, style }) => (
  <svg width={size} height={size} viewBox="4 4 24 24" style={{ display: "block", ...style }}>
    <defs>
      {GRAD(`sg-${uid}`)}
      {CORTE(`sc-${uid}`)}
    </defs>
    <circle cx="16" cy="16" r="12" fill={`url(#sg-${uid})`} mask={`url(#sc-${uid})`} />
  </svg>
);

/**
 * Lockup (public/robert-lockup-*.svg) con esfera y palabra por separado para animarlas.
 * esfera: 0→1 (escala desde 0). palabra: 0→1 (barrido de izquierda a derecha).
 */
export const Lockup: React.FC<{ width: number; uid: string; esfera?: number; palabra?: number; oscuro?: boolean }> = ({
  width,
  uid,
  esfera = 1,
  palabra = 1,
  oscuro = false,
}) => {
  const h = (width * 48) / 186;
  const clipW = 4 + (186 - 4) * palabra;
  return (
    <svg width={width} height={h} viewBox="0 0 186 48" style={{ display: "block", overflow: "visible" }} role="img" aria-label="robert">
      <defs>
        {GRAD(`lg-${uid}`)}
        {CORTE(`lc-${uid}`)}
        <clipPath id={`lw-${uid}`}>
          <rect x="0" y="-10" width={clipW} height="70" />
        </clipPath>
      </defs>
      {/* esfera: mismo círculo del logo, centro (24,24) en coordenadas del lockup, escalada desde su centro */}
      <g transform={`translate(24 24) scale(${1.5 * esfera}) translate(-16 -16)`}>
        <circle cx="16" cy="16" r="12" fill={`url(#lg-${uid})`} mask={`url(#lc-${uid})`} />
      </g>
      <g clipPath={`url(#lw-${uid})`} opacity={Math.min(1, palabra * 4)}>
        <path transform="translate(60 38.4)" fill={oscuro ? "#f5f5f7" : "#1d1d1f"} d={ROBERT_WORD_PATH} />
      </g>
    </svg>
  );
};
