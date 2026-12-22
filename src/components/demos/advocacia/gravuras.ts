/**
 * O acervo de gravuras (`public/demos/advocacia/acervo/<nome>-<tom>.webp`),
 * em 2x do maior tamanho de exibição.
 *
 * Cada gravura existe em DOIS tons com transparência real, em vez do
 * `mix-blend-mode: multiply` do original (que some em fundo escuro):
 * `escura` guarda só o traço (alfa = escuridão), `clara` guarda só a luz
 * (alfa = luminância). Não são negativo uma da outra — inverter a gravura
 * daria um rosto em negativo.
 */
export const GRAVURAS = {
  themis: { largura: 669, altura: 1100 },
  colunas: { largura: 374, altura: 420 },
  codigos: { largura: 372, altura: 257 },
  lacre: { largura: 175, altura: 176 },
  louros: { largura: 400, altura: 340 },
  pena: { largura: 318, altura: 460 },
} as const;

export type Gravura = keyof typeof GRAVURAS;
