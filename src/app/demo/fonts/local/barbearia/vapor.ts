import localFont from "next/font/local";

/** Título da variante `vapor`: Mansalva (400 é o único peso). Corpo: Karla, já no repo. */
const barbeariaVaporDisplay = localFont({
  src: "./files/mansalva-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

const barbeariaVaporCorpo = localFont({
  src: "../pigmento/files/karla-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-be-corpo",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = `${barbeariaVaporDisplay.variable} ${barbeariaVaporCorpo.variable}`;
