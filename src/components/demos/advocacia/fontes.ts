/**
 * Fonte extra da `advocacia-acervo` (ver `SkinDefinition.fontesVariante`): as
 * das personalidades já vêm no pacote estático, então só o itálico verdadeiro,
 * pedido pelo acabamento, passa por aqui.
 */
export async function fontesAdvocacia(
  _themeId: string | undefined,
  extras: readonly string[] = [],
): Promise<string> {
  if (!extras.includes("italico")) return "";
  return import("@/app/demo/fonts/italico-advocacia").then((m) => m.italicoAdvocaciaClassName);
}
