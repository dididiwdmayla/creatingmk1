import localFont from "next/font/local";

/** Título da variante `leque`: Shrikhand (400 é o único peso). Corpo: Figtree, já no repo. */
const esteticaLequeDisplay = localFont({
  src: "./files/shrikhand-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-es-display",
  display: "swap",
  preload: false,
});

const esteticaLequeCorpo = localFont({
  src: "../pigmento/files/figtree-latin-wght-normal.woff2",
  weight: "300 900",
  variable: "--font-es-corpo",
  display: "swap",
  preload: false,
});

export const esteticaFontClassName = `${esteticaLequeDisplay.variable} ${esteticaLequeCorpo.variable}`;
