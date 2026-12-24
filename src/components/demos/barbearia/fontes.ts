/**
 * Fontes de cada variante da `barbearia-editorial` (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra. Quem chama já
 * resolveu o id antigo (`idThemeAtual`).
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  cadeira: () => import("@/app/demo/fonts/local/barbearia/cadeira").then((m) => m.barbeariaFontClassName),
  fachada: () => import("@/app/demo/fonts/local/barbearia/fachada").then((m) => m.barbeariaFontClassName),
  tabela: () => import("@/app/demo/fonts/local/barbearia/tabela").then((m) => m.barbeariaFontClassName),
  rolo: () => import("@/app/demo/fonts/local/barbearia/rolo").then((m) => m.barbeariaFontClassName),
};

export async function fontesBarbearia(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.cadeira)();
}
