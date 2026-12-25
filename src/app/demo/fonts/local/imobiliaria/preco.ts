import localFont from "next/font/local";

/** Título e valores da variante `preco`: Sofia Sans Extra Condensed. Corpo: Archivo, de ../../core.ts. */
const imobiliariaPreco = localFont({
  src: "./files/sofia-sans-extra-condensed-latin-wght-normal.woff2",
  weight: "1 1000",
  variable: "--font-im-display",
  display: "swap",
  preload: false,
});

export const imobiliariaFontClassName = imobiliariaPreco.variable;
