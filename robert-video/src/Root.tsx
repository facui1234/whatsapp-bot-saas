import React from "react";
import { Composition } from "remotion";
import { Robert } from "./Robert";
import { FPS, FRAMES } from "./timeline";

export const Root: React.FC = () => (
  <Composition id="RobertLanzamiento" component={Robert} durationInFrames={FRAMES} fps={FPS} width={1080} height={1920} defaultProps={{ conAudio: true }} />
);
