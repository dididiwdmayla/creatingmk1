import localFont from "next/font/local";

/** Espuma: Syne no peso mais largo. O texto usa a Instrument Sans do núcleo. */
const espumaDisplay = localFont({
  src: "./files/syne-latin-800-normal.woff2",
  weight: "800",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = espumaDisplay.variable;
