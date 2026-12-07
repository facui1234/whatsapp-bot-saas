/**
 * Cuadros de control.   npm run stills                 → out/stills/ (los 7 del pedido, tamaño completo)
 *                       npm run stills -- 1.0,3.4 .qa  → tiempos y carpeta a gusto (media escala si la carpeta es .qa)
 */
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { mkdirSync } from "node:fs";
import path from "node:path";

const raiz = path.resolve(import.meta.dirname, "..");
const tiempos = (process.argv[2] ?? "1.5,2.8,4.0,5.2,6.5,7.9,9.4,10.9,12.4,13.5,14.5,15.5,17.0,19.0").split(",").map(Number);
const carpeta = process.argv[3] ?? "out/stills";
const escala = carpeta.startsWith(".qa") ? 0.5 : 1;
const out = path.join(raiz, carpeta);
mkdirSync(out, { recursive: true });
const opts = { browserExecutable: "/opt/pw-browsers/chromium", chromeMode: "chrome-for-testing", chromiumOptions: { gl: "swangle" } } as const;

const serveUrl = await bundle({ entryPoint: path.join(raiz, "src/index.ts"), publicDir: path.join(raiz, "public") });
const comp = await selectComposition({ serveUrl, id: "RobertPresentacion", inputProps: { conAudio: false }, ...opts });
console.log("duración:", comp.durationInFrames, "frames =", comp.durationInFrames / comp.fps, "s");
for (const s of tiempos) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(s * comp.fps));
  const nombre = `t${s.toFixed(1).replace(".", "_")}s.png`;
  await renderStill({ composition: comp, serveUrl, frame, inputProps: { conAudio: false }, output: path.join(out, nombre), scale: escala, ...opts });
  console.log("  ", nombre, "(frame", frame + ")");
}
