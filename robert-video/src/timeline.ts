/** Tiempos (segundos) compartidos por la imagen y por scripts/audio.ts. Una sola fuente de verdad. */
export const FPS = 30;
export const DURACION_S = 15;
export const FRAMES = FPS * DURACION_S; // 450
export const BPM = 120; // el pulso cae justo en 4,0 · 8,0 · 10,5 · 12,5 s (cortes secos al compás)
export const BEAT = 60 / BPM;

export const T = {
  // 1 · gancho (oscuro)
  notifs: [0.35, 0.85, 1.25, 1.55],
  // 2 · aparece Robert
  esfera: 2.2,
  absorbe: 2.4,
  // 3 · Robert en acción
  chat: 4.0,
  burbuja1: 4.3,
  razon: 5.0,
  burbuja2: 5.8,
  burbuja3: 6.8,
  pastilla: 7.3,
  // 4 · qué hace (un corte por título)
  titulos: [8.0, 8.75, 9.5],
  // 5 · logo
  logo: 10.5,
  palabra: 10.9,
  subtitulo: 11.5,
  // 6 · cierre
  cierre: 12.5,
  boton: 13.0,
  pie: 13.5,
};
export const CORTES = [2.2, 4.0, 8.0, 10.5, 12.5];
