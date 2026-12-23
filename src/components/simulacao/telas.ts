import type { ModuloId } from "@/lib/simulacao/tipos";

import { telaAgendamento } from "./agendamento";
import type { TelaModulo } from "./comum";
import { telaConversa } from "./conversa";
import { telaPagamento } from "./pagamento";
import { telaPedido } from "./pedido";
import { telaTempo } from "./tempo";

/** Registro das TELAS dos módulos — o par visual de lib/simulacao/modulos. */
export const TELAS: { [Id in ModuloId]: TelaModulo<Id> } = {
  conversa: telaConversa,
  agendamento: telaAgendamento,
  pedido: telaPedido,
  pagamento: telaPagamento,
  tempo: telaTempo,
};
