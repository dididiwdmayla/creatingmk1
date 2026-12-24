import localFont from "next/font/local";

/**
 * Fachada: Special Gothic Expanded One, a letra larga e cheia de letreiro. O
 * arquivo só tem um peso; a faixa declarada evita o negrito falso do
 * navegador. O texto usa a Instrument Sans do núcleo.
 */
const fachadaDisplay = localFont({
  src: "./files/special-gothic-expanded-one-latin-400-normal.woff2",
  weight: "400 900",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = fachadaDisplay.variable;
