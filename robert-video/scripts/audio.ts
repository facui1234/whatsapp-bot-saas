/**
 * Música + efectos sintetizados en código (sin samples, sin derechos), mezcla con ducking y master.
 *
 *   npm run audio
 *
 * Salidas:
 *   public/audio/musica-sfx.wav        música + efectos (para la vista previa en Studio / <Audio>)
 *   out/audio-con-voz.wav              mezcla final master (voz −16 LUFS, música ~11 LU abajo, ducking −5 dB)
 *   out/audio-sin-voz.wav              misma pista sin voz, master a −16 LUFS
 * Imprime LUFS integrado y true peak medidos con ffmpeg (ebur128=peak=true).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { BEAT, DURACION_S, T } from "../src/timeline";

const raiz = path.resolve(import.meta.dirname, "..");
const SR = 48000;
const N = SR * DURACION_S;
const TAU = Math.PI * 2;
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

// ───────────── utilidades ─────────────
type Estereo = { L: Float32Array; R: Float32Array };
const bus = (): Estereo => ({ L: new Float32Array(N), R: new Float32Array(N) });
function poner(b: Estereo, t0: number, buf: Float32Array, gain = 1, pan = 0) {
  const i0 = Math.round(t0 * SR);
  const gl = gain * Math.cos(((pan + 1) * Math.PI) / 4);
  const gr = gain * Math.sin(((pan + 1) * Math.PI) / 4);
  for (let i = 0; i < buf.length; i++) {
    const k = i0 + i;
    if (k < 0 || k >= N) continue;
    b.L[k] += buf[i] * gl;
    b.R[k] += buf[i] * gr;
  }
}
const lp1 = (fc: number) => 1 - Math.exp((-TAU * fc) / SR);
let semilla = 12345;
const rnd = () => ((semilla = (semilla * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1;
const sawBL = (ph: number, h: number) => {
  let s = 0;
  for (let k = 1; k <= h; k++) s += Math.sin(TAU * k * ph) / k;
  return (s * 2) / Math.PI;
};

// ───────────── instrumentos ─────────────
function pad(freq: number, dur: number, fcIni: number, fcFin: number, atk = 0.45, rel = 0.7) {
  const n = Math.round((dur + rel) * SR);
  const o = new Float32Array(n);
  const h = Math.max(2, Math.min(12, Math.floor(3500 / freq)));
  let y1 = 0, y2 = 0;
  const dets = [2 ** (-5 / 1200), 2 ** (5 / 1200)];
  const ph = [Math.random(), Math.random()];
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / atk) * (t < dur ? 1 : Math.max(0, 1 - (t - dur) / rel)) ** 1.5;
    let x = 0;
    for (let d = 0; d < 2; d++) {
      ph[d] = (ph[d] + (freq * dets[d]) / SR) % 1;
      x += sawBL(ph[d], h) * 0.5;
    }
    const a = lp1(fcIni + (fcFin - fcIni) * Math.min(1, t / dur));
    y1 += a * (x - y1);
    y2 += a * (y1 - y2);
    o[i] = y2 * env;
  }
  return o;
}
function bajo(freq: number, dur = 0.42) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  let y = 0;
  const a = lp1(420);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph = (ph + freq / SR) % 1;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * 4.2);
    const x = Math.sin(TAU * ph) * 0.8 + sawBL(ph, 6) * 0.35;
    y += a * (x - y);
    o[i] = y * env;
  }
  return o;
}
function bombo(dur = 0.3) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = 42 + 90 * Math.exp(-t * 28);
    ph += (TAU * f) / SR;
    o[i] = Math.sin(ph) * Math.exp(-t * 11) * Math.min(1, t / 0.002);
  }
  return o;
}
function hat(dur = 0.05) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  let prev = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const x = rnd();
    const hp = x - prev * 0.97; // pasa-altos simple
    prev = x;
    o[i] = hp * Math.exp(-t * 90);
  }
  return o;
}
function pluck(freq: number, dur = 0.4) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 9);
    o[i] = (Math.sin(TAU * freq * t) + 0.3 * Math.sin(TAU * freq * 2 * t) * Math.exp(-t * 14)) * env;
  }
  return o;
}
function campana(freq: number, dur = 1.6) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.003) * Math.exp(-t * 2.6);
    o[i] = (Math.sin(TAU * freq * t) + 0.35 * Math.sin(TAU * freq * 2.76 * t) * Math.exp(-t * 3) + 0.18 * Math.sin(TAU * freq * 5.4 * t) * Math.exp(-t * 6)) * env;
  }
  return o;
}
function pop(f0: number, f1: number, dur = 0.12) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    const f = f0 + (f1 - f0) * Math.min(1, t / 0.04);
    ph += (TAU * f) / SR;
    o[i] = Math.sin(ph) * Math.exp(-t * 38) * Math.min(1, t / 0.002);
  }
  return o;
}
function tick(freq = 2600) {
  const n = Math.round(0.03 * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    o[i] = (Math.sin(TAU * freq * t) * 0.7 + rnd() * 0.3) * Math.exp(-t * 170);
  }
  return o;
}
function golpe(f0 = 190, f1 = 80, dur = 0.16) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    ph += (TAU * (f1 + (f0 - f1) * Math.exp(-t * 40))) / SR;
    o[i] = Math.sin(ph) * Math.exp(-t * 26) * Math.min(1, t / 0.002);
  }
  return o;
}
function whoosh(dur: number, f0: number, f1: number) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  let lo = 0, bp = 0;
  for (let i = 0; i < n; i++) {
    const p = i / n;
    const fc = f0 * (f1 / f0) ** p;
    const f = 2 * Math.sin((Math.PI * fc) / SR);
    const q = 0.35;
    const x = rnd();
    lo += f * bp;
    const hi = x - lo - q * bp;
    bp += f * hi;
    const env = Math.sin(Math.PI * p) ** 2;
    o[i] = bp * env;
  }
  return o;
}
function sub(dur = 0.5) {
  const n = Math.round(dur * SR);
  const o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    o[i] = Math.sin(TAU * 52 * t) * Math.exp(-t * 6) * Math.min(1, t / 0.01);
  }
  return o;
}
/** Reverb de Schroeder, estéreo. */
function reverb(inp: Estereo, mezcla = 1): Estereo {
  const out = bus();
  const combs = [1557, 1617, 1491, 1422, 1277, 1356];
  const aps = [225, 556, 441];
  (["L", "R"] as const).forEach((ch, c) => {
    const x = inp[ch];
    let acc = new Float32Array(N);
    for (const d0 of combs) {
      const d = d0 + c * 23;
      const buf = new Float32Array(d);
      let idx = 0, lpf = 0;
      for (let i = 0; i < N; i++) {
        const y = buf[idx];
        lpf += 0.35 * (y - lpf);
        buf[idx] = x[i] + lpf * 0.86;
        idx = (idx + 1) % d;
        acc[i] += y / combs.length;
      }
    }
    for (const d of aps) {
      const buf = new Float32Array(d);
      let idx = 0;
      for (let i = 0; i < N; i++) {
        const b = buf[idx];
        const v = acc[i] - 0.5 * b;
        buf[idx] = v;
        acc[i] = b + 0.5 * v;
        idx = (idx + 1) % d;
      }
    }
    for (let i = 0; i < N; i++) out[ch][i] = acc[i] * mezcla;
  });
  return out;
}

// ───────────── MÚSICA ─────────────
const musica = bus();
const send = bus(); // lo que va a la reverb
const CAMBIO = T.esfera; // la esfera llega: tenso → luminoso
const FIN_MUSICA = DURACION_S - 0.8;
const ACORDES: { t: number; raiz: number; notas: number[] }[] = [
  { t: CAMBIO, raiz: 36, notas: [60, 64, 67, 71] }, // C maj7
  { t: T.chat, raiz: 41, notas: [53, 57, 60, 64] }, // F maj7
  { t: 8.0, raiz: 43, notas: [55, 59, 62, 69] }, // G add9
  { t: 10.0, raiz: 45, notas: [57, 60, 64, 67] }, // Am7
  { t: T.titulos[0] + 1, raiz: 41, notas: [53, 57, 60, 64] }, // F maj7
  { t: T.logo, raiz: 43, notas: [55, 59, 62, 69] }, // G add9 (llega el logo)
  { t: T.cierre, raiz: 36, notas: [60, 64, 67, 71, 76] }, // C maj7 (se sostiene)
];
const acordeEn = (t: number) => [...ACORDES].reverse().find((a) => t + 0.01 >= a.t) ?? ACORDES[0];
// tensión: Am hueco con deriva lenta + latido + riser
for (const [f, g] of [[midi(33), 0.5], [midi(40), 0.35], [midi(45), 0.25]] as [number, number][]) {
  const b = pad(f, CAMBIO + 0.1, 160, 520, 0.8, 0.5);
  poner(musica, 0, b, g, -0.1);
  poner(send, 0, b, g * 0.3, 0.1);
}
{
  const dur = 1.3;
  const n = Math.round(dur * SR);
  const r = new Float32Array(n);
  let lo = 0, bp = 0;
  for (let i = 0; i < n; i++) {
    const p = i / n;
    const f = 2 * Math.sin((Math.PI * (500 + 5000 * p * p)) / SR);
    const hi = rnd() - lo - 0.5 * bp;
    bp += f * hi;
    lo += f * bp;
    r[i] = bp * p ** 2.2 * 0.5;
  }
  poner(musica, CAMBIO - dur + 0.05, r, 0.5);
}
for (let k = 0, t = 0.5; t < CAMBIO - 0.05; k++, t += BEAT) poner(musica, t, bombo(), 0.18 + 0.05 * k, 0);

// luminoso
ACORDES.forEach((a, i) => {
  const fin = i + 1 < ACORDES.length ? ACORDES[i + 1].t : DURACION_S + 0.5;
  const dur = fin - a.t + 0.25;
  const abre = a.t >= T.titulos[0];
  for (const nota of a.notas) {
    const b = pad(midi(nota), dur, abre ? 700 : 480, abre ? 2200 : 1500, 0.4, 0.8);
    poner(musica, a.t, b, 0.2, (nota % 5) / 5 - 0.4);
    poner(send, a.t, b, 0.16, 0.2);
  }
});
// bajo (patrón sincopado x..x..x.) y bombo
for (let bar = 0; bar * 4 * BEAT < FIN_MUSICA; bar++) {
  const tb = bar * 4 * BEAT;
  for (const off of [0, (3 * BEAT) / 2, 3 * BEAT]) {
    const t = tb + off;
    if (t < CAMBIO - 0.01 || t >= FIN_MUSICA) continue;
    const ac = acordeEn(t);
    poner(musica, t, bajo(midi(ac.raiz)), t >= T.cierre + 1 ? 0.35 : 0.6);
    poner(musica, t, bajo(midi(ac.raiz + 12), 0.3), 0.12);
  }
}
for (let t = CAMBIO; t < FIN_MUSICA - 0.5; t += BEAT) {
  const g = t < T.chat ? 0.45 : t < T.titulos[0] ? 0.5 : t < T.cierre ? 0.62 : 0.3;
  poner(musica, t, bombo(), g);
}
// hats a contratiempo desde que entra el chat
for (let t = T.chat + BEAT / 2; t < T.cierre; t += BEAT) poner(musica, t, hat(), t < T.titulos[0] ? 0.1 : 0.14, 0.25);
// arpegio en corcheas desde 8,0
for (let k = 0, t = 8.0; t < FIN_MUSICA; k++, t += BEAT / 2) {
  const ac = acordeEn(t);
  const seq = [0, 1, 2, 3, 2, 1];
  const nota = ac.notas[seq[k % seq.length] % ac.notas.length] + 12;
  const g = t < T.titulos[0] ? 0.1 : t < T.cierre ? 0.16 : 0.09;
  const p = pluck(midi(nota));
  poner(musica, t, p, g, ((k % 4) - 1.5) / 3);
  poner(send, t, p, g * 0.6, 0);
}
// reverb + fade final
{
  const rv = reverb(send, 0.45);
  for (let i = 0; i < N; i++) {
    musica.L[i] += rv.L[i];
    musica.R[i] += rv.R[i];
  }
  const f0 = (DURACION_S - 0.8) * SR;
  for (let i = Math.floor(f0); i < N; i++) {
    const g = Math.max(0, 1 - (i - f0) / (N - f0));
    musica.L[i] *= g;
    musica.R[i] *= g;
  }
}

// ───────────── EFECTOS ─────────────
const sfx = bus();
const sfxSend = bus();
T.notifs.forEach((t, i) => poner(sfx, t, golpe(200 - i * 10, 85), 0.55 + i * 0.05, -0.3 + i * 0.2));
poner(sfx, T.esfera, pop(380, 900, 0.2), 0.5);
{
  const w = whoosh(1.0, 300, 3200);
  poner(sfx, T.absorbe + 0.1, w, 0.9, -0.2);
  poner(sfxSend, T.absorbe + 0.1, w, 0.4);
}
poner(sfx, T.absorbe + 0.85, sub(0.6), 0.55);
{
  const c = campana(midi(84), 1.2);
  poner(sfx, T.absorbe + 0.8, c, 0.1, 0.2);
  poner(sfxSend, T.absorbe + 0.8, c, 0.12);
}
poner(sfx, T.burbuja1, pop(500, 760), 0.6, -0.35);
for (let k = 0; k < 10; k++) poner(sfx, T.razon + k * 0.05, tick(2300 + (k % 3) * 300), 0.28, -0.3);
poner(sfx, T.burbuja2, pop(640, 1020), 0.65, 0.35);
poner(sfx, T.burbuja3, pop(500, 760), 0.6, -0.35);
{
  poner(sfx, T.pastilla, pop(700, 1100), 0.5, 0);
  const d1 = campana(midi(88), 0.9);
  const d2 = campana(midi(93), 1.1);
  // las campanitas esperan a que termine «…como vos» (la voz 4 termina ~10,7 s)
  poner(sfx, T.pastilla + 0.3, d1, 0.2, 0);
  poner(sfx, T.pastilla + 0.39, d2, 0.22, 0);
  poner(sfxSend, T.pastilla + 0.3, d1, 0.15);
  poner(sfxSend, T.pastilla + 0.39, d2, 0.15);
}
T.titulos.forEach((t, i) => poner(sfx, t, tick(1500 - i * 120), 0.45));
{
  // logo: acorde de campanas (G add9) + sub + whoosh suave del barrido
  [79, 83, 86, 93].forEach((n, i) => {
    const c = campana(midi(n), 2.2);
    poner(sfx, T.logo + i * 0.035, c, 0.2, (i - 1.5) / 3);
    poner(sfxSend, T.logo + i * 0.035, c, 0.2);
  });
  poner(sfx, T.logo, sub(0.7), 0.3);
  const w = whoosh(0.6, 700, 4200);
  poner(sfx, T.palabra, w, 0.4, 0.2);
  poner(sfxSend, T.palabra, w, 0.15);
}
{
  poner(sfx, T.boton, pop(560, 880), 0.55, 0);
  const c = campana(midi(88), 1.6);
  poner(sfx, T.boton + 0.04, c, 0.15);
  poner(sfxSend, T.boton + 0.04, c, 0.15);
}
{
  const rv = reverb(sfxSend, 0.6);
  for (let i = 0; i < N; i++) {
    sfx.L[i] += rv.L[i];
    sfx.R[i] += rv.R[i];
  }
}

// ───────────── voz ─────────────
function leerWav(p: string): Float32Array {
  const raw = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", String(SR), "-"], { maxBuffer: 1 << 28 });
  return new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 4)).slice();
}
type Voz = { id: number; inicio: number; habla: number; archivo: string; padAntes: number };
const timing = JSON.parse(readFileSync(path.join(raiz, "public/voz/timing.json"), "utf8")) as Record<string, Voz>;
const voz = new Float32Array(N);
const mascara = new Float32Array(N); // 1 mientras habla (para el ducking)
for (const v of Object.values(timing)) {
  const buf = leerWav(path.join(raiz, "public", v.archivo));
  const i0 = Math.round((v.inicio - v.padAntes) * SR);
  for (let i = 0; i < buf.length && i0 + i < N; i++) voz[i0 + i] += buf[i];
  const a = Math.round((v.inicio - 0.12) * SR);
  const b = Math.round((v.inicio + v.habla + 0.1) * SR);
  for (let i = Math.max(0, a); i < Math.min(N, b); i++) mascara[i] = 1;
}

// ───────────── escritura, medición, mezcla ─────────────
function escribirWav(p: string, L: Float32Array, R: Float32Array | null, bits: 16 | 32 = 32) {
  const ch = R ? 2 : 1;
  const bytes = bits / 8;
  const data = Buffer.alloc(N * ch * bytes);
  for (let i = 0; i < N; i++) {
    for (let c = 0; c < ch; c++) {
      const x = c === 0 ? L[i] : R![i];
      const o = (i * ch + c) * bytes;
      if (bits === 32) data.writeFloatLE(x, o);
      else data.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(x * 32767))), o);
    }
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(bits === 32 ? 3 : 1, 20); h.writeUInt16LE(ch, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * ch * bytes, 28); h.writeUInt16LE(ch * bytes, 32); h.writeUInt16LE(bytes * 8, 34);
  h.write("data", 36); h.writeUInt32LE(data.length, 40);
  writeFileSync(p, Buffer.concat([h, data]));
}
export function medir(p: string) {
  const r = execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).toString();
  return r;
}
function stat(p: string) {
  let out = "";
  try {
    out = execFileSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  } catch (e) {
    out = String((e as { stderr?: string }).stderr ?? "");
  }
  return out;
}
function medidas(p: string) {
  const o = execFileSync("sh", ["-c", `ffmpeg -hide_banner -nostats -i "${p}" -vn -af ebur128=peak=true -f null - 2>&1 | sed -n '/Summary:/,$p'`], { encoding: "utf8" });
  const I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(o)?.[1]);
  const LRA = Number(/LRA:\s+(-?[\d.]+) LU/.exec(o)?.[1]);
  const TP = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(o)?.[1]);
  return { I, LRA, TP };
}
void stat; void medir;

const tmp = path.join(raiz, ".qa");
const out = path.join(raiz, "out");
mkdirSync(tmp, { recursive: true });
mkdirSync(out, { recursive: true });
mkdirSync(path.join(raiz, "public/audio"), { recursive: true });

const dB = (g: number) => 10 ** (g / 20);
// 1) voz → −16 LUFS integrado
escribirWav(path.join(tmp, "voz.wav"), voz, voz, 32);
const mv = medidas(path.join(tmp, "voz.wav"));
const gVoz = dB(-16 - mv.I);
console.log(`voz cruda ${mv.I} LUFS → ganancia ${(-16 - mv.I).toFixed(2)} dB`);
// 2) música → −27 LUFS (11 LU debajo de la voz), antes del ducking
escribirWav(path.join(tmp, "musica.wav"), musica.L, musica.R, 32);
const mm = medidas(path.join(tmp, "musica.wav"));
const gMus = dB(-27 - mm.I);
console.log(`música cruda ${mm.I} LUFS → ganancia ${(-27 - mm.I).toFixed(2)} dB`);
// 3) efectos: pico de −16 dBFS
let pico = 0;
for (let i = 0; i < N; i++) pico = Math.max(pico, Math.abs(sfx.L[i]), Math.abs(sfx.R[i]));
const gSfx = dB(-16) / pico;

// ducking: −5 dB mientras habla (ataque 80 ms, relajación 350 ms)
const duck = new Float32Array(N);
{
  let g = 1;
  const objetivo = dB(-5);
  const aA = 1 - Math.exp(-1 / (0.08 * SR));
  const aR = 1 - Math.exp(-1 / (0.35 * SR));
  for (let i = 0; i < N; i++) {
    const m = mascara[i] ? objetivo : 1;
    g += (m - g) * (m < g ? aA : aR);
    duck[i] = g;
  }
}
const mus = (i: number, ch: "L" | "R", ducked: boolean) => musica[ch][i] * gMus * (ducked ? duck[i] : 1);

const mixCon = bus();
const mixSin = bus();
const prev = bus();
const relPrev = 1 / gVoz; // vista previa: voz cruda + música/efectos a escala equivalente
for (let i = 0; i < N; i++) {
  for (const ch of ["L", "R"] as const) {
    mixCon[ch][i] = voz[i] * gVoz + mus(i, ch, true) + sfx[ch][i] * gSfx * duck[i] ** (6 / 5); // efectos −6 dB bajo la voz
    mixSin[ch][i] = mus(i, ch, false) + sfx[ch][i] * gSfx;
    prev[ch][i] = (mus(i, ch, true) + sfx[ch][i] * gSfx * duck[i] ** (6 / 5)) * relPrev;
  }
}
// la vista previa no debe pasar de 0 dBFS
let pp = 0;
for (let i = 0; i < N; i++) pp = Math.max(pp, Math.abs(prev.L[i]), Math.abs(prev.R[i]));
const k = pp > 0.95 ? 0.95 / pp : 1;
for (let i = 0; i < N; i++) { prev.L[i] *= k; prev.R[i] *= k; }
escribirWav(path.join(raiz, "public/audio/musica-sfx.wav"), prev.L, prev.R, 16);

// master: loudnorm de dos pasadas (lineal) a −16 LUFS, tope −2,5 dBTP + limitador de seguridad
function master(entrada: Estereo, nombre: string) {
  const crudo = path.join(tmp, `${nombre}-crudo.wav`);
  escribirWav(crudo, entrada.L, entrada.R, 32);
  const m1 = execFileSync("sh", ["-c", `ffmpeg -hide_banner -nostats -i "${crudo}" -af "loudnorm=I=-16:TP=-2.5:LRA=11:print_format=json" -f null - 2>&1`], { encoding: "utf8" });
  const j = JSON.parse(m1.slice(m1.lastIndexOf("{"), m1.lastIndexOf("}") + 1));
  const filtro = `loudnorm=I=-16:TP=-2.5:LRA=11:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true,alimiter=limit=0.708:level=disabled:attack=2:release=60`;
  const destino = path.join(out, `${nombre}.wav`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", crudo, "-af", filtro, "-ar", "48000", "-c:a", "pcm_s24le", destino]);
  const r = medidas(destino);
  console.log(`${nombre}: ${r.I} LUFS integrado · true peak ${r.TP} dBTP · LRA ${r.LRA} LU`);
  return r;
}
const rCon = master(mixCon, "audio-con-voz");
const rSin = master(mixSin, "audio-sin-voz");
writeFileSync(path.join(out, "audio-medidas.json"), JSON.stringify({ conVoz: rCon, sinVoz: rSin, ganancias: { vozDB: -16 - mv.I, musicaDB: -27 - mm.I }, duckingDB: -5 }, null, 2));
