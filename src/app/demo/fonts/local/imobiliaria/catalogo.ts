import localFont from "next/font/local";

/** Título da variante `catalogo`: Young Serif (400 é o único peso). Corpo: Instrument Sans, de ../../core.ts. */
const imobiliariaCatalogo = localFont({
  src: "./files/young-serif-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-im-display",
  display: "swap",
  preload: false,
});

export const imobiliariaFontClassName = imobiliariaCatalogo.variable;
