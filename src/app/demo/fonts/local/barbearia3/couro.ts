import localFont from "next/font/local";

/** Título da variante `couro`: Suez One (400 é o único peso). Corpo: Bitter. */
const barbearia3CouroDisplay = localFont({
  src: "./files/suez-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-bb-display",
  display: "swap",
  preload: false,
});

const barbearia3CouroCorpo = localFont({
  src: "./files/bitter-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-bb-corpo",
  display: "swap",
  preload: false,
});

export const barbearia3FontClassName = `${barbearia3CouroDisplay.variable} ${barbearia3CouroCorpo.variable}`;
