import localFont from "next/font/local";

/** Variante `xilogravura`: Londrina Solid (título) e Zilla Slab (corpo). */
const tatuagemXiloDisplay = localFont({
  src: "./files/londrina-solid-latin-900-normal.woff2",
  weight: "900",
  variable: "--font-ts-display",
  display: "swap",
  preload: false,
});

const tatuagemXiloCorpo = localFont({
  src: [
    { path: "./files/zilla-slab-latin-500-normal.woff2", weight: "500" },
    { path: "./files/zilla-slab-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-ts-corpo",
  display: "swap",
  preload: false,
});

export const tatuagemFontClassName = `${tatuagemXiloDisplay.variable} ${tatuagemXiloCorpo.variable}`;
