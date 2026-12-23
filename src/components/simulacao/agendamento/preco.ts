import type { Agendamento } from "@/lib/simulacao/modulos/agendamento";
import { naMesa } from "@/lib/simulacao/modulos/proposta";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

import { emDinheiro } from "../pagamento/pecas";

/** O valor deste horário para ler: o combinado (orçamento, proposta), ou o da tabela. */
export function precoDoHorario({ config, modulos }: EstadoApresentacao, a: Agendamento): string | undefined {
  if (a.valorCent && config.orcamento) return emDinheiro(a.valorCent, config.orcamento);
  const aceita = modulos.proposta?.negociacoes.findLast((n) => n.item === a.item && n.status === "aceita");
  if (aceita && config.proposta && !a.exemplo) return emDinheiro(naMesa(aceita).valorCent, config.proposta);
  return config.agendamento?.itens[a.item].preco;
}
