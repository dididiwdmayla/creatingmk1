import localFont from "next/font/local";

/**
 * Título da variante `azulejo`: Rubik Mono One. A escolha é estrutural: a
 * fonte é monoespaçada (0,85em por letra), e é isso que assenta uma letra em
 * cada peça sem cortar o nome em caracteres. Corpo: Karla, já no repo.
 */
const esteticaAzulejoDisplay = localFont({
  src: "./files/rubik-mono-one-latin-400-normal.woff2",
  weight: "400",
  variable: "--font-es-display",
  display: "swap",
  preload: false,
});

const esteticaAzulejoCorpo = localFont({
  src: "../pigmento/files/karla-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-es-corpo",
  display: "swap",
  preload: false,
});

export const esteticaFontClassName = `${esteticaAzulejoDisplay.variable} ${esteticaAzulejoCorpo.variable}`;
