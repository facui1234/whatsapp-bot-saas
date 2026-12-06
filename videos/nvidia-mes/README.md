# Nvidia: el mes en 1 minuto (Remotion)

Video vertical 1080x1920 @30fps, voz en off es-AR (Edge TTS, gratis) y subtítulos TikTok.

```bash
npm install
npm run voz          # guion.json -> public/voz/NN.mp3 (+ manifest.json). Sube +5% el rate "normal" si pasa de 62 s
npm run transcribir  # whisper.cpp -> public/voz/captions.json (tiempos por palabra)
npm run studio       # abrir el Studio
npm run render       # -> out/nvidia-mes.mp4
```

- La duración del video sale sola de la suma de los audios (`calculateMetadata`).
- Para cambiar texto o fechas: editá `guion.json` y volvé a correr `npm run voz` y `npm run transcribir`.
- `npm run transcribir -- --edge` usa los tiempos de palabra que entrega el propio motor de voz
  (sin compilar ni descargar whisper).
