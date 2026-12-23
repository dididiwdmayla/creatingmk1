import localFont from "next/font/local";

/** Variante `decalque`: Berkshire Swash (título, 400 é o único peso). O corpo é a Instrument Sans de `core.ts`. */
const tatuagemDecalqueDisplay = localFont({
  src: "./files/berkshire-swash-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-ts-display",
  display: "swap",
  preload: false,
});

export const tatuagemFontClassName = tatuagemDecalqueDisplay.variable;
