import localFont from "next/font/local";

/** Variante `botica`: Sancreek (título, 400 é o único peso) e Old Standard TT (corpo). */
const tatuagemBoticaDisplay = localFont({
  src: "./files/sancreek-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-ts-display",
  display: "swap",
  preload: false,
});

const tatuagemBoticaCorpo = localFont({
  src: [
    { path: "./files/old-standard-tt-latin-400-normal.woff2", weight: "400" },
    { path: "./files/old-standard-tt-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-ts-corpo",
  display: "swap",
  preload: false,
});

export const tatuagemFontClassName = `${tatuagemBoticaDisplay.variable} ${tatuagemBoticaCorpo.variable}`;
