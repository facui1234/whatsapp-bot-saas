/**
 * Saca los tiempos de cada palabra con whisper.cpp (@remotion/install-whisper-cpp, sin Python).
 * Transcribe cada mp3 de public/voz/ y alinea el resultado con el texto EXACTO de guion.json,
 * para que en pantalla se vea el guion (mayúsculas, números, puntuación) y no los errores de whisper.
 *
 *   npm run transcribir
 *
 * Genera public/voz/captions.json (tiempos en segundos relativos al inicio de cada oración).
 * Requiere compilador (make + gcc/clang) en macOS/Linux; en Windows baja un binario ya compilado.
 */
import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
} from "@remotion/install-whisper-cpp";

const WHISPER_VERSION = "1.5.5";
// Multilingüe (sin ".en"), así entiende español. "small" alcanza de sobra para voz sintética limpia;
// si querés más precisión: "medium" (≈1,5 GB).
const MODELO = "small" as const;

const raiz = join(import.meta.dirname, "..");
const dirVoz = join(raiz, "public", "voz");
const whisperPath = join(raiz, "whisper.cpp");
const tmp = join(raiz, ".tmp-whisper");
mkdirSync(tmp, { recursive: true });

type Frase = { id: number; texto: string };
const guion: { frases: Frase[] } = JSON.parse(readFileSync(join(raiz, "guion.json"), "utf8"));
const manifest: {
  frases: { id: number; duracion: number; palabrasEdge?: { texto: string; inicio: number; fin: number }[] }[];
} = JSON.parse(
  readFileSync(join(dirVoz, "manifest.json"), "utf8"),
);

type Palabra = { texto: string; inicio: number; fin: number };
type W = { texto: string; inicio: number; fin: number };

const norm = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, "");

const lev = (a: string, b: string) => {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
};
const parecidas = (a: string, b: string) =>
  a === b || (a.length >= 4 && b.length >= 4 && lev(a, b) <= 1);

/** Reparte las palabras del guion sobre un tramo [t0, t1] según su largo (para lo que whisper no reconoció). */
function repartir(palabras: string[], t0: number, t1: number): { inicio: number; fin: number }[] {
  const pesos = palabras.map((p) => Math.max(1, norm(p).length));
  const total = pesos.reduce((a, b) => a + b, 0);
  let acc = t0;
  return pesos.map((p) => {
    const dur = ((t1 - t0) * p) / total;
    const r = { inicio: acc, fin: acc + dur };
    acc += dur;
    return r;
  });
}

/** Alineación monótona (LCS difusa) entre palabras del guion y palabras de whisper. */
function alinear(script: string[], whisper: W[], duracion: number): Palabra[] {
  const S = script.map(norm);
  const H = whisper.map((w) => norm(w.texto));
  const n = S.length;
  const m = H.length;
  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      dp[i][j] =
        S[i] && H[j] && parecidas(S[i], H[j])
          ? 1 + dp[i + 1][j + 1]
          : Math.max(dp[i + 1][j], dp[i][j + 1]);

  const par = new Map<number, number>(); // índice guion -> índice whisper
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (S[i] && H[j] && parecidas(S[i], H[j]) && dp[i][j] === 1 + dp[i + 1][j + 1]) {
      par.set(i, j);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++;
    else j++;
  }

  const salida: Palabra[] = script.map((t) => ({ texto: t, inicio: 0, fin: 0 }));
  const primero = whisper[0]?.inicio ?? 0;
  const ultimo = whisper[m - 1]?.fin ?? duracion;
  let i = 0;
  while (i < n) {
    if (par.has(i)) {
      const w = whisper[par.get(i)!];
      salida[i].inicio = w.inicio;
      salida[i].fin = w.fin;
      i++;
      continue;
    }
    let k = i;
    while (k < n && !par.has(k)) k++;
    const t0 = i > 0 ? salida[i - 1].fin : primero;
    const t1 = k < n ? whisper[par.get(k)!].inicio : ultimo;
    const r = repartir(script.slice(i, k), t0, Math.max(t1, t0 + 0.05 * (k - i)));
    r.forEach((x, idx) => Object.assign(salida[i + idx], x));
    i = k;
  }
  return salida;
}

const palabrasDe = (texto: string) => texto.split(/\s+/).filter(Boolean);

async function conWhisper() {
  console.log("→ Instalando whisper.cpp", WHISPER_VERSION, "(la primera vez compila, ~1-2 min)…");
  await installWhisperCpp({ to: whisperPath, version: WHISPER_VERSION, printOutput: false });
  console.log(`→ Modelo "${MODELO}" (multilingüe)…`);
  await downloadWhisperModel({ model: MODELO, folder: whisperPath, printOutput: false });

  const out = [];
  for (const f of guion.frases) {
    const mp3 = join(dirVoz, `${String(f.id).padStart(2, "0")}.mp3`);
    const wav = join(tmp, `${String(f.id).padStart(2, "0")}.wav`);
    // whisper.cpp necesita WAV 16 kHz mono. Usamos el ffmpeg que trae Remotion (no hace falta instalar nada).
    execSync(`npx remotion ffmpeg -y -loglevel error -i "${mp3}" -ar 16000 -ac 1 "${wav}"`, {
      cwd: raiz,
      stdio: "inherit",
    });
    const salida = await transcribe({
      inputPath: wav,
      whisperPath,
      whisperCppVersion: WHISPER_VERSION,
      model: MODELO,
      modelFolder: whisperPath,
      language: "es",
      tokenLevelTimestamps: true,
      splitOnWord: true,
    });
    const { captions } = toCaptions({ whisperCppOutput: salida });
    const w: W[] = captions
      .map((c) => ({ texto: c.text.trim(), inicio: c.startMs / 1000, fin: c.endMs / 1000 }))
      .filter((c) => norm(c.texto));
    const dur = manifest.frases.find((x) => x.id === f.id)!.duracion;
    const palabras = alinear(palabrasDe(f.texto), w, dur);
    console.log(`  frase ${f.id}: ${w.length} palabras detectadas → ${palabras.length} del guion`);
    out.push({ id: f.id, texto: f.texto, palabras });
  }
  return out;
}

/** Tiempos que informa el propio motor de voz (msedge-tts). Exactos para voz sintética; sin descargas extra. */
function conEdge() {
  return guion.frases.map((f) => {
    const m = manifest.frases.find((x) => x.id === f.id)!;
    if (!m.palabrasEdge?.length) throw new Error(`Falta palabrasEdge en la frase ${f.id}: corré npm run voz`);
    const palabras = alinear(palabrasDe(f.texto), m.palabrasEdge, m.duracion);
    console.log(`  frase ${f.id}: ${m.palabrasEdge.length} palabras de Edge → ${palabras.length} del guion`);
    return { id: f.id, texto: f.texto, palabras };
  });
}

function aproximado() {
  return guion.frases.map((f) => {
    const dur = manifest.frases.find((x) => x.id === f.id)!.duracion;
    const ps = palabrasDe(f.texto);
    const t = repartir(ps, 0.05, dur - 0.1);
    return { id: f.id, texto: f.texto, palabras: ps.map((texto, i) => ({ texto, ...t[i] })) };
  });
}

let fuente: "whisper" | "edge-tts" | "aproximado" = "whisper";
let frases;
if (process.argv.includes("--edge")) {
  // Atajo: usar directamente los tiempos de Edge, sin instalar ni compilar whisper.
  fuente = "edge-tts";
  frases = conEdge();
} else {
  try {
    frases = await conWhisper();
  } catch (e) {
    console.error("\n⚠ No pude usar whisper:", (e as Error).message);
    try {
      console.error("  Uso los tiempos de palabra que entrega Edge TTS.\n");
      fuente = "edge-tts";
      frases = conEdge();
    } catch {
      console.error("  Uso tiempos APROXIMADOS (reparto por largo de palabra).\n");
      fuente = "aproximado";
      frases = aproximado();
    }
  }
}

writeFileSync(join(dirVoz, "captions.json"), JSON.stringify({ fuente, modelo: MODELO, frases }, null, 2));
console.log(`OK → public/voz/captions.json (fuente: ${fuente})`);
