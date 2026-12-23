import localFont from "next/font/local";

/** Título da variante `pente`: Smooch Sans 900. Corpo: Archivo, de ../../core.ts. */
const barbeariaPenteDisplay = localFont({
  src: "./files/smooch-sans-latin-900-normal.woff2",
  weight: "900",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = barbeariaPenteDisplay.variable;
