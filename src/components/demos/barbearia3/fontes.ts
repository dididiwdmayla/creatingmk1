/**
 * Fontes de cada variante da `barbearia-brasileira` (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra.
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  couro: () => import("@/app/demo/fonts/local/barbearia3/couro").then((m) => m.barbearia3FontClassName),
  folhinha: () => import("@/app/demo/fonts/local/barbearia3/folhinha").then((m) => m.barbearia3FontClassName),
  pente: () => import("@/app/demo/fonts/local/barbearia3/pente").then((m) => m.barbearia3FontClassName),
  degrade: () => import("@/app/demo/fonts/local/barbearia3/degrade").then((m) => m.barbearia3FontClassName),
};

export async function fontesBarbearia3(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.couro)();
}
