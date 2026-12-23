import type { ModuloId } from "@/lib/simulacao/tipos";

import { telaAgendamento } from "./agendamento";
import type { TelaModulo } from "./comum";

/** Registro das TELAS dos módulos — o par visual de lib/simulacao/modulos. */
export const TELAS: { [Id in ModuloId]: TelaModulo<Id> } = {
  agendamento: telaAgendamento,
};
