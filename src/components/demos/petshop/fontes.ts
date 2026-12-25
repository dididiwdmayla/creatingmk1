/**
 * Fontes de cada variante da skin de pet shop (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra. Quem chama já resolveu o id antigo
 * (`idThemeAtual`).
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  escolha: () => import("@/app/demo/fonts/local/petshop/escolha").then((m) => m.petshopFontClassName),
  olhar: () => import("@/app/demo/fonts/local/petshop/olhar").then((m) => m.petshopFontClassName),
  visita: () => import("@/app/demo/fonts/local/petshop/visita").then((m) => m.petshopFontClassName),
  tabela: () => import("@/app/demo/fonts/local/petshop/tabela").then((m) => m.petshopFontClassName),
};

export async function fontesPetshop(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.escolha)();
}
