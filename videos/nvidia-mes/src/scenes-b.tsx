import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { C, H, W } from "./theme";
import { Chair, Person, Slab, SvgLayer, fmtMiles, pulse, ramp, useS, useSync } from "./ui";

/* =====================================================================
   4 · RESULTADOS — contador $0 → $115.800 M, barra que duplica, confeti
   ===================================================================== */
export const Escena4: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tRecord = sync("record", 0.3);
    const tDoble = sync("doble", 0.88);

  const tDol = sync("dolares", 0.62);
  // el contador arranca desde el principio (acelera) y llega a $115.800 M justo al decir "dólares"
  const valor = ramp(frame, 6, tDol + 4, 0, 115800, Easing.bezier(0.6, 0.02, 0.3, 1));
  const listo = frame >= tDol + 4;
  const brillo = 0.7 + 0.3 * Math.sin(frame / 4);
  const pill = useS(tRecord, { damping: 9, stiffness: 230, mass: 0.6 });
  const entra = useS(0, { damping: 14, stiffness: 160, mass: 0.7 });
  const grow = ramp(frame, tDoble, tDoble + 16, 0, 1, Easing.out(Easing.back(1.6)));
  const x2 = useS(tDoble + 12, { damping: 8, stiffness: 240, mass: 0.6 });

  const base = 1210;
  const hChica = 230;
  const hGrande = hChica + hChica * grow;

  // confeti verde: arranca con RÉCORD y cae sin parar
  const confeti = Array.from({ length: 70 }, (_, i) => {
    const x = random("cx" + i) * W;
    const vy = 7 + random("cv" + i) * 9;
    const arranque = tRecord + random("ca" + i) * 14;
    const rot = random("cr" + i) * 360 + frame * (4 + random("cs" + i) * 9);
    const ciclo = H + 300;
    const y = ((frame - arranque) * vy) % ciclo - 150;
    const color = [C.green, "#a6e22e", "#ffffff", C.green, C.yellow][i % 5];
    return { x: x + Math.sin(frame / 8 + i) * 22, y, rot, color, ok: frame >= arranque, w: 14 + random("cw" + i) * 14 };
  });

  return (
    <SvgLayer>
      {/* contador */}
      <g transform={`translate(540 360) scale(${0.85 + 0.15 * entra})`} opacity={entra}>
        <text textAnchor="middle" y={0} fontSize={142} fill={C.green} filter="url(#glowG)" opacity={brillo}>
          ${fmtMiles(valor)} M
        </text>
        <text textAnchor="middle" y={78} fontSize={46} fill={C.white} letterSpacing={8} opacity={0.9}>
          EN UN SOLO TRIMESTRE
        </text>
      </g>

      {/* pastilla RÉCORD */}
      {frame >= tRecord && (
        <g transform={`translate(540 505) rotate(-4) scale(${3 - 2 * pill})`}>
          <rect x={-190} y={-52} width={380} height={104} rx={52} fill={C.green} />
          <text y={30} textAnchor="middle" fontSize={78} fill="#050505" letterSpacing={4}>
            RÉCORD
          </text>
        </g>
      )}

      {/* barras: hace un año vs hoy */}
      <line x1={120} y1={base} x2={960} y2={base} stroke="#3a4228" strokeWidth={5} strokeLinecap="round" />
      <rect x={250} y={base - hChica} width={220} height={hChica} rx={14} fill="#55601f" opacity={entra} />
      <text x={360} y={base + 52} textAnchor="middle" fontSize={34} fill={C.grey} letterSpacing={2}>
        HACE UN AÑO
      </text>
      <g filter="url(#glowG)">
        <rect x={610} y={base - hGrande} width={220} height={hGrande} rx={14} fill={C.green} />
      </g>
      <text x={720} y={base + 52} textAnchor="middle" fontSize={40} fill={C.white} letterSpacing={2}>
        HOY
      </text>
      {frame >= tDoble + 12 && (
        <g transform={`translate(720 ${base - hGrande - 62}) scale(${x2})`}>
          <text textAnchor="middle" fontSize={110} fill={C.yellow} filter="url(#glowG)">
            x2
          </text>
        </g>
      )}
      {/* línea guía que marca el nivel de la barra chica */}
      {grow > 0.02 && (
        <line x1={250} y1={base - hChica} x2={830} y2={base - hChica} stroke={C.yellow} strokeWidth={4} strokeDasharray="10 12" opacity={0.7} />
      )}

      {/* confeti */}
      {confeti.map(
        (c, i) =>
          c.ok && (
            <rect
              key={i}
              x={-c.w / 2}
              y={-c.w / 4}
              width={c.w}
              height={c.w / 2}
              fill={c.color}
              transform={`translate(${c.x} ${c.y}) rotate(${c.rot})`}
              opacity={listo || i % 2 === 0 ? 0.95 : 0.8}
            />
          ),
      )}
    </SvgLayer>
  );
};

/* =====================================================================
   5 · CAÍDA — 7 velas rojas descendentes, PEOR RACHA DESDE 2008
   ===================================================================== */
export const Escena5: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tSiete = sync("siete", 0.3);
  const tBaja = sync("baja", 0.62);
  const tPeor = sync("peor", 0.72);

  const banner = useS(tPeor, { damping: 8, stiffness: 240, mass: 0.6 });
  const temblor = pulse(frame, tPeor + 4, 5);

  // tramo previo: línea roja que cae mientras dice "la acción no paraba de caer"
  const ptsLinea = Array.from({ length: 16 }, (_, i) => {
    const x = 90 + i * 60;
    const y = 460 + i * 40 + (random("ln" + i) - 0.5) * 70;
    return `${i === 0 ? "M" : "L"} ${x} ${y}`;
  }).join(" ");
  const dibuja = ramp(frame, 2, Math.max(tSiete, 20), 0, 1, (t) => t);
  const lineaOp = 1 - ramp(frame, tSiete, tSiete + 10);

  const velas = Array.from({ length: 7 }, (_, i) => {
    const abre = 430 + i * 92;
    const cuerpo = 70 + random("v" + i) * 36;
    return {
      x: 150 + i * 130,
      abre,
      cierra: abre + cuerpo,
      mechaArriba: abre - 28 - random("ma" + i) * 36,
      mechaAbajo: abre + cuerpo + 24 + random("mb" + i) * 40,
      nace: tSiete + Math.round((i * Math.max(tBaja - tSiete, 7 * 7)) / 7),
    };
  });
  const semana = velas.filter((v) => frame >= v.nace).length;
  const tendencia = ramp(frame, tSiete, velas[6].nace + 6, 0, 1, (t) => t);

  return (
    <SvgLayer>
      {/* ejes */}
      <line x1={90} y1={1130} x2={990} y2={1130} stroke="#3a4228" strokeWidth={5} strokeLinecap="round" />

      {/* encabezado: SEMANA n */}
      {semana > 0 && (
        <text x={540} y={345} textAnchor="middle" fontSize={92} fill={C.white} letterSpacing={4}>
          SEMANA <tspan fill={C.red}>{semana}</tspan>
          <tspan fill={C.grey}> / 7</tspan>
        </text>
      )}

      <path
        d={ptsLinea}
        fill="none"
        stroke={C.red}
        strokeWidth={14}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1 - dibuja}
        opacity={lineaOp}
        filter="url(#glowR)"
      />

      {/* línea de tendencia que une las velas */}
      <polyline
        points={velas.map((v) => `${v.x},${v.abre - 36}`).join(" ")}
        fill="none"
        stroke={C.white}
        strokeWidth={4}
        strokeDasharray="12 12"
        opacity={0.45}
        clipPath="url(#tend5)"
      />
      <clipPath id="tend5">
        <rect x={0} y={0} width={80 + 900 * tendencia} height={H} />
      </clipPath>

      {velas.map((v, i) => {
        const s = rebote(frame, v.nace);
        if (frame < v.nace) return null;
        return (
          <g key={i} transform={`translate(${v.x} ${(v.abre + v.cierra) / 2}) scale(1 ${s}) translate(${-v.x} ${-(v.abre + v.cierra) / 2})`}>
            <line x1={v.x} y1={v.mechaArriba} x2={v.x} y2={v.mechaAbajo} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
            <rect x={v.x - 40} y={v.abre} width={80} height={v.cierra - v.abre} rx={8} fill={C.red} filter="url(#glowR)" />
            <text x={v.x} y={1180} textAnchor="middle" fontSize={32} fill={C.grey}>
              S{i + 1}
            </text>
          </g>
        );
      })}

      {/* flecha que baja */}
      {frame >= tSiete && (
        <g transform={`translate(960 ${520 + ((frame * 4) % 60)})`} opacity={0.8}>
          <path d="M -30 0 L 0 36 L 30 0" fill="none" stroke={C.red} strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {frame >= tPeor && (
        <g transform={`translate(${temblor * Math.sin(frame * 6) * 12} 0)`}>
          <Slab
            x={540}
            y={1268}
            w={940}
            h={132}
            color={C.red}
            text="PEOR RACHA DESDE 2008"
            size={62}
            rot={-2}
            scale={3 - 2 * banner}
            glow="glowR"
          />
        </g>
      )}
    </SvgLayer>
  );
};

// entrada rápida con pequeño rebote, sin hooks (se usa dentro de .map)
const rebote = (frame: number, nace: number) => {
  const t = Math.max(0, frame - nace) / 9;
  return Math.min(1.0, 1 - Math.pow(1 - Math.min(t, 1), 3)) * (1 + 0.12 * Math.sin(Math.min(t, 1) * Math.PI));
};

/* =====================================================================
   6 · REGRESO — la silla se vuelve a ocupar, VOLVIÓ, flecha verde
   ===================================================================== */
export const Escena6: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tDir = sync("directorio", 0.12);
  const tPoner = sync("volvio", 0.3, 0);
  const t23 = sync("23", 0.5);
  const tVolvio = sync("volvio", 0.62, 1);
  const tDispara = sync("disparo", 0.85);

  const silla = useS(2, { damping: 13, stiffness: 150, mass: 0.8 });
  const siente = useS(tPoner, { damping: 12, stiffness: 150, mass: 0.9 });
  const calendario = useS(t23, { damping: 12, stiffness: 200, mass: 0.6 });
  const volvio = useS(tVolvio, { damping: 8, stiffness: 240, mass: 0.6 });
  const flecha = ramp(frame, tDispara, tDispara + 12, 0, 1, Easing.out(Easing.cubic));
  const desvanece = 1 - ramp(frame, tPoner + 4, tPoner + 16);

  const board = [0, 1, 2, 3, 4].map((i) => ({ x: 240 + i * 150, nace: tDir + i * 4 }));
  const puntos = [
    [590, 1010],
    [670, 900],
    [724, 950],
    [822, 745],
    [872, 785],
    [985, 505],
  ];
  const trazo = puntos.map((p, i) => `${i === 0 ? "M" : "L"} ${p[0]} ${p[1]}`).join(" ");
  const chispas = Array.from({ length: 10 }, (_, i) => {
    const a = random("ch" + i) * Math.PI * 2;
    const t = pulse(frame, tDispara + 10, 9);
    return { x: 985 + Math.cos(a) * (1 - t) * 160, y: 505 + Math.sin(a) * (1 - t) * 160, op: t };
  });

  return (
    <SvgLayer>
      {/* el directorio: 5 siluetas y una pregunta */}
      {board.map((b, i) => {
        if (frame < b.nace) return null;
        const s = Math.min(1, (frame - b.nace) / 6);
        return <Person key={i} x={b.x} y={420 - (1 - s) * 30} s={0.34 * (0.6 + 0.4 * s)} fill="#c7c7c7" opacity={s * desvanece * 0.95} />;
      })}
      {frame >= tDir && frame < tPoner + 16 && (
        <text x={540} y={612} textAnchor="middle" fontSize={96} fill={C.yellow} opacity={desvanece} transform={`rotate(${Math.sin(frame / 4) * 5} 540 580)`}>
          ¿?
        </text>
      )}

      {/* la silla vuelve a ocuparse */}
      <g opacity={silla}>
        <Chair x={330} y={880} s={1.12} />
        {frame >= tPoner && (
          <Person x={330} y={745 - (1 - siente) * 220} s={0.74} fill="#d4d4d4" opacity={Math.min(1, siente * 2)} />
        )}
      </g>

      {frame >= t23 && (
        <g transform={`translate(745 505) scale(1 ${Math.max(0.01, calendario)})`}>
          <rect x={-100} y={-108} width={200} height={216} rx={16} fill="#f4f4f0" />
          <rect x={-100} y={-108} width={200} height={60} rx={16} fill={C.green} />
          <text y={-65} textAnchor="middle" fontSize={40} fill="#050505" letterSpacing={4}>
            NOV
          </text>
          <text y={64} textAnchor="middle" fontSize={116} fill="#101010">
            23
          </text>
        </g>
      )}

      {frame >= tVolvio && (
        <Slab x={540} y={1228} w={620} h={140} color={C.green} text="VOLVIÓ" size={118} textColor="#050505" rot={-4 + Math.sin(frame / 5)} scale={3 - 2 * volvio} glow="glowG" />
      )}

      {/* flecha verde que sube rápido */}
      {flecha > 0 && (
        <g filter="url(#glowG)">
          <path
            d={trazo}
            fill="none"
            stroke={C.green}
            strokeWidth={26}
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - flecha}
          />
          {flecha > 0.9 && (
            <polygon points="985,435 1040,555 930,555" fill={C.green} transform={`rotate(14 985 505)`} />
          )}
        </g>
      )}
      {chispas.map((c, i) => (
        <circle key={i} cx={c.x} cy={c.y} r={9} fill={C.green} opacity={c.op * 0.9} />
      ))}
    </SvgLayer>
  );
};
