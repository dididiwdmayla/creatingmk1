import localFont from "next/font/local";

/**
 * A Caveat para as personalidades que não a trazem: só carrega quando um
 * formato ou acabamento da composição pede a voz manuscrita (ver
 * components/demos/tatuagem2/formatos.ts). A Terra já tem a dela.
 */
const pigmentoManuscrita = localFont({
  src: "./files/caveat-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-pv-manuscrita",
  display: "swap",
  preload: false,
});

export const pigmentoManuscritaClassName = pigmentoManuscrita.variable;
