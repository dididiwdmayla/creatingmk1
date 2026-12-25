import localFont from "next/font/local";

/** Título da variante `lados`: Besley. Corpo: Source Sans 3, de ../../core.ts. */
const imobiliariaLados = localFont({
  src: "./files/besley-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-im-display",
  display: "swap",
  preload: false,
});

export const imobiliariaFontClassName = imobiliariaLados.variable;
