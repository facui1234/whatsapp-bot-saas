import { staticFile, type CalculateMetadataFunction } from "remotion";
import { getAudioDurationInSeconds } from "@remotion/media-utils";
import { createTikTokStyleCaptions, type Caption } from "@remotion/captions";
import guion from "../guion.json";
import { FPS } from "./theme";

export type Tipo = "gancho" | "normal" | "clave" | "cierre";
export type Palabra = { texto: string; inicio: number; fin: number; amarillo: boolean };
export type Escena = {
  id: number;
  tipo: Tipo;
  fecha: string;
  texto: string;
  archivo: string;
  from: number;
  durationInFrames: number;
  audioFrames: number;
  palabras: Palabra[];
};
export type PalabraCaption = { texto: string; from: number; to: number; amarillo: boolean };
export type Pagina = { from: number; to: number; palabras: PalabraCaption[] };
export type VideoProps = { escenas: Escena[]; paginas: Pagina[]; fuenteCaptions: string };

const quitarAcentos = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const NUMEROS_EN_LETRAS = new Set(["siete", "doce", "ciento", "quince", "mil", "millones", "tercio"]);

/** Números y palabras EN MAYÚSCULA del guion → se resaltan en amarillo. */
const esAmarillo = (t: string) => {
  const limpio = t.replace(/[¿?¡!.,:;…"]/g, "");
  if (/\d/.test(limpio)) return true;
  const letras = limpio.replace(/[^A-Za-zÁÉÍÓÚÑÜáéíóúñü]/g, "");
  if (letras.length > 1 && letras === letras.toUpperCase()) return true;
  return NUMEROS_EN_LETRAS.has(quitarAcentos(limpio).replace(/[^a-z]/g, ""));
};

/** Texto que se ve en el subtítulo: sin comas, puntos ni puntos suspensivos (se dejan ¿ ? ¡ !). */
const mostrar = (t: string) => t.replace(/[.,:;…]+/g, "").trim();

const repartirAprox = (texto: string, dur: number) => {
  const ps = texto.split(/\s+/).filter(Boolean);
  const pesos = ps.map((p) => Math.max(1, p.replace(/[^\p{L}\d]/gu, "").length));
  const total = pesos.reduce((a, b) => a + b, 0);
  let acc = 0.05;
  return ps.map((p, i) => {
    const d = ((dur - 0.15) * pesos[i]) / total;
    const r = { texto: p, inicio: acc, fin: acc + d };
    acc += d;
    return r;
  });
};

const trozos = (n: number) => {
  const k = Math.ceil(n / 3);
  const base = Math.floor(n / k);
  const extra = n % k;
  return Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0));
};

export const calcular: CalculateMetadataFunction<VideoProps> = async ({ abortSignal }) => {
  const frases = guion.frases as { id: number; tipo: Tipo; texto: string; fecha: string }[];
  const archivos = frases.map((f) => `voz/${String(f.id).padStart(2, "0")}.mp3`);

  // Duración total = suma de los audios (+ pausas), medida desde los mp3 reales.
  const durs = await Promise.all(archivos.map((a) => getAudioDurationInSeconds(staticFile(a))));

  let caps: {
    fuente: string;
    frases: { id: number; texto: string; palabras: { texto: string; inicio: number; fin: number }[] }[];
  } | null = null;
  try {
    const r = await fetch(staticFile("voz/captions.json"), { signal: abortSignal });
    if (r.ok) caps = await r.json();
  } catch {
    /* sin captions.json: se usan tiempos aproximados */
  }

  const n = frases.length;
  const pausa = guion.pausaSegundos;
  const starts: number[] = [];
  let acc = 0;
  durs.forEach((d, i) => {
    starts.push(Math.round((acc + pausa * i) * FPS));
    acc += d;
  });

  let desactualizado = false;
  const escenas: Escena[] = frases.map((f, i) => {
    const audioFrames = Math.ceil(durs[i] * FPS);
    const durationInFrames = i < n - 1 ? starts[i + 1] - starts[i] : audioFrames + 15;
    const c = caps?.frases.find((x) => x.id === f.id);
    if (!c || c.texto !== f.texto) desactualizado = true;
    const base = c && c.texto === f.texto ? c.palabras : repartirAprox(f.texto, durs[i]);
    return {
      id: f.id,
      tipo: f.tipo,
      fecha: f.fecha,
      texto: f.texto,
      archivo: archivos[i],
      from: starts[i],
      durationInFrames,
      audioFrames,
      palabras: base.map((p) => ({ ...p, amarillo: esAmarillo(p.texto) })),
    };
  });

  // Subtítulos TikTok: páginas de 2-3 palabras por oración.
  const paginas: Pagina[] = [];
  for (const e of escenas) {
    const captions: Caption[] = e.palabras.map((p) => ({
      text: " " + mostrar(p.texto),
      startMs: p.inicio * 1000,
      endMs: p.fin * 1000,
      timestampMs: null,
      confidence: null,
    }));
    const { pages } = createTikTokStyleCaptions({ captions, combineTokensWithinMilliseconds: 700 });
    const frasePaginas: Pagina[] = [];
    let idx = 0;
    for (const page of pages) {
      const toks = page.tokens;
      let i = 0;
      for (const size of trozos(toks.length)) {
        const grupo = toks.slice(i, i + size);
        i += size;
        const palabras: PalabraCaption[] = grupo.map((t) => {
          const p = e.palabras[idx++];
          const from = e.from + Math.round((t.fromMs / 1000) * FPS);
          return { texto: t.text.trim(), from, to: from, amarillo: p?.amarillo ?? false };
        });
        frasePaginas.push({ from: palabras[0].from, to: 0, palabras });
      }
    }
    // cada palabra dura hasta que empieza la siguiente; cada página hasta la siguiente
    const finEscena = e.from + e.durationInFrames;
    frasePaginas.forEach((pg, pi) => {
      pg.to = frasePaginas[pi + 1]?.from ?? finEscena;
      pg.palabras.forEach((w, wi) => {
        w.to = pg.palabras[wi + 1]?.from ?? pg.to;
      });
    });
    paginas.push(...frasePaginas);
  }

  const last = escenas[n - 1];
  return {
    durationInFrames: last.from + last.durationInFrames,
    props: {
      escenas,
      paginas,
      fuenteCaptions: desactualizado ? "aproximado" : (caps?.fuente ?? "aproximado"),
    },
  };
};
