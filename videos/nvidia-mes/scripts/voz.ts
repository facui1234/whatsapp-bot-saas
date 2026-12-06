/**
 * Genera un mp3 por oración de guion.json en public/voz/ con msedge-tts (gratis, sin Python).
 * Si el total pasa de 62 s, sube +5% el rate de las oraciones "normal" y regenera.
 *
 *   npm run voz
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { HttpsProxyAgent } from "https-proxy-agent";
import { parseMedia } from "@remotion/media-parser";
import { nodeReader } from "@remotion/media-parser/node";

type Tipo = "gancho" | "normal" | "clave" | "cierre";
type Frase = { id: number; tipo: Tipo; texto: string; fecha: string };
type Guion = { voz: string; pausaSegundos: number; frases: Frase[] };

const LIMITE_SEGUNDOS = 62;
const PASO_NORMAL = 5; // % extra de rate para "normal" cada vez que nos pasamos
const MAX_AJUSTES = 1; // una sola subida de +5%, como se pidió (más allá suena apurado y casi no acorta)

// rate en %, pitch en Hz
const PERFIL: Record<Tipo, { rate: number; pitch: number }> = {
  gancho: { rate: 12, pitch: 3 },
  normal: { rate: 8, pitch: 0 },
  clave: { rate: -5, pitch: -2 },
  cierre: { rate: 0, pitch: -2 },
};

const firmado = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

const raiz = join(import.meta.dirname, "..");
const guion: Guion = JSON.parse(readFileSync(join(raiz, "guion.json"), "utf8"));
const dirVoz = join(raiz, "public", "voz");
mkdirSync(dirVoz, { recursive: true });

const nombreArchivo = (f: Frase) => `${String(f.id).padStart(2, "0")}.mp3`;

async function sintetizar(tts: MsEdgeTTS, f: Frase, extraNormal: number) {
  const base = PERFIL[f.tipo];
  const rate = base.rate + (f.tipo === "normal" ? extraNormal : 0);
  const { audioStream, metadataStream } = tts.toStream(f.texto, {
    rate: `${firmado(rate)}%`,
    pitch: `${firmado(base.pitch)}Hz`,
  });
  // Edge también informa cuándo empieza y dura cada palabra (unidades de 100 ns).
  const palabrasEdge: { texto: string; inicio: number; fin: number }[] = [];
  metadataStream?.on("data", (c: Buffer) => {
    try {
      for (const m of JSON.parse(c.toString()).Metadata ?? []) {
        if (m.Type === "WordBoundary")
          palabrasEdge.push({
            texto: m.Data.text.Text,
            inicio: m.Data.Offset / 1e7,
            fin: (m.Data.Offset + m.Data.Duration) / 1e7,
          });
      }
    } catch {
      /* fragmento incompleto: se ignora */
    }
  });
  const chunks: Buffer[] = [];
  for await (const c of audioStream) chunks.push(c as Buffer);
  const buf = Buffer.concat(chunks);
  if (buf.length < 2000) throw new Error(`Audio vacío para la frase ${f.id}`);
  writeFileSync(join(dirVoz, nombreArchivo(f)), buf);
  await new Promise((r) => setTimeout(r, 250)); // deja llegar los últimos metadatos
  return { rate, pitch: base.pitch, palabrasEdge };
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

async function generarTodo(extraNormal: number) {
  // Solo si hay proxy en el entorno (p. ej. contenedores cloud); en tu PC queda sin agente.
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  const tts = new MsEdgeTTS(proxy ? { agent: new HttpsProxyAgent(proxy) } : {});
  await tts.setMetadata(guion.voz, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3, { wordBoundaryEnabled: true });
  const manifest = [];
  for (const f of guion.frases) {
    let info;
    for (let intento = 1; ; intento++) {
      try {
        info = await sintetizar(tts, f, extraNormal);
        break;
      } catch (e) {
        if (intento >= 3) throw e;
        console.warn(`  reintento frase ${f.id} (${(e as Error).message})`);
      }
    }
    const dur = await duracion(join(dirVoz, nombreArchivo(f)));
    manifest.push({ ...f, archivo: `voz/${nombreArchivo(f)}`, duracion: dur, ...info });
    console.log(
      `  [${f.tipo.padEnd(6)}] ${nombreArchivo(f)}  ${dur.toFixed(2)}s  rate ${firmado(info.rate)}%  pitch ${firmado(info.pitch)}Hz`,
    );
  }
  tts.close();
  const total =
    manifest.reduce((s, m) => s + m.duracion, 0) + guion.pausaSegundos * (manifest.length - 1);
  return { manifest, total };
}

let extra = 0;
let resultado = await generarTodo(extra);
console.log(`Total: ${resultado.total.toFixed(2)}s (límite ${LIMITE_SEGUNDOS}s)\n`);

for (let i = 0; i < MAX_AJUSTES && resultado.total > LIMITE_SEGUNDOS; i++) {
  extra += PASO_NORMAL;
  console.log(`Pasa de ${LIMITE_SEGUNDOS}s → rate de "normal" +${extra}% extra, regenerando…`);
  resultado = await generarTodo(extra);
  console.log(`Total: ${resultado.total.toFixed(2)}s\n`);
}
if (resultado.total > LIMITE_SEGUNDOS) {
  console.warn(`⚠ Sigue pasando de ${LIMITE_SEGUNDOS}s tras el ajuste de +${PASO_NORMAL}%. Para entrar en ${LIMITE_SEGUNDOS}s hay que acortar el guion.`);
}

writeFileSync(
  join(dirVoz, "manifest.json"),
  JSON.stringify(
    { voz: guion.voz, pausa: guion.pausaSegundos, totalSegundos: resultado.total, extraNormal: extra, frases: resultado.manifest },
    null,
    2,
  ),
);
console.log("OK → public/voz/manifest.json");
