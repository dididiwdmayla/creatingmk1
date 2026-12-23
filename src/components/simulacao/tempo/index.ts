import type { TelaModulo } from "../comum";
import { PainelTempo } from "./Painel";

/** O relógio da sessão. Só existe no painel; o cliente recebe a mensagem. */
export const telaTempo: TelaModulo<"tempo"> = {
  Painel: PainelTempo,
  chegou: () => undefined,
  respondeu: () => undefined,
};
