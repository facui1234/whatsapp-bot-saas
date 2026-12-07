import React, { useEffect, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";

const FUENTES = [
  { family: "Sora", file: "sora-latin-600-normal.woff2", weight: "600" },
  { family: "Inter", file: "inter-latin-400-normal.woff2", weight: "400" },
  { family: "Inter", file: "inter-latin-500-normal.woff2", weight: "500" },
  { family: "Inter", file: "inter-latin-600-normal.woff2", weight: "600" },
  { family: "Geist Mono", file: "geist-mono-latin-500-normal.woff2", weight: "500" },
];

/** No dibuja nada hasta que las 5 fuentes estén cargadas (delayRender). */
export const EsperaFuentes: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender("fuentes Sora / Inter / Geist Mono"));
  const [listo, setListo] = useState(false);
  useEffect(() => {
    Promise.all(FUENTES.map((f) => loadFont({ family: f.family, url: staticFile(`fonts/${f.file}`), weight: f.weight, format: "woff2" })))
      .then(() => document.fonts.ready)
      .then(() => {
        setListo(true);
        continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        continueRender(handle);
      });
  }, [handle]);
  return listo ? <>{children}</> : null;
};
