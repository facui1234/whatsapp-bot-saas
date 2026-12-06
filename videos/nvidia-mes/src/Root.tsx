import React from "react";
import { Composition } from "remotion";
import { Video } from "./Video";
import { calcular, type VideoProps } from "./data";
import { FPS, H, W } from "./theme";

const defaultProps: VideoProps = { escenas: [], paginas: [], fuenteCaptions: "-" };

export const Root: React.FC = () => (
  <Composition
    id="NvidiaMes"
    component={Video}
    width={W}
    height={H}
    fps={FPS}
    durationInFrames={FPS * 81}
    defaultProps={defaultProps}
    calculateMetadata={calcular}
  />
);
