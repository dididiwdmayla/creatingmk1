/**
 * Fontes de cada variante da `imobiliaria-curada` (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra. Quem chama já resolveu o id antigo
 * (`idThemeAtual`).
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  busca: () => import("@/app/demo/fonts/local/imobiliaria/busca").then((m) => m.imobiliariaFontClassName),
  preco: () => import("@/app/demo/fonts/local/imobiliaria/preco").then((m) => m.imobiliariaFontClassName),
  lados: () => import("@/app/demo/fonts/local/imobiliaria/lados").then((m) => m.imobiliariaFontClassName),
  catalogo: () => import("@/app/demo/fonts/local/imobiliaria/catalogo").then((m) => m.imobiliariaFontClassName),
};

export async function fontesImobiliaria(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.busca)();
}
