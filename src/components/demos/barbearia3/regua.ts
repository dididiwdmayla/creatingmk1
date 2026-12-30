import letras from "./letras.json";

/** Fontes de nome com a largura de cada letra medida (`scripts/medir-letras.mjs`). */
export type FonteMedida = keyof typeof letras;

/** Largura de verdade de uma linha, em em, sem contar o espaço entre letras. */
export function larguraReal(fonte: FonteMedida, texto: string): number {
  const tabela: Record<string, number> = letras[fonte];
  let soma = 0;
  // Acento não alarga a letra. Sinal que a tabela não traz conta como o mais largo.
  for (const letra of texto.normalize("NFD").replace(/\p{M}/gu, "")) soma += tabela[letra] ?? tabela.W;
  return soma;
}

/** Folga da régua: 2% da linha, para o arredondamento do navegador nunca encostar na borda. */
const FOLGA = 1.02;

/**
 * A mesma linha na conta de uma folha que estima `media` em por letra: a
 * estimativa continua valendo quando sobra, e a medida entra quando ela erraria
 * para menos. `espaco` é o espaço entre letras escrito na folha, em em.
 */
export function letrasQueCabem(fonte: FonteMedida, texto: string, media: number, estimada: number, espaco = 0): number {
  const real = (larguraReal(fonte, texto) + espaco * [...texto].length) * FOLGA;
  return Math.max(estimada, Math.round((real / media) * 100) / 100);
}
