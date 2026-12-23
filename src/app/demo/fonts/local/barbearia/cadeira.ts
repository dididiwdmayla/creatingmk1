import localFont from "next/font/local";

/** Cadeira: Alfa Slab One, a letra gorda fundida no apoio de pé. O texto usa a Hanken Grotesk do núcleo. */
const cadeiraDisplay = localFont({
  src: "./files/alfa-slab-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = cadeiraDisplay.variable;
