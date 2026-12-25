import localFont from "next/font/local";

/** Título da variante `tabela`: Sofia Sans Extra Condensed (usada em 900). Corpo: Archivo, de ../../core.ts. */
const petshopTabela = localFont({
  src: "./files/sofia-sans-extra-condensed-latin-wght-normal.woff2",
  weight: "1 1000",
  variable: "--font-pf-display",
  display: "swap",
  preload: false,
});

export const petshopFontClassName = petshopTabela.variable;
