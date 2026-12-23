import localFont from "next/font/local";

/** Título da variante `folhinha`: Caprasimo (400 é o único peso). Corpo: Hanken Grotesk, de ../../core.ts. */
const barbearia3FolhinhaDisplay = localFont({
  src: "./files/caprasimo-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-bb-display",
  display: "swap",
  preload: false,
});

export const barbearia3FontClassName = barbearia3FolhinhaDisplay.variable;
