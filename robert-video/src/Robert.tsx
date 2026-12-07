import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import timing from "../public/voz/timing.json";
import { Apertura } from "./scene-apertura";
import { Chat } from "./scene-chat";
import { Cierre, LogoEscena, Titulos } from "./scene-final";
import { EsperaFuentes } from "./fonts";
import { FPS, T } from "./timeline";

type Voz = { id: number; inicio: number; archivo: string; padAntes: number };
const VOCES = Object.values(timing) as Voz[];

export const Robert: React.FC<{ conAudio?: boolean }> = ({ conAudio = true }) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  // cortes secos: una sola escena a la vez
  const escena =
    t < T.chat ? <Apertura /> : t < T.titulos[0] ? <Chat /> : t < T.logo ? <Titulos /> : t < T.cierre ? <LogoEscena /> : <Cierre />;
  return (
    <EsperaFuentes>
      <AbsoluteFill style={{ background: "#fbfbfd" }}>
        {escena}
        {conAudio && (
          <>
            {/* música + efectos ya mezclados (scripts/audio.ts) */}
            <Audio src={staticFile("audio/musica-sfx.wav")} />
            {/* cada frase en su segundo exacto: el habla (sin silencio) arranca en `inicio` */}
            {VOCES.map((v) => (
              <Sequence key={v.id} from={Math.max(0, Math.round((v.inicio - v.padAntes) * FPS))}>
                <Audio src={staticFile(v.archivo)} />
              </Sequence>
            ))}
          </>
        )}
      </AbsoluteFill>
    </EsperaFuentes>
  );
};
