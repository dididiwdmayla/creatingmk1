import localFont from "next/font/local";

/** Título da variante `risca`: Kanit 900 itálica. Corpo: Hanken Grotesk, de ../../core.ts. */
const barbearia2Risca = localFont({
  src: "./files/kanit-latin-900-italic.woff2",
  weight: "900",
  style: "italic",
  variable: "--font-bs-display",
  display: "swap",
  preload: false,
});

export const barbearia2FontClassName = barbearia2Risca.variable;
