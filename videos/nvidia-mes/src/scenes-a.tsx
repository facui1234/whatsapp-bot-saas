import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { C, SERIF, W, H } from "./theme";
import { Chair, ChipIcon, Person, Slab, SvgLayer, pulse, ramp, useS, useSync } from "./ui";

/* =====================================================================
   1 · GANCHO — "NVIDIA" con glitch + shake, "1 MES DE LOCOS"
   ===================================================================== */
export const Escena1: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tMes = sync("mes", 0.5);
  const tLocos = sync("locos", 0.62);
  const tResumo = sync("resumo", 0.8);

  const rafaga = frame % 46 < 4 ? 0.5 : 0;
  const g = Math.max(ramp(frame, 0, 24, 1, 0, Easing.out(Easing.quad)), rafaga, pulse(frame, tLocos, 9) * 0.9);
  const rnd = (k: string, step = 1) => random(k + Math.floor(frame / step)) - 0.5;
  const shakeX = rnd("sx") * 34 * g;
  const shakeY = rnd("sy") * 22 * g;
  const visible = frame >= 2 && !(frame < 10 && frame % 3 === 0);
  const sliceY = 600 + random("sl" + Math.floor(frame / 2)) * 240;
  const sliceDx = rnd("sd", 2) * 150 * g;

  const Nv: React.FC<{ dx?: number; fill: string; op?: number }> = ({ dx = 0, fill, op = 1 }) => (
    <text x={540 + dx} y={800} textAnchor="middle" fontSize={212} letterSpacing={-4} fill={fill} opacity={op}>
      NVIDIA
    </text>
  );

  const glow = 0.6 + 0.4 * Math.sin(frame / 6);
  const slam = useS(tMes, { damping: 9, stiffness: 230, mass: 0.6 });
  const slamVisible = frame >= tMes;
  const flashLocos = pulse(frame, tMes + 3, 5) * 0.28;
  const resumo = useS(tResumo, { damping: 14, stiffness: 200, mass: 0.5 });

  return (
    <SvgLayer>
      <rect width={W} height={H} fill={C.red} opacity={flashLocos} />

      {/* chip + trazas de circuito con flujo animado */}
      <g opacity={0.95}>
        {[-1, 1].map((d) => (
          <g key={d} fill="none" stroke={C.green} strokeWidth={5} strokeLinecap="round">
            <path
              d={`M ${540 + d * 130} 400 H ${540 + d * 280} V 330 H ${540 + d * 430}`}
              strokeDasharray="16 20"
              strokeDashoffset={-frame * 5 * d}
              opacity={0.8}
            />
            <path
              d={`M ${540 + d * 130} 440 H ${540 + d * 230} V 500 H ${540 + d * 420}`}
              strokeDasharray="10 22"
              strokeDashoffset={frame * 4 * d}
              opacity={0.55}
            />
          </g>
        ))}
        <g filter="url(#glowG)">
          <ChipIcon x={540} y={418} s={0.92} glow={glow} />
        </g>
      </g>

      {/* NVIDIA: canal rojo, canal verde, texto principal y franja desplazada */}
      {visible && (
        <g transform={`translate(${shakeX} ${shakeY})`}>
          <Nv dx={-18 * g} fill={C.red} op={0.9} />
          <Nv dx={18 * g} fill={C.green} op={0.9} />
          <Nv fill="#fff" />
          <clipPath id="franja1">
            <rect x={0} y={sliceY} width={W} height={52} />
          </clipPath>
          <g clipPath="url(#franja1)">
            <Nv dx={sliceDx} fill="#fff" />
          </g>
        </g>
      )}

      {/* 1 MES DE LOCOS — cae con un golpe */}
      {slamVisible && (
        <Slab
          x={540}
          y={1030}
          w={860}
          h={170}
          color={C.red}
          text="1 MES DE LOCOS"
          size={112}
          rot={-5 + Math.sin(frame / 5) * 1.4}
          scale={3 - 2 * slam}
          glow="glowR"
        />
      )}

      {/* cinta de noticias en movimiento */}
      <g opacity={0.9}>
        <rect x={0} y={1262} width={W} height={56} fill="#0b1203" opacity={0.9} />
        <line x1={0} y1={1262} x2={W} y2={1262} stroke={C.green} strokeWidth={3} />
        <text x={-((frame * 7) % 1560)} y={1302} fontSize={34} fill={C.green} letterSpacing={4}>
          {"NVIDIA  ●  IA  ●  CHIPS  ●  CEO  ●  CHINA  ●  CONGRESO  ●  NVIDIA  ●  IA  ●  CHIPS  ●  CEO  ●  CHINA  ●  CONGRESO  ●  NVIDIA  ●  IA  ●  CHIPS  ●  CEO  ●  CHINA  ●  CONGRESO  ●  "}
        </text>
      </g>

      {frame >= tResumo && (
        <g transform={`translate(540 1160) scale(${0.7 + 0.3 * resumo})`} opacity={resumo}>
          <circle cx={-250} cy={-12} r={11} fill={C.red} opacity={0.5 + 0.5 * Math.sin(frame / 3)} />
          <text x={-220} textAnchor="start" fontSize={50} fill={C.white} letterSpacing={6}>
            RESUMEN EXPRESS
          </text>
        </g>
      )}
    </SvgLayer>
  );
};

/* =====================================================================
   2 · ESCÁNDALO — sobre TOP SECRET, silueta, bandera genérica roja
   ===================================================================== */
export const Escena2: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tEsc = sync("escandalo", 0.1);
  const tSeg = sync("segun", 0.22);
  const tMuj = sync("mujer", 0.5);
  const tRec = sync("reclutada", 0.82);
  const tChina = sync("china", 0.93);

  const caida = useS(0, { damping: 11, stiffness: 120, mass: 1 });
  const sello = useS(9, { damping: 9, stiffness: 220, mass: 0.6 });
  const mover = ramp(frame, tSeg, tSeg + 14, 0, 1, Easing.inOut(Easing.cubic));
  const abre = ramp(frame, tEsc, tEsc + 10, 0, 1, Easing.inOut(Easing.cubic));
  const papel = ramp(frame, tEsc + 8, tEsc + 24, 0, 1);
  const sacudida = frame >= tEsc - 4 && frame < tEsc ? Math.sin(frame * 3) * 5 : 0;

  const solapa = (
    <g transform={`translate(0 -210) scale(1 ${1 - 2 * abre}) translate(0 210)`}>
      <polygon points="-320,-210 320,-210 0,40" fill={abre > 0.5 ? "#8c846c" : "#efe9d4"} />
    </g>
  );
  const ex = 540 - 290 * mover;
  const ey = 830 + (1 - caida) * -1100;
  const es = 1 - 0.36 * mover;

  const carta = useS(tSeg, { damping: 13, stiffness: 190, mass: 0.7 });
  const mujer = useS(tMuj, { damping: 12, stiffness: 150, mass: 0.8 });
  const rojo = ramp(frame, tRec, tRec + 8);
  const bandera = useS(tRec, { damping: 10, stiffness: 120, mass: 0.9 });
  const chinaTxt = useS(tChina, { damping: 11, stiffness: 220, mass: 0.6 });

  // bandera ondeando
  const banderaX = 800;
  const banderaY = 560 + (1 - bandera) * -520;
  const arriba = Array.from({ length: 11 }, (_, i) => `${banderaX + 24 * i},${banderaY + Math.sin(frame / 3.5 + i * 0.75) * 7 * (i / 10)}`);
  const abajo = Array.from({ length: 11 }, (_, i) => {
    const j = 10 - i;
    return `${banderaX + 24 * j},${banderaY + 150 + Math.sin(frame / 3.5 + j * 0.75) * 7 * (j / 10)}`;
  });

  return (
    <SvgLayer>
      {/* tarjeta: Según el New York Times */}
      {frame >= tSeg && (
        <g transform={`translate(540 ${330 - (1 - carta) * 140})`} opacity={Math.min(1, carta * 2)}>
          <rect x={-440} y={-62} width={880} height={124} rx={18} fill="#f4f4f0" />
          <rect x={-440} y={-62} width={16} height={124} rx={8} fill={C.green} />
          <text x={0} y={22} textAnchor="middle" fontSize={62} fill="#101010" fontFamily={SERIF} fontStyle="italic" fontWeight={700}>
            Según el New York Times
          </text>
        </g>
      )}

      {/* sobre */}
      <g transform={`translate(${ex + sacudida} ${ey}) scale(${es})`}>
        <rect x={-320} y={-210} width={640} height={420} rx={14} fill="#a39b82" />
        {abre > 0.5 && solapa}
        {/* carta que sale (recortada para no asomar por debajo del sobre) */}
        <clipPath id="recorteSobre">
          <rect x={-330} y={-900} width={660} height={1105} />
        </clipPath>
        <g clipPath="url(#recorteSobre)">
        <g transform={`translate(0 ${110 - papel * 420})`}>
          <rect x={-255} y={-170} width={510} height={380} rx={8} fill="#f6f4ec" />
          <text x={0} y={-118} textAnchor="middle" fontSize={34} fill={C.red} letterSpacing={5}>
            CONFIDENCIAL
          </text>
          {[-70, -20, 30, 80, 130].map((y, i) => (
            <rect key={i} x={-200} y={y} width={i % 2 ? 330 : 400} height={16} rx={8} fill="#c7c3b5" />
          ))}
        </g>
        </g>
        {/* bolsillo frontal */}
        <polygon points="-320,-210 0,40 -320,210" fill="#d9d2bb" />
        <polygon points="320,-210 0,40 320,210" fill="#d9d2bb" />
        <polygon points="-320,210 0,-10 320,210" fill="#e6e0cb" />
        {abre <= 0.5 && solapa}
        {/* sello */}
        <g transform={`translate(0 120) rotate(-12) scale(${3 - 2 * sello})`} opacity={sello > 0.02 ? 1 : 0}>
          <rect x={-250} y={-58} width={500} height={116} rx={10} fill="none" stroke={C.red} strokeWidth={11} />
          <text y={28} textAnchor="middle" fontSize={78} fill={C.red} letterSpacing={3}>
            TOP SECRET
          </text>
        </g>
      </g>

      {/* silueta bajo el foco */}
      {frame >= tMuj && (
        <g opacity={Math.min(1, mujer * 1.5)}>
          <ellipse cx={690} cy={1040} rx={230} ry={34} fill={C.green} opacity={0.18 + 0.1 * Math.sin(frame / 6)} />
          <g transform={`translate(0 ${(1 - mujer) * 80})`}>
            <Person x={690} y={850} s={1.15} fill="#d4d4d4" />
            <Person x={690} y={850} s={1.15} fill={C.red} opacity={rojo} />
          </g>
          {frame < tRec && (
            <text
              x={690}
              y={560 + Math.sin(frame / 4) * 8}
              textAnchor="middle"
              fontSize={130}
              fill={C.yellow}
              transform={`rotate(${Math.sin(frame / 5) * 6} 690 520)`}
            >
              ?
            </text>
          )}
        </g>
      )}

      {/* bandera genérica roja */}
      {frame >= tRec && (
        <g>
          <rect x={banderaX - 8} y={banderaY - 12} width={14} height={470} fill="#cfcfcf" rx={6} />
          <polygon points={[...arriba, ...abajo].join(" ")} fill={C.red} filter="url(#glowR)" />
          <polygon
            points="826,610 833,630 855,630 837,643 844,664 826,651 808,664 815,643 797,630 819,630"
            fill={C.yellow}
            transform={`translate(0 ${banderaY - 560})`}
          />
        </g>
      )}
      {frame >= tChina && (
        <g transform={`translate(900 1100) scale(${0.5 + 0.5 * chinaTxt})`}>
          <text textAnchor="middle" fontSize={74} fill={C.red}>
            CHINA
          </text>
        </g>
      )}
    </SvgLayer>
  );
};

/* =====================================================================
   3 · RENUNCIA — silla vacía de CEO, cartel RENUNCIÓ que cae, 33 AÑOS
   ===================================================================== */
export const Escena3: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tInf = sync("infidelidad", 0.2);
  const tOnce = sync("11", 0.4);
  const tRen = sync("renuncio", 0.6);
  const t33 = sync("33", 0.78);

  const entra = useS(0, { damping: 13, stiffness: 150, mass: 0.8 });
  const encorva = ramp(frame, tInf, tInf + 14, 0, 1);
  const sale = ramp(frame, tRen, tRen + 16, 0, 1, Easing.in(Easing.cubic));
  const cartel = useS(tRen + 4, { damping: 7, stiffness: 95, mass: 1 });
  const golpe = pulse(frame, tRen + 14, 5);
  const calendario = useS(tOnce, { damping: 12, stiffness: 200, mass: 0.6 });
  const n33 = Math.round(ramp(frame, t33, t33 + 30, 0, 33, Easing.out(Easing.quad)));
  const vacio = frame >= tRen;

  const sillaRot = vacio ? Math.sin((frame - tRen) / 3) * 9 * pulse(frame, tRen, 14) : 0;
  const cartelY = -240 + 880 * cartel;

  return (
    <SvgLayer>
      {/* placa CEO */}
      <g transform={`translate(540 ${330 - (1 - entra) * 120})`} opacity={entra}>
        <rect x={-150} y={-52} width={300} height={104} rx={16} fill="#0d1106" stroke={C.green} strokeWidth={7} />
        <text y={28} textAnchor="middle" fontSize={78} fill={C.green} letterSpacing={10}>
          CEO
        </text>
      </g>

      <g transform={`translate(0 ${golpe * 8})`}>
        <Chair x={540} y={860} s={1.12} rot={sillaRot} opacity={entra} />
        {!vacio || sale < 1 ? (
          <Person
            x={540 + sale * 560}
            y={694 + encorva * 16}
            s={0.74}
            fill={encorva > 0.5 ? "#e8b4b8" : "#d4d4d4"}
            opacity={(1 - sale) * entra}
            rot={encorva * -4}
          />
        ) : null}
      </g>

      {/* calendario 11 NOV */}
      {frame >= tOnce && (
        <g transform={`translate(870 400) scale(0.7 ${0.7 * Math.max(0.01, calendario)})`}>
          <rect x={-110} y={-120} width={220} height={240} rx={18} fill="#f4f4f0" />
          <rect x={-110} y={-120} width={220} height={66} rx={18} fill={C.red} />
          <text y={-72} textAnchor="middle" fontSize={44} fill="#fff" letterSpacing={4}>
            NOV
          </text>
          <text y={72} textAnchor="middle" fontSize={130} fill="#101010">
            11
          </text>
        </g>
      )}

      {/* cartel RENUNCIÓ */}
      {frame >= tRen + 4 && (
        <g transform={`translate(${golpe * Math.sin(frame * 5) * 10} 0)`}>
          <Slab x={540} y={cartelY} w={800} h={170} color={C.red} text="RENUNCIÓ" size={126} rot={-7} glow="glowR" />
        </g>
      )}
      <rect width={W} height={H} fill="#fff" opacity={pulse(frame, tRen + 14, 3) * 0.3} />

      {/* 33 AÑOS */}
      {frame >= t33 && (
        <g>
          <text x={540} y={1196} textAnchor="middle" fontSize={122} fill={C.green} filter="url(#glowG)">
            {n33} AÑOS
          </text>
          {Array.from({ length: 33 }, (_, i) => {
            const on = i < n33;
            return (
              <rect key={i} x={58 + i * 29.5} y={1232} width={20} height={34} rx={5} fill={on ? C.green : "#1f2a0b"} />
            );
          })}
        </g>
      )}
    </SvgLayer>
  );
};
