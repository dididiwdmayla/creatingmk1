import localFont from "next/font/local";

/** Título da variante `busca`: Schibsted Grotesk. Corpo: Hanken Grotesk, de ../../core.ts. */
const imobiliariaBusca = localFont({
  src: "./files/schibsted-grotesk-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-im-display",
  display: "swap",
  preload: false,
});

export const imobiliariaFontClassName = imobiliariaBusca.variable;
