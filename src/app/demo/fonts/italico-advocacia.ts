import { Bodoni_Moda, Source_Sans_3 } from "next/font/google";

/**
 * O itálico verdadeiro das famílias da `advocacia-acervo`, que o pacote
 * estático (./core.ts) não traz. Só o acabamento "rótulo em itálico" pede
 * (ver components/demos/advocacia/formatos.ts), então só ele carrega. A
 * Cormorant da Gabinete já vem com o itálico dela.
 */
const bodoniItalico = Bodoni_Moda({
  variable: "--font-ad-bodoni-italico",
  subsets: ["latin"],
  preload: false,
  weight: "400",
  style: "italic",
});

const sourceSansItalico = Source_Sans_3({
  variable: "--font-ad-source-italico",
  subsets: ["latin"],
  preload: false,
  style: "italic",
});

export const italicoAdvocaciaClassName = `${bodoniItalico.variable} ${sourceSansItalico.variable}`;
