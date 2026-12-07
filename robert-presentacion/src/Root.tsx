import React from "react";
import { Composition } from "remotion";
import { Presentacion } from "./Presentacion";
import { FPS, FRAMES } from "./timeline";

export const Root: React.FC = () => (
  <Composition id="RobertPresentacion" component={Presentacion} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ conAudio: true }} />
);
