import localFont from "next/font/local";

/** Gota: Newsreader leve em corpo grande (o eixo óptico afina as hastes) e Figtree no texto. */
const gotaNewsreader = localFont({
  src: "./files/newsreader-latin-opsz-normal.woff2",
  weight: "200 800",
  variable: "--font-ea-display",
  display: "swap",
  preload: false,
});

const gotaFigtree = localFont({
  src: "../pigmento/files/figtree-latin-wght-normal.woff2",
  weight: "300 900",
  variable: "--font-ea-corpo",
  display: "swap",
  preload: false,
});

export const automotivaFontClassName = `${gotaNewsreader.variable} ${gotaFigtree.variable}`;
