/**
 * Fontes de cada variante da `tatuagem-editorial` (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra.
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  vitral: () => import("@/app/demo/fonts/local/tatuagem/vitral").then((m) => m.tatuagemFontClassName),
  decalque: () => import("@/app/demo/fonts/local/tatuagem/decalque").then((m) => m.tatuagemFontClassName),
  botica: () => import("@/app/demo/fonts/local/tatuagem/botica").then((m) => m.tatuagemFontClassName),
  xilogravura: () => import("@/app/demo/fonts/local/tatuagem/xilogravura").then((m) => m.tatuagemFontClassName),
};

export async function fontesTatuagem(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.vitral)();
}
