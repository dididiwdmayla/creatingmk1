import type { ModuloId } from "@/lib/simulacao/tipos";

import { telaAgendamento } from "./agendamento";
import type { TelaModulo } from "./comum";
import { telaConversa } from "./conversa";
import { telaOrcamento } from "./orcamento";
import { telaPagamento } from "./pagamento";
import { telaPedido } from "./pedido";
import { telaProposta } from "./proposta";
import { telaSite } from "./site";
import { telaTempo } from "./tempo";
import { telaTriagem } from "./triagem";

/** Registro das TELAS dos módulos — o par visual de lib/simulacao/modulos. */
export const TELAS: { [Id in ModuloId]: TelaModulo<Id> } = {
  conversa: telaConversa,
  agendamento: telaAgendamento,
  pedido: telaPedido,
  proposta: telaProposta,
  triagem: telaTriagem,
  orcamento: telaOrcamento,
  pagamento: telaPagamento,
  tempo: telaTempo,
  site: telaSite,
};
