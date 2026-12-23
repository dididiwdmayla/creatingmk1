/**
 * Fontes de cada variante da `barbearia-editorial` (ver
 * `SkinDefinition.fontesVariante`). Um `import()` por variante: a fonte de
 * uma nunca é baixada na página da outra. Os ids antigos entram pelo
 * registro, que resolve o alias antes de chamar esta função.
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  cadeira: () => import("@/app/demo/fonts/local/barbearia/cadeira").then((m) => m.barbeariaFontClassName),
  espelho: () => import("@/app/demo/fonts/local/barbearia/espelho").then((m) => m.barbeariaFontClassName),
  espuma: () => import("@/app/demo/fonts/local/barbearia/espuma").then((m) => m.barbeariaFontClassName),
  rolo: () => import("@/app/demo/fonts/local/barbearia/rolo").then((m) => m.barbeariaFontClassName),
};

export async function fontesBarbearia(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.cadeira)();
}
