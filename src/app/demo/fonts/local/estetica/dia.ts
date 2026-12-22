import localFont from "next/font/local";

/**
 * Título da variante `dia`: Bricolage Grotesque com os eixos de largura e
 * óptico (o desenho usa `wdth` 88 e 90, como o material bruto). O arquivo é
 * o que a `tatuagem-pigmento-vivo` já trazia; não é duplicado. O corpo é a
 * Instrument Sans de `core.ts`.
 *
 * Nome do binding ÚNICO por variante: ver o comentário em
 * ../pigmento/aquarela.ts (o nome vira a família; repetido, o navegador
 * baixa a fonte das quatro).
 */
const esteticaDiaDisplay = localFont({
  src: "../pigmento/files/bricolage-grotesque-latin-standard-normal.woff2",
  weight: "200 800",
  variable: "--font-es-display",
  display: "swap",
  preload: false,
  declarations: [{ prop: "font-stretch", value: "75% 100%" }],
});

export const esteticaFontClassName = esteticaDiaDisplay.variable;
