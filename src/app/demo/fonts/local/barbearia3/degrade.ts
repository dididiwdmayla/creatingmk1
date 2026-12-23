import localFont from "next/font/local";

/** Variante `degrade`: Gabarito em título e texto. O peso cai ao longo da página, então vem a variável. */
const barbearia3DegradeDisplay = localFont({
  src: "./files/gabarito-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-bb-display",
  display: "swap",
  preload: false,
});

export const barbearia3FontClassName = barbearia3DegradeDisplay.variable;
