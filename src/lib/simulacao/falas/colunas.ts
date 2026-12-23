/**
 * Textos dos módulos de ramo em tabela: uma linha por frase, uma coluna por
 * língua. Falta uma tradução e não compila.
 */
export const RAIZES = ["pt", "en", "es", "fr", "de", "it", "nl"] as const;
export type RaizFalas = (typeof RAIZES)[number];

type Linha = readonly [pt: string, en: string, es: string, fr: string, de: string, it: string, nl: string];

export function colunas<Chave extends string>(
  tabela: Record<Chave, Linha>,
): Record<RaizFalas, Record<Chave, string>> {
  const linhas = Object.entries(tabela) as [Chave, Linha][];
  const da = (i: number) => Object.fromEntries(linhas.map(([chave, linha]) => [chave, linha[i]]));
  return Object.fromEntries(RAIZES.map((raiz, i) => [raiz, da(i)])) as Record<RaizFalas, Record<Chave, string>>;
}
