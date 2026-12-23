/**
 * Fontes de cada variante da `barbearia-editorial` (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra.
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  couro: () => import("@/app/demo/fonts/local/barbearia/couro").then((m) => m.barbeariaFontClassName),
  vapor: () => import("@/app/demo/fonts/local/barbearia/vapor").then((m) => m.barbeariaFontClassName),
  pente: () => import("@/app/demo/fonts/local/barbearia/pente").then((m) => m.barbeariaFontClassName),
  frasco: () => import("@/app/demo/fonts/local/barbearia/frasco").then((m) => m.barbeariaFontClassName),
};

export async function fontesBarbearia(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.couro)();
}
