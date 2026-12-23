import type { EstadoApresentacao } from "./tipos";

/**
 * A HORA DA SESSÃO. "Avançar no tempo" não mexe no relógio de ninguém: soma
 * um avanço ao de verdade, igual nos dois celulares. Toda conta de agenda e
 * todo horário mostrado passam por aqui; só a validade de 12 horas usa a hora
 * real.
 */
export function agoraDaSessao(
  estado: Pick<EstadoApresentacao, "modulos">,
  agora: number,
): number {
  return agora + (estado.modulos.tempo?.avancoMs ?? 0);
}
