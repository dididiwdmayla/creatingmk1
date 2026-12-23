import localFont from "next/font/local";

/**
 * Variante `vitral`: Grenze Gotisch (título) e Alegreya Sans (corpo).
 *
 * Nome do binding ÚNICO por variante: ver ../pigmento/aquarela.ts (o nome
 * vira a família; repetido, o navegador baixa a fonte das quatro).
 */
const tatuagemVitralDisplay = localFont({
  src: "./files/grenze-gotisch-latin-800-normal.woff2",
  weight: "800",
  variable: "--font-ts-display",
  display: "swap",
  preload: false,
});

const tatuagemVitralCorpo = localFont({
  src: [
    { path: "./files/alegreya-sans-latin-400-normal.woff2", weight: "400" },
    { path: "./files/alegreya-sans-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-ts-corpo",
  display: "swap",
  preload: false,
});

export const tatuagemFontClassName = `${tatuagemVitralDisplay.variable} ${tatuagemVitralCorpo.variable}`;
