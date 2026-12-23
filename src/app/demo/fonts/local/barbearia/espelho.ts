import localFont from "next/font/local";

/** Espelho: Covered By Your Grace, letra de dedo no vapor. O texto é Figtree. */
const espelhoDisplay = localFont({
  src: "./files/covered-by-your-grace-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

const espelhoCorpo = localFont({
  src: "../pigmento/files/figtree-latin-wght-normal.woff2",
  weight: "300 900",
  variable: "--font-be-corpo",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = `${espelhoDisplay.variable} ${espelhoCorpo.variable}`;
