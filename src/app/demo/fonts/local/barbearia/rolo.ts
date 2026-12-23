import localFont from "next/font/local";

/** Rolo: Stardos Stencil, tinta de estêncil na lona. O texto é Barlow. */
const roloDisplay = localFont({
  src: "./files/stardos-stencil-latin-700-normal.woff2",
  weight: "700",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

const roloCorpo = localFont({
  src: [
    { path: "../automotiva/files/barlow-latin-400-normal.woff2", weight: "400" },
    { path: "../automotiva/files/barlow-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-be-corpo",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = `${roloDisplay.variable} ${roloCorpo.variable}`;
