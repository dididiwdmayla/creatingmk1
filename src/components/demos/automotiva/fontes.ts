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

/** O itálico verdadeiro só a Gota pede (serifa); as outras inclinam a própria letra. */
export async function fontesAutomotivaReflexo(
  themeId: string | undefined,
  extras: readonly string[] = [],
): Promise<string> {
  const daVariante = await ((themeId && CARREGADORES[themeId]) || CARREGADORES.farol)();
  if (themeId !== "gota" || !extras.includes("italico")) return daVariante;
  const { italicoGotaClassName } = await import("@/app/demo/fonts/italico-gota");
  return `${daVariante} ${italicoGotaClassName}`;
}
