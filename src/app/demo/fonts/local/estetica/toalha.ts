import localFont from "next/font/local";

/** Título da variante `toalha`: Federo. O corpo é a Hanken Grotesk de `core.ts`. */
const esteticaToalhaDisplay = localFont({
  src: "./files/federo-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-es-display",
  display: "swap",
  preload: false,
});

export const esteticaFontClassName = esteticaToalhaDisplay.variable;
