import localFont from "next/font/local";

/** Título da variante `couro`: Suez One (400 é o único peso). Corpo: Bitter. */
const barbeariaCouroDisplay = localFont({
  src: "./files/suez-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

const barbeariaCouroCorpo = localFont({
  src: "./files/bitter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-be-corpo",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = `${barbeariaCouroDisplay.variable} ${barbeariaCouroCorpo.variable}`;
