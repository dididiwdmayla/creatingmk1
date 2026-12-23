import type { TelaModulo } from "../comum";
import { TelaSite } from "./Tela";

/** Do lado do cliente quem mostra é o próprio site: não há folha nem recado. */
export const telaSite: TelaModulo<"site"> = {
  Painel: TelaSite,
  chegou: () => undefined,
  respondeu: () => undefined,
};
