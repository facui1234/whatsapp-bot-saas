/** Tiempos (segundos) compartidos por la imagen y por scripts/audio.ts. Una sola fuente de verdad. */
export const FPS = 30;
export const DURACION_S = 20;
export const FRAMES = FPS * DURACION_S; // 600
export const BPM = 120; // el pulso cae justo en 3,0 · 6,0 · 11,0 · 14,0 · 16,0 s (cortes secos al compás: todos los cortes caen en múltiplos de 0,5 s)
export const BEAT = 60 / BPM;

export const T = {
  // 1 · gancho (oscuro)
  notifs: [0.5, 1.2, 1.8, 2.3],
  // 2 · aparece Robert
  esfera: 3.0,
  absorbe: 3.2,
  // 3 · Robert en acción
  chat: 6.0,
  burbuja1: 6.3,
  razon: 7.6,
  burbuja2: 8.6,
  burbuja3: 10.0,
  pastilla: 10.6,
  // 4 · qué hace (un corte por título)
  titulos: [11.0, 12.0, 13.0],
  // 5 · logo
  logo: 14.0,
  palabra: 14.4,
  subtitulo: 15.0,
  // 6 · cierre
  cierre: 16.0,
  boton: 17.4,
  pie: 18.2,
};
export const CORTES = [3.0, 6.0, 11.0, 14.0, 16.0];
