/**
 * Fontes de cada variante da `estetica-estudio-nove` (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra.
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  dia: () => import("@/app/demo/fonts/local/estetica/dia").then((m) => m.esteticaFontClassName),
  leque: () => import("@/app/demo/fonts/local/estetica/leque").then((m) => m.esteticaFontClassName),
  azulejo: () => import("@/app/demo/fonts/local/estetica/azulejo").then((m) => m.esteticaFontClassName),
  toalha: () => import("@/app/demo/fonts/local/estetica/toalha").then((m) => m.esteticaFontClassName),
};

export async function fontesEstetica(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.dia)();
}
