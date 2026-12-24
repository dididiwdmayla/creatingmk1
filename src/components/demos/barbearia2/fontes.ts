/**
 * Fontes de cada variante da `barbearia2-sul` (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra. Quem chama já resolveu o id antigo
 * (`idThemeAtual`).
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  parede: () => import("@/app/demo/fonts/local/barbearia2/parede").then((m) => m.barbearia2FontClassName),
  risca: () => import("@/app/demo/fonts/local/barbearia2/risca").then((m) => m.barbearia2FontClassName),
  lateral: () => import("@/app/demo/fonts/local/barbearia2/lateral").then((m) => m.barbearia2FontClassName),
  pedido: () => import("@/app/demo/fonts/local/barbearia2/pedido").then((m) => m.barbearia2FontClassName),
};

export async function fontesBarbearia2(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.parede)();
}
