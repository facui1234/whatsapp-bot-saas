/**
 * Voz en off con ElevenLabs (tu voz guardada) + tiempos EXACTOS por palabra.
 *
 *   export ELEVENLABS_API_KEY=tu_key      # nunca la subas al repo
 *   npm run voz:eleven
 *
 * - Lee guion.json (voiceId y modelo en "elevenlabs") y genera public/voz/NN.mp3, uno por oración.
 * - Usa el endpoint /with-timestamps: devuelve el instante de cada carácter, de ahí salen las palabras
 *   → escribe public/voz/captions.json directo (no hace falta whisper).
 * - Si el total pasa de 62 s, vuelve a generar solo las "normal" con +5% de velocidad (una vez).
 * - Cada corrida consume créditos: ≈ 1 por carácter (el guion tiene ~1.070).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseMedia } from "@remotion/media-parser";
import { nodeReader } from "@remotion/media-parser/node";

type Tipo = "gancho" | "normal" | "clave" | "cierre";
type Frase = { id: number; tipo: Tipo; texto: string; fecha: string };
type Guion = {
  pausaSegundos: number;
  elevenlabs: { voiceId: string; modelId: string };
  frases: Frase[];
};
type Alineacion = {
  characters: string[];
  character_start_times_seconds: number[];
  character_end_times_seconds: number[];
};

const LIMITE_SEGUNDOS = 62;
const PASO_VELOCIDAD_NORMAL = 0.05;

// Equivalente al perfil por tipo de oración. speed admite 0.7–1.2 en ElevenLabs.
// stability baja = más expresivo; style sube la expresividad.
const PERFIL: Record<Tipo, { speed: number; stability: number; style: number }> = {
  gancho: { speed: 1.1, stability: 0.35, style: 0.45 },
  normal: { speed: 1.05, stability: 0.5, style: 0.3 },
  clave: { speed: 0.95, stability: 0.55, style: 0.25 },
  cierre: { speed: 1.0, stability: 0.55, style: 0.25 },
};

const raiz = join(import.meta.dirname, "..");
const guion: Guion = JSON.parse(readFileSync(join(raiz, "guion.json"), "utf8"));
const dirVoz = join(raiz, "public", "voz");
mkdirSync(dirVoz, { recursive: true });

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
  console.error("Falta ELEVENLABS_API_KEY. Ejemplo:  ELEVENLABS_API_KEY=xxxx npm run voz:eleven");
  process.exit(1);
}
const { voiceId, modelId } = guion.elevenlabs;
const nombre = (f: Frase) => `${String(f.id).padStart(2, "0")}.mp3`;

/** Junta los caracteres con tiempos en palabras (separadas por espacios), tal como están en el guion. */
function palabrasDe(al: Alineacion) {
  const palabras: { texto: string; inicio: number; fin: number }[] = [];
  let buf = "";
  let inicio = 0;
  let fin = 0;
  al.characters.forEach((ch, i) => {
    if (/\s/.test(ch)) {
      if (buf) palabras.push({ texto: buf, inicio, fin });
      buf = "";
    } else {
      if (!buf) inicio = al.character_start_times_seconds[i];
      buf += ch;
      fin = al.character_end_times_seconds[i];
    }
  });
  if (buf) palabras.push({ texto: buf, inicio, fin });
  return palabras;
}

async function duracion(path: string) {
  const { durationInSeconds } = await parseMedia({
    src: path,
    reader: nodeReader,
    fields: { durationInSeconds: true },
    acknowledgeRemotionLicense: true,
  });
  if (!durationInSeconds) throw new Error(`No pude medir ${path}`);
  return durationInSeconds;
}

async function generar(f: Frase, i: number, extraNormal: number) {
  const p = PERFIL[f.tipo];
  const speed = Math.min(1.2, p.speed + (f.tipo === "normal" ? extraNormal : 0));
  const cuerpo = {
    text: f.texto,
    model_id: modelId,
    // contexto de las oraciones vecinas: mantiene el ritmo y la entonación entre cortes
    previous_text: guion.frases[i - 1]?.texto,
    next_text: guion.frases[i + 1]?.texto,
    voice_settings: {
      stability: p.stability,
      similarity_boost: 0.75,
      style: p.style,
      use_speaker_boost: true,
      speed,
    },
  };
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`;

  for (let intento = 1; ; intento++) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "xi-api-key": apiKey!, "Content-Type": "application/json" },
      body: JSON.stringify(cuerpo),
    });
    if (res.ok) {
      const json = (await res.json()) as { audio_base64: string; alignment: Alineacion };
      writeFileSync(join(dirVoz, nombre(f)), Buffer.from(json.audio_base64, "base64"));
      return { alignment: json.alignment, speed };
    }
    const detalle = await res.text();
    const reintentable = res.status === 429 || res.status >= 500;
    if (!reintentable || intento >= 3) {
      throw new Error(`ElevenLabs ${res.status} en la frase ${f.id}: ${detalle.slice(0, 300)}`);
    }
    console.warn(`  reintento frase ${f.id} (HTTP ${res.status})`);
    await new Promise((r) => setTimeout(r, 1500 * intento));
  }
}

async function generarTodo(extraNormal: number, soloNormal: boolean, previo?: Resultado) {
  const filas: Resultado["filas"] = [];
  for (const [i, f] of guion.frases.entries()) {
    if (soloNormal && f.tipo !== "normal" && previo) {
      filas.push(previo.filas[i]); // se conserva lo ya generado (y pagado)
      continue;
    }
    const { alignment, speed } = await generar(f, i, extraNormal);
    const palabras = palabrasDe(alignment);
    const esperadas = f.texto.split(/\s+/).filter(Boolean).length;
    if (palabras.length !== esperadas) {
      console.warn(`  ⚠ frase ${f.id}: ${palabras.length} palabras con tiempo vs ${esperadas} en el guion`);
    }
    const dur = await duracion(join(dirVoz, nombre(f)));
    filas.push({ frase: f, dur, speed, palabras });
    console.log(
      `  [${f.tipo.padEnd(6)}] ${nombre(f)}  ${dur.toFixed(2)}s  speed ${speed.toFixed(2)}  (${palabras.length} palabras)`,
    );
  }
  const total = filas.reduce((s, r) => s + r.dur, 0) + guion.pausaSegundos * (filas.length - 1);
  return { filas, total } satisfies Resultado;
}

type Resultado = {
  filas: { frase: Frase; dur: number; speed: number; palabras: { texto: string; inicio: number; fin: number }[] }[];
  total: number;
};

console.log(`Voz ${voiceId} · modelo ${modelId}`);
let extra = 0;
let resultado = await generarTodo(extra, false);
console.log(`Total: ${resultado.total.toFixed(2)}s (límite ${LIMITE_SEGUNDOS}s)\n`);

if (resultado.total > LIMITE_SEGUNDOS) {
  extra = PASO_VELOCIDAD_NORMAL;
  console.log(`Pasa de ${LIMITE_SEGUNDOS}s → velocidad de "normal" +5%, regenerando solo esas…`);
  resultado = await generarTodo(extra, true, resultado);
  console.log(`Total: ${resultado.total.toFixed(2)}s`);
  if (resultado.total > LIMITE_SEGUNDOS) {
    console.warn(`⚠ Sigue pasando de ${LIMITE_SEGUNDOS}s. Para entrar hay que acortar el guion.`);
  }
}

writeFileSync(
  join(dirVoz, "manifest.json"),
  JSON.stringify(
    {
      voz: `elevenlabs:${voiceId}`,
      pausa: guion.pausaSegundos,
      totalSegundos: resultado.total,
      extraNormal: extra,
      frases: resultado.filas.map((r) => ({
        ...r.frase,
        archivo: `voz/${nombre(r.frase)}`,
        duracion: r.dur,
        speed: r.speed,
      })),
    },
    null,
    2,
  ),
);
writeFileSync(
  join(dirVoz, "captions.json"),
  JSON.stringify(
    {
      fuente: "elevenlabs-timestamps",
      modelo: modelId,
      frases: resultado.filas.map((r) => ({ id: r.frase.id, texto: r.frase.texto, palabras: r.palabras })),
    },
    null,
    2,
  ),
);
console.log("\nOK → public/voz/*.mp3, manifest.json y captions.json");
