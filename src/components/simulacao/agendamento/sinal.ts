import { formatarValorMoeda } from "@/lib/demos/precos";
import { falasDe } from "@/lib/simulacao/falas";
import type { Agendamento } from "@/lib/simulacao/modulos/agendamento";
import { cobrancaAprovada, valorDoSinal } from "@/lib/simulacao/modulos/pagamento";
import { preencher } from "@/lib/simulacao/texto";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

export interface SinalDoHorario {
  pago: boolean;
  /** "Aguardando sinal" / "Garantido". */
  rotulo: string;
  /** "Pagar sinal de R$ 15,00". */
  acao: string;
}

/** O sinal deste horário; `undefined` quando não há o que pagar por ele. */
export function sinalDe(estado: EstadoApresentacao, agendamento: Agendamento): SinalDoHorario | undefined {
  const cent = valorDoSinal(estado, agendamento);
  const { pagamento } = estado.config;
  if (cent === undefined || !pagamento) return undefined;
  const f = falasDe(pagamento.idioma).pag;
  const pago = cobrancaAprovada(estado, agendamento.id) !== undefined;
  return {
    pago,
    rotulo: pago ? f.garantido : f.aguardandoSinal,
    acao: preencher(f.pagarSinal, { valor: formatarValorMoeda(cent / 100, pagamento.idioma, pagamento.moeda) }),
  };
}
