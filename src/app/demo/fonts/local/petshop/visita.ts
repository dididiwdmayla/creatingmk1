import localFont from "next/font/local";

/** Título da variante `visita`: Hepta Slab (usada em 800). Corpo: Source Sans, de ../../core.ts. */
const petshopVisita = localFont({
  src: "./files/hepta-slab-latin-wght-normal.woff2",
  weight: "1 900",
  variable: "--font-pf-display",
  display: "swap",
  preload: false,
});

export const petshopFontClassName = petshopVisita.variable;
