import localFont from "next/font/local";

/** Tabela: Schibsted Grotesk variável, do texto ao número do preço. Uma família só na página. */
const tabelaDisplay = localFont({
  src: "./files/schibsted-grotesk-latin-wght-normal.woff2",
  weight: "400 900",
  variable: "--font-be-display",
  display: "swap",
  preload: false,
});

export const barbeariaFontClassName = tabelaDisplay.variable;
