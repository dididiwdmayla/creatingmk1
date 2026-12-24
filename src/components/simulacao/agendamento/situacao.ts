import { falasDe } from "@/lib/simulacao/falas";
import type { Agendamento } from "@/lib/simulacao/modulos/agendamento";
import { contaDoHorario, tiposDeCobranca } from "@/lib/simulacao/modulos/pagamento";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

import type { Ambientacao } from "../comum";

/** "Aguardando confirmação", ou o que de fato se espera para confirmar. */
export function textoDoStatus(
  estado: EstadoApresentacao,
  a: Agendamento,
  { textos, idioma }: Pick<Ambientacao, "textos" | "idioma">,
): string {
  return esperaPagar(estado, a) ? falasDe(idioma).ges.esperaPagamento : textos[a.status];
}

/** O que falta é o cliente pagar, e não o dono decidir. */
export function esperaPagar({ config }: Pick<EstadoApresentacao, "config">, a: Pick<Agendamento, "status">): boolean {
  return a.status === "aguardando" && config.agendamento?.confirmacao === "pago";
}

export type TomDoSelo = "certo" | "espera" | "neutro" | "fim";

/** Como está o dinheiro deste horário, em duas palavras. */
export function seloDoPagamento(
  estado: EstadoApresentacao,
  a: Agendamento,
  idioma: string,
): { texto: string; tom: TomDoSelo } | undefined {
  // "Confirma quando pagar" já disse tudo; "paga no local" ao lado desdiria.
  if (!estado.config.pagamento || a.exemplo || esperaPagar(estado, a)) return undefined;
  const conta = contaDoHorario(estado, a);
  if (!conta) return undefined;
  const { ges, pag } = falasDe(idioma);
  if (conta.faltaCent === 0) return { texto: ges.tudoPago, tom: "certo" };
  if (conta.pagoCent > 0) return { texto: ges.sinalPago, tom: "certo" };
  // Enquanto o horário espera e há como pagar pelo site, é isso que se espera.
  if (a.status === "aguardando" && !estado.config.pagamento.desligado) {
    const [tipo] = tiposDeCobranca(estado.config.pagamento);
    return { texto: tipo === "total" ? pag.aguardando : pag.aguardandoSinal, tom: "neutro" };
  }
  return { texto: ges.pagarNoLocal, tom: "neutro" };
}

export const TOM_DO_STATUS: Record<Agendamento["status"], TomDoSelo> = {
  aguardando: "espera",
  confirmado: "certo",
  remarcado: "certo",
  recusado: "fim",
  cancelado: "fim",
};
