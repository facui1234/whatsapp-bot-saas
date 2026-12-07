/**
 * Voz de Róbert con ElevenLabs (voz 1NQ6aIFzE8xHC3CH1WGy). Una frase por archivo.
 *
 *   ELEVENLABS_API_KEY=… npm run voz            # genera todo
 *   npm run voz -- 3 5                          # solo las frases 3 y 5
 *
 * Para cada frase prueba las velocidades de guion.json (0,92 → 0,98 → 1,0) y se queda con la primera
 * cuyo habla (sin silencios) entra entre `inicio` y `limite`. Recorta silencio de inicio/fin usando los
 * tiempos por carácter que devuelve /with-timestamps y deja WAV mono 48 kHz en public/voz/NN.wav.
 * Escribe public/voz/timing.json (lo lee la composición).
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Frase = { id: number; inicio: number; limite: number; texto: string; alternativas?: string[] };
type Al = { characters: string[]; character_start_times_seconds: number[]; character_end_times_seconds: number[] };
const raiz = join(import.meta.dirname, "..");
const g = JSON.parse(readFileSync(join(raiz, "guion.json"), "utf8")) as {
  elevenlabs: { voiceId: string; modelId: string; stability: number; similarity_boost: number; style: number; use_speaker_boost: boolean; velocidades: number[] };
  frases: Frase[];
};
const dir = join(raiz, "public", "voz");
mkdirSync(dir, { recursive: true });
const timingPath = join(dir, "timing.json");
const previo: Record<string, unknown> = existsSync(timingPath) ? JSON.parse(readFileSync(timingPath, "utf8")) : {};
const solo = process.argv.slice(2).map(Number).filter(Boolean);
const PAD_ANTES = 0.04;
const PAD_DESPUES = 0.1;

async function tts(i: number, f: Frase, speed: number, texto: string) {
  const { voiceId, modelId, stability, similarity_boost, style, use_speaker_boost } = g.elevenlabs;
  const body = {
    text: texto,
    model_id: modelId,
    previous_text: g.frases[i - 1]?.texto,
    next_text: g.frases[i + 1]?.texto,
    voice_settings: { stability, similarity_boost, style, use_speaker_boost, speed },
  };
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}/with-timestamps?output_format=mp3_44100_128`;
  for (let n = 1; ; n++) {
    const r = await fetch(url, {
      method: "POST",
      headers: { "xi-api-key": process.env.ELEVENLABS_API_KEY ?? "", "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (r.ok) return (await r.json()) as { audio_base64: string; alignment: Al };
    const t = await r.text();
    if ((r.status === 429 || r.status >= 500) && n < 3) { await new Promise((s) => setTimeout(s, 1500 * n)); continue; }
    throw new Error(`ElevenLabs ${r.status} (frase ${f.id}): ${t.slice(0, 300)}`);
  }
}

const salida: Record<string, unknown> = { ...previo };
for (const [i, f] of g.frases.entries()) {
  if (solo.length && !solo.includes(f.id)) continue;
  const ventana = f.limite - f.inicio;
  let elegido: null | { speed: number; hablaIni: number; hablaFin: number; dur: number; texto: string } = null;
  const intentos = [f.texto, ...(f.alternativas ?? [])].flatMap((texto) => g.elevenlabs.velocidades.map((speed) => ({ texto, speed })));
  for (const { texto, speed } of intentos) {
    const { audio_base64, alignment: al } = await tts(i, f, speed, texto);
    const mp3 = join(dir, `${String(f.id).padStart(2, "0")}.raw.mp3`);
    writeFileSync(mp3, Buffer.from(audio_base64, "base64"));
    // bordes REALES del habla medidos sobre el audio (los tiempos por carácter se corren con «…» y pausas)
    const pcm = execFileSync("ffmpeg", ["-v", "error", "-i", mp3, "-f", "f32le", "-ac", "1", "-ar", "48000", "-"], { maxBuffer: 1 << 28 });
    const x = new Float32Array(pcm.buffer, pcm.byteOffset, Math.floor(pcm.byteLength / 4));
    const UMBRAL = 0.01;
    const vent = 240; // 5 ms
    const activo = (i: number) => { let m = 0; for (let k = i; k < Math.min(x.length, i + vent); k++) m = Math.max(m, Math.abs(x[k])); return m > UMBRAL; };
    let a0 = 0; while (a0 < x.length && !activo(a0)) a0 += vent;
    let a1 = x.length - vent; while (a1 > 0 && !activo(a1)) a1 -= vent;
    const hablaIni = a0 / 48000;
    const hablaFin = (a1 + vent) / 48000;
    const dur = hablaFin - hablaIni;
    const entra = dur <= ventana - 0.05;
    console.log(`  frase ${f.id} «${texto}» speed ${speed.toFixed(2)} → habla ${dur.toFixed(2)} s (ventana ${ventana.toFixed(2)} s) ${entra ? "ENTRA" : "no entra"}`);
    elegido = { speed, hablaIni, hablaFin, dur, texto };
    if (entra) break;
  }
  const e = elegido!;
  const t0 = Math.max(0, e.hablaIni - PAD_ANTES);
  const t1 = e.hablaFin + PAD_DESPUES;
  const wav = join(dir, `${String(f.id).padStart(2, "0")}.wav`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", join(dir, `${String(f.id).padStart(2, "0")}.raw.mp3`),
    "-ss", t0.toFixed(3), "-to", t1.toFixed(3), "-af", "afade=t=in:d=0.02,afade=t=out:st=" + (t1 - t0 - 0.06).toFixed(3) + ":d=0.06",
    "-ar", "48000", "-ac", "1", wav]);
  const durWav = t1 - t0;
  salida[f.id] = { id: f.id, texto: e.texto, textoOriginal: f.texto, inicio: f.inicio, limite: f.limite, speed: e.speed, habla: e.dur, archivo: `voz/${String(f.id).padStart(2, "0")}.wav`, duracion: durWav, padAntes: e.hablaIni - t0 };
  if (e.dur > ventana - 0.05) console.warn(`  ⚠ frase ${f.id} NO ENTRA ni a ${e.speed}: hay que acortar el texto`);
}
writeFileSync(timingPath, JSON.stringify(salida, null, 2));
console.log("OK → public/voz/timing.json");
