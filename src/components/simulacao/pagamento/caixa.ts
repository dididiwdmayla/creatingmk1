import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { clienteDoHorario } from "@/lib/simulacao/modulos/agendamento";
import { contaDoHorario, type Cobranca } from "@/lib/simulacao/modulos/pagamento";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

/** O que já entrou, do mais novo para o mais antigo. */
export function entradas({ modulos }: EstadoApresentacao): Cobranca[] {
  return (modulos.pagamento?.cobrancas ?? [])
    .filter((c) => c.status === "aprovado")
    .sort((a, b) => (b.mudouEm ?? b.em) - (a.mudouEm ?? a.em));
}

const somar = (lista: readonly Cobranca[]) => lista.reduce((total, c) => total + c.valorCent, 0);

export const recebidoTotal = (estado: EstadoApresentacao) => somar(entradas(estado));

export function recebidoHoje(estado: EstadoApresentacao, agora: number): number {
  const dia = (ms: number) => diaDe(minutoLocal(ms, estado.config.agendamento?.offsetMin ?? 0));
  return somar(entradas(estado).filter((c) => dia(c.mudouEm ?? c.em) === dia(agora)));
}

/** O que ainda vai ser pago no balcão, dos horários já confirmados. */
export function aReceberNoLocal(estado: EstadoApresentacao): number {
  return (estado.modulos.agendamento?.lista ?? [])
    .filter((a) => !a.exemplo && (a.status === "confirmado" || a.status === "remarcado"))
    .reduce((total, a) => total + (contaDoHorario(estado, a)?.faltaCent ?? 0), 0);
}

/** Quem pagou, pelo nome. */
export function quemPagou({ config, modulos }: EstadoApresentacao, cobranca: Pick<Cobranca, "agendamento">): string {
  const agenda = config.agendamento!;
  const horario = modulos.agendamento?.lista.find((a) => a.id === cobranca.agendamento);
  if (horario) return clienteDoHorario(agenda, horario);
  return modulos.pedido?.pedidos.find((p) => p.id === cobranca.agendamento)?.cliente ?? agenda.cliente;
}
