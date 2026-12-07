/** Tiempos (segundos) compartidos por la imagen y por scripts/audio.ts. Una sola fuente de verdad. */
export const FPS = 30;
export const DURACION_S = 20;
export const FRAMES = FPS * DURACION_S; // 600
export const BPM = 120; // todos los cortes caen en múltiplos de 0,5 s (el pulso)
export const BEAT = 60 / BPM;

export const T = {
  // 1 · gancho: mensajes que no paran
  titular: 0.5,
  notifs: [1.0, 1.55, 2.0, 2.4],
  // 2 · aparece Robert (esfera absorbe todo y se vuelve logo; el barrido cae en «Róbert»)
  esfera: 3.3,
  absorbe: 3.5,
  morph: 4.4,
  palabra: 4.7,
  tagline: 5.5,
  pie: 6.0,
  // 3 · para cualquier negocio: una tarjeta por rubro (1,5 s cada una)
  industrias: [7.0, 8.5, 10.0, 11.5],
  // 4 · qué hace (degradé de marca), un corte por título
  funciones: [13.0, 14.0, 15.0],
  // 5 · cierre
  cierre: 16.0,
  boton: 17.5,
  pieCierre: 18.4,
};
export const CORTES = [7.0, 13.0, 16.0];
