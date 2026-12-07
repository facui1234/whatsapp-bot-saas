# Robert · video de lanzamiento (15 s, 9:16)

Remotion 4 · 1080×1920 · 30 fps · 450 frames. Voz: ElevenLabs `1NQ6aIFzE8xHC3CH1WGy` (eleven_multilingual_v2).

```bash
export ELEVENLABS_API_KEY=…      # nunca al repo
npm install
npm run voz        # 7 frases → public/voz/NN.wav + timing.json (prueba 0,92 → 0,98 → 1,0 y alternativas de texto)
npm run audio      # música + efectos por código, ducking −5 dB, master −16 LUFS → out/audio-*.wav
npx remotion render src/index.ts RobertLanzamiento out/video-mudo.mp4 --props='{"conAudio":false}' --muted --crf=16
ffmpeg -i out/video-mudo.mp4 -i out/audio-con-voz.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -ar 48000 -movflags +faststart out/robert-lanzamiento.mp4
npm run stills     # out/stills/ (1,0 · 3,0 · 5,9 · 7,4 · 9,0 · 11,8 · 14,0 s)
npm run studio
```

Tiempos de todas las escenas en `src/timeline.ts` (los lee también `scripts/audio.ts`). Guion y ajustes de voz en `guion.json`.
Logo real en `public/robert-*.svg`; `src/logo-data.ts` es el trazo de la palabra extraído tal cual.
