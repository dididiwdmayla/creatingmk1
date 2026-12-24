import localFont from "next/font/local";

/** Variante `pedido`: Onest em título e texto. */
const barbearia2Pedido = localFont({
  src: "./files/onest-latin-wght-normal.woff2",
  weight: "100 900",
  variable: "--font-bs-display",
  display: "swap",
  preload: false,
});

export const barbearia2FontClassName = barbearia2Pedido.variable;
