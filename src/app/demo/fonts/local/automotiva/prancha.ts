import localFont from "next/font/local";

/** Prancha: Barlow, desenhada a partir de placa de carro e sinalização de estrada. */
const pranchaBarlowCondensed = localFont({
  src: [
    { path: "./files/barlow-condensed-latin-500-normal.woff2", weight: "500", style: "normal" },
    { path: "./files/barlow-condensed-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-ea-display",
  display: "swap",
  preload: false,
});

const pranchaBarlow = localFont({
  src: [
    { path: "./files/barlow-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./files/barlow-latin-600-normal.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-ea-corpo",
  display: "swap",
  preload: false,
});

export const automotivaFontClassName = `${pranchaBarlowCondensed.variable} ${pranchaBarlow.variable}`;
