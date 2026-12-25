import localFont from "next/font/local";

/** Título da variante `olhar`: Young Serif (400 é o único peso). Corpo: Instrument Sans, de ../../core.ts. */
const petshopOlhar = localFont({
  src: "./files/young-serif-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-pf-display",
  display: "swap",
  preload: false,
});

export const petshopFontClassName = petshopOlhar.variable;
