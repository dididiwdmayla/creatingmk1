import localFont from "next/font/local";

/** Título da variante `parede`: Anton (400 é o único peso). Corpo: Archivo, de ../../core.ts. */
const barbearia2Parede = localFont({
  src: "./files/anton-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-bs-display",
  display: "swap",
  preload: false,
});

export const barbearia2FontClassName = barbearia2Parede.variable;
