import localFont from "next/font/local";

/** Faixa: Anybody no corte mais largo (letreiro de competição) e Instrument Sans no texto. */
const faixaAnybody = localFont({
  src: "./files/anybody-latin-wdth-normal.woff2",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "50% 150%" }],
  variable: "--font-ea-display",
  display: "swap",
  preload: false,
});

const faixaInstrument = localFont({
  src: "./files/instrument-sans-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--font-ea-corpo",
  display: "swap",
  preload: false,
});

export const automotivaFontClassName = `${faixaAnybody.variable} ${faixaInstrument.variable}`;
