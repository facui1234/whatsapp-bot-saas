import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import timing from "../public/voz/timing.json";
import { Apertura } from "./scene-apertura";
import { Industrias } from "./scene-industrias";
import { Cierre, Funciones } from "./scene-final";
import { EsperaFuentes } from "./fonts";
import { FPS, T } from "./timeline";

type Voz = { id: number; inicio: number; archivo: string; padAntes: number };
const VOCES = Object.values(timing) as Voz[];

export const Presentacion: React.FC<{ conAudio?: boolean }> = ({ conAudio = true }) => {
  const t = useCurrentFrame() / FPS;
  // cortes secos: una sola escena a la vez (el fondo nunca es negro)
  const escena = t < T.industrias[0] ? <Apertura /> : t < T.funciones[0] ? <Industrias /> : t < T.cierre ? <Funciones /> : <Cierre />;
  return (
    <EsperaFuentes>
      <AbsoluteFill style={{ background: "#fbfbfd" }}>
        {escena}
        {conAudio && (
          <>
            <Audio src={staticFile("audio/musica-sfx.wav")} />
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
