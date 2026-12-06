import React from "react";
import { Easing, random, useCurrentFrame } from "remotion";
import { C, H, W } from "./theme";
import { ChipIcon, Slab, SvgLayer, pulse, ramp, useS, useSync } from "./ui";

/* =====================================================================
   7 · CONGRESO — edificio de gobierno + reloj que corre hasta ~12 HS
   ===================================================================== */
export const Escena7: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tDia = sync("diciembre", 0.3);
  const tCongreso = sync("congreso", 0.5);
  const tInterr = sync("interrogaron", 0.4);
  const tDoce = sync("doce", 0.8);

  const entra = useS(0, { damping: 13, stiffness: 140, mass: 0.9 });
  const foco = ramp(frame, tCongreso, tCongreso + 10);
  const luz = 0.55 + 0.45 * Math.sin(frame / 5);
  const reloj = useS(2, { damping: 14, stiffness: 150, mass: 0.8 });
  const avance = ramp(frame, 8, tDoce + 18, 0, 1, Easing.inOut(Easing.quad));
  const horaAng = avance * 360;
  const minAng = avance * 360 * 12;
  const doce = useS(tDoce, { damping: 8, stiffness: 230, mass: 0.6 });
  const dia = useS(tDia, { damping: 12, stiffness: 200, mass: 0.6 });

  const cx = 340;
  const cy = 1100;
  const r = 175;
  const marcas = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return { x1: cx + Math.sin(a) * (r - 22), y1: cy - Math.cos(a) * (r - 22), x2: cx + Math.sin(a) * (r - 4), y2: cy - Math.cos(a) * (r - 4) };
  });
  const arco = 2 * Math.PI * (r + 20);

  return (
    <SvgLayer>
      {/* edificio */}
      <g transform={`translate(0 ${(1 - entra) * 120})`} opacity={entra}>
        <g stroke={C.green} strokeWidth={7} strokeLinejoin="round" fill="#0e1307">
          {/* cúpula */}
          <path d="M 440 392 A 100 100 0 0 1 640 392 Z" />
          <rect x={530} y={256} width={20} height={44} fill={C.green} />
          <rect x={480} y={392} width={120} height={46} />
          {/* frontón */}
          <polygon points="250,520 540,420 830,520" />
          <rect x={250} y={520} width={580} height={34} />
          {/* escalones */}
          <rect x={220} y={730} width={640} height={30} />
          <rect x={190} y={760} width={700} height={32} />
          <rect x={160} y={792} width={760} height={34} />
        </g>
        {/* columnas */}
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} x={282 + i * 106} y={560} width={44} height={170} rx={6} fill="#0e1307" stroke={C.green} strokeWidth={6} opacity={0.65 + 0.35 * Math.sin(frame / 6 - i * 0.7)} />
        ))}
        {/* luz del interior */}
        <rect x={500} y={440} width={80} height={60} fill={C.yellow} opacity={0.25 + 0.2 * luz} />
        <text x={540} y={872} textAnchor="middle" fontSize={44} fill={C.green} letterSpacing={12}>
          CONGRESO
        </text>
        {/* barrido de foco */}
        <polygon points="540,300 120,830 960,830" fill={C.green} opacity={0.12 * foco * luz} />
      </g>

      {/* etiqueta de día */}
      {frame >= tDia && (
        <g transform={`translate(860 372) scale(${dia})`}>
          <rect x={-130} y={-52} width={260} height={104} rx={16} fill="#f4f4f0" />
          <text y={34} textAnchor="middle" fontSize={78} fill="#101010">
            1 DIC
          </text>
        </g>
      )}

      {/* reloj que corre */}
      <g opacity={reloj} transform={`translate(0 ${(1 - reloj) * 60})`}>
        <circle cx={cx} cy={cy} r={r} fill="#0b0f06" stroke={C.green} strokeWidth={10} filter="url(#glowG)" />
        <circle
          cx={cx}
          cy={cy}
          r={r + 20}
          fill="none"
          stroke={C.red}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={arco}
          strokeDashoffset={arco * (1 - avance)}
          transform={`rotate(-90 ${cx} ${cy})`}
        />
        {marcas.map((m, i) => (
          <line key={i} {...m} stroke={C.white} strokeWidth={i % 3 === 0 ? 8 : 4} strokeLinecap="round" />
        ))}
        <line x1={cx} y1={cy} x2={cx} y2={cy - 95} stroke={C.white} strokeWidth={14} strokeLinecap="round" transform={`rotate(${horaAng} ${cx} ${cy})`} />
        <line x1={cx} y1={cy} x2={cx} y2={cy - 140} stroke={C.green} strokeWidth={8} strokeLinecap="round" transform={`rotate(${minAng} ${cx} ${cy})`} />
        <circle cx={cx} cy={cy} r={14} fill={C.red} />
      </g>

      {frame >= tDoce && (
        <g transform={`translate(765 1100) scale(${0.5 + 0.5 * doce})`}>
          <text textAnchor="middle" y={44} fontSize={150} fill={C.yellow} filter="url(#glowG)">
            ~12
          </text>
          <text textAnchor="middle" y={130} fontSize={86} fill={C.white} letterSpacing={8}>
            HS
          </text>
        </g>
      )}
    </SvgLayer>
  );
};

/* =====================================================================
   8 · CHINA — un chip viaja por un mapa simplificado
   ===================================================================== */
// contornos simplificados (caja de 100 x 80), escalados al dibujar
const EEUU: number[][] = [[6,8],[22,10],[40,14],[54,15],[62,22],[72,20],[80,26],[88,20],[96,12],[100,16],[97,28],[94,40],[98,48],[92,58],[94,70],[90,80],[86,64],[76,62],[70,66],[66,78],[60,70],[58,58],[46,56],[34,54],[22,48],[14,40],[8,30],[6,18]];
const CHINA: number[][] = [[4,34],[14,20],[26,14],[36,22],[48,16],[56,8],[66,12],[74,6],[86,10],[94,22],[88,32],[92,40],[82,46],[86,54],[74,62],[66,74],[54,70],[46,60],[34,60],[22,52],[10,46]];
const escalar = (pts: number[][], ox: number, oy: number, k: number) => pts.map(([x, y]) => `${ox + x * k},${oy + y * k}`).join(" ");

const bez = (t: number, p0: number[], p1: number[], p2: number[]) => ({
  x: (1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0],
  y: (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1],
});

export const Escena8: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tLeg = sync("legisladores", 0.12);
  const tChips = sync("chips", 0.4);
  const tChina = sync("china", 0.55);
  const tNiega = sync("niega", 0.75);

  const mapa = useS(0, { damping: 15, stiffness: 140, mass: 0.8 });
  const sello = useS(tLeg, { damping: 8, stiffness: 240, mass: 0.6 });
  const niega = ramp(frame, tNiega, tNiega + 14);
  const viaje = ramp(frame, tChips, Math.max(tChina, tChips + 12) + 4, 0, 1, Easing.inOut(Easing.cubic));
  const llegada = pulse(frame, Math.max(tChina, tChips + 12) + 4, 12);
  const rojo = frame >= Math.max(tChina, tChips + 12) ? 1 : 0;

  const P0 = [255, 634];
  const P1 = [540, 330];
  const P2 = [827, 618];
  const pos = bez(viaje, P0, P1, P2);
  const estela = Array.from({ length: 7 }, (_, i) => {
    const q = bez(Math.max(0, viaje - i * 0.035), P0, P1, P2);
    return { ...q, o: (1 - i / 7) * 0.5 * (viaje > 0 && viaje < 1 ? 1 : 0) };
  });

  return (
    <SvgLayer>
      {/* sello SEGÚN LEGISLADORES */}
      {frame >= tLeg && (
        <g transform={`translate(540 345) rotate(-6) scale(${3 - 2 * sello})`}>
          <rect x={-385} y={-56} width={770} height={112} rx={12} fill="#050505" stroke={C.red} strokeWidth={10} />
          <text y={26} textAnchor="middle" fontSize={62} fill={C.red} letterSpacing={2}>
            SEGÚN LEGISLADORES
          </text>
        </g>
      )}

      <g opacity={mapa} transform={`translate(0 ${(1 - mapa) * 40})`}>
        {/* EE.UU. (simplificado) */}
        <polygon points={escalar(EEUU, 50, 470, 4.1)} fill="url(#dots)" stroke={C.green} strokeWidth={6} strokeLinejoin="round" />
        <text x={255} y={868} textAnchor="middle" fontSize={46} fill={C.green} letterSpacing={6}>
          EE.UU.
        </text>
        {/* China (simplificado) */}
        <polygon
          points={escalar(CHINA, 630, 470, 4.1)}
          fill={rojo ? "rgba(255,45,61,0.28)" : "url(#dots)"}
          stroke={rojo ? C.red : C.green}
          strokeWidth={6 + llegada * 8}
          strokeLinejoin="round"
          filter={rojo ? "url(#glowR)" : undefined}
        />
        <text x={827} y={868} textAnchor="middle" fontSize={46} fill={rojo ? C.red : C.green} letterSpacing={6}>
          CHINA
        </text>

        {/* ruta punteada */}
        <path d={`M ${P0[0]} ${P0[1]} Q ${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" opacity={0.7} strokeDashoffset={-frame * 2} />
      </g>

      {/* chip viajero */}
      {estela.map((e, i) => (
        <circle key={i} cx={e.x} cy={e.y} r={22 - i * 2} fill={C.green} opacity={e.o} />
      ))}
      {frame >= tChips && viaje < 1 && (
        <g filter="url(#glowG)">
          <ChipIcon x={pos.x} y={pos.y} s={0.42} label="" glow={0.9} />
        </g>
      )}
      {llegada > 0.02 && <circle cx={P2[0]} cy={P2[1]} r={(1 - llegada) * 200 + 20} fill="none" stroke={C.red} strokeWidth={10} opacity={llegada} />}

      {/* él niega... */}
      {frame >= tNiega && (
        <g transform={`translate(540 ${1170 + (1 - niega) * 30})`} opacity={niega}>
          <rect x={-470} y={-52} width={940} height={104} rx={18} fill="#f4f4f0" />
          <text y={22} textAnchor="middle" fontSize={48} fill="#101010">
            Él niega haber compartido secretos
          </text>
        </g>
      )}
    </SvgLayer>
  );
};

/* =====================================================================
   9 · CIERRE — gráfico, máximo marcado, -1/3, pregunta que rebota
   ===================================================================== */
const SERIE = [8, 10, 9, 13, 17, 16, 22, 28, 26, 33, 41, 48, 55, 52, 61, 70, 78, 74, 86, 95, 100, 92, 81, 70, 62, 55, 50, 47, 52, 58, 66, 61, 64];

export const Escena9: React.FC = () => {
  const frame = useCurrentFrame();
  const sync = useSync();
  const tTercio = sync("tercio", 0.3);
  const tMax = sync("maximo", 0.42);
  const tCompras = sync("compras", 0.62);

  const entra = useS(0, { damping: 14, stiffness: 150, mass: 0.8 });
  const dibuja = ramp(frame, 3, Math.max(tMax, 40), 0, 1, Easing.inOut(Easing.quad));
  const maximo = useS(tMax, { damping: 10, stiffness: 200, mass: 0.7 });
  const caida = ramp(frame, tTercio, tTercio + 16);
  const tercio = useS(tTercio + 6, { damping: 8, stiffness: 230, mass: 0.6 });
  const pregunta = useS(tCompras, { damping: 9, stiffness: 200, mass: 0.7 });
  const rebota = frame >= tCompras + 8 ? Math.abs(Math.sin((frame - tCompras) / 6)) * -16 : 0;
  const escala = frame >= tCompras + 8 ? 1 + 0.045 * Math.sin((frame - tCompras) / 3) : 1;

  const x0 = 90;
  const x1 = 990;
  const base = 1040;
  const alto = 640;
  const px = (i: number) => x0 + (i / (SERIE.length - 1)) * (x1 - x0);
  const py = (v: number) => base - (v / 100) * alto;
  const d = SERIE.map((v, i) => `${i === 0 ? "M" : "L"} ${px(i)} ${py(v)}`).join(" ");
  const iMax = SERIE.indexOf(100);
  const yMax = py(100);
  const yFin = py(SERIE[SERIE.length - 1]);

  return (
    <SvgLayer>
      <g opacity={entra}>
        <text x={90} y={370} fontSize={46} fill={C.grey} letterSpacing={6}>
          NVDA · ACCIÓN
        </text>
        <line x1={x0} y1={base} x2={x1} y2={base} stroke="#3a4228" strokeWidth={5} strokeLinecap="round" />
        <path d={d} fill="none" stroke={C.green} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - dibuja} filter="url(#glowG)" />
      </g>

      {/* máximo marcado */}
      {frame >= tMax && (
        <g opacity={Math.min(1, maximo * 2)}>
          <line x1={x0} y1={yMax} x2={x1} y2={yMax} stroke={C.yellow} strokeWidth={4} strokeDasharray="12 12" opacity={0.8} />
          <circle cx={px(iMax)} cy={yMax} r={16 + 8 * pulse(frame, tMax, 10)} fill={C.yellow} />
          <g transform={`translate(${px(iMax)} ${yMax - 58}) scale(${maximo})`}>
            <rect x={-95} y={-34} width={190} height={60} rx={12} fill={C.yellow} />
            <text y={14} textAnchor="middle" fontSize={40} fill="#050505" letterSpacing={3}>
              MÁXIMO
            </text>
          </g>
        </g>
      )}

      {/* caída de un tercio */}
      {caida > 0 && (
        <g>
          <line x1={1022} y1={yMax} x2={1022} y2={yMax + (yFin - yMax) * caida} stroke={C.red} strokeWidth={9} strokeLinecap="round" />
          <polygon points={`1022,${yMax + (yFin - yMax) * caida + 6} 1004,${yMax + (yFin - yMax) * caida - 28} 1040,${yMax + (yFin - yMax) * caida - 28}`} fill={C.red} opacity={caida > 0.6 ? 1 : 0} />
          <circle cx={x1} cy={yFin} r={14} fill={C.red} />
        </g>
      )}
      {frame >= tTercio + 6 && (
        <g transform={`translate(880 ${yMax + 118}) scale(${0.4 + 0.6 * tercio})`}>
          <text textAnchor="middle" fontSize={118} fill={C.red} filter="url(#glowR)">
            -1/3
          </text>
        </g>
      )}

      {/* ¿COMPRÁS O TE ALEJÁS? 👇 */}
      {frame >= tCompras && (
        <g transform={`translate(540 ${1180 + rebota}) scale(${escala * (0.5 + 0.5 * pregunta)})`}>
          <rect x={-470} y={-100} width={940} height={250} rx={28} fill="rgba(0,0,0,0.78)" stroke={C.green} strokeWidth={8} />
          <text y={0} textAnchor="middle" fontSize={104} fill={C.white}>
            ¿COMPRÁS O
          </text>
          <text y={114} textAnchor="middle" fontSize={104} fill={C.green}>
            TE ALEJÁS? 👇
          </text>
        </g>
      )}

      <text x={540} y={1722} textAnchor="middle" fontSize={30} fill={C.grey} letterSpacing={2} opacity={0.9} fontWeight={600}>
        No es recomendación de inversión
      </text>
    </SvgLayer>
  );
};
