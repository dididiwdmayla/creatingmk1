import localFont from "next/font/local";

/** Título da variante `lateral`: Gloock (400 é o único peso). Corpo: Instrument Sans, de ../../core.ts. */
const barbearia2Lateral = localFont({
  src: "./files/gloock-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-bs-display",
  display: "swap",
  preload: false,
});

export const barbearia2FontClassName = barbearia2Lateral.variable;
