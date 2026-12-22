/**
 * Fontes DEFAULT de cada variante da "Automotiva Reflexo" — ver
 * `SkinDefinition.fontesVariante` em `lib/demos/types.ts` e o README de
 * `src/app/demo/fonts/local/automotiva/`.
 */
const CARREGADORES: Record<string, () => Promise<string>> = {
  farol: () => import("@/app/demo/fonts/local/automotiva/farol").then((m) => m.automotivaFontClassName),
  prancha: () => import("@/app/demo/fonts/local/automotiva/prancha").then((m) => m.automotivaFontClassName),
  faixa: () => import("@/app/demo/fonts/local/automotiva/faixa").then((m) => m.automotivaFontClassName),
  gota: () => import("@/app/demo/fonts/local/automotiva/gota").then((m) => m.automotivaFontClassName),
};

export async function fontesAutomotivaReflexo(themeId: string | undefined): Promise<string> {
  return ((themeId && CARREGADORES[themeId]) || CARREGADORES.farol)();
}
