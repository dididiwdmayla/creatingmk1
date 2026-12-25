import localFont from "next/font/local";

/** Título da variante `escolha`: Gabarito (usada em 800 e 900). Corpo: Hanken Grotesk, de ../../core.ts. */
const petshopEscolha = localFont({
  src: "./files/gabarito-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-pf-display",
  display: "swap",
  preload: false,
});

export const petshopFontClassName = petshopEscolha.variable;
