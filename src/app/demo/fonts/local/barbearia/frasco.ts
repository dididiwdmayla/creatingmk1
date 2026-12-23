import localFont from "next/font/local";

/** Título da variante `frasco`: Elsie Swash Caps 900. Corpo: Instrument Sans, de ../../core.ts. */
const barbeariaFrascoDisplay = localFont({
  src: "./files/elsie-swash-caps-latin-900-normal.woff2",
  weight: "900",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = barbeariaFrascoDisplay.variable;
