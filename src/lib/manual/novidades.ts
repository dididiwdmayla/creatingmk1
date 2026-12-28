import { MUDANCAS, type Mudanca } from "./textos/mudancas";

/**
 * O que é novo para quem está lendo: tudo que entrou acima da última entrada
 * que a pessoa já viu (`Usuario.manualVistoAte`). Compara a POSIÇÃO na lista, e
 * não a data: duas entregas no mesmo dia não se confundem.
 */
export function novidadesDesde(
  vistoAte: string | undefined,
  mudancas: readonly Mudanca[] = MUDANCAS,
): Set<string> {
  const lida = mudancas.findIndex(({ id }) => id === vistoAte);
  // Nunca abriu (ou a entrada saiu da lista): tudo é novo.
  return new Set(mudancas.slice(0, lida === -1 ? undefined : lida).map(({ id }) => id));
}
