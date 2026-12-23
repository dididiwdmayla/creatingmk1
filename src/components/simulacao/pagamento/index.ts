import type { TelaModulo } from "../comum";

export const telaPagamento: TelaModulo<"pagamento"> = {
  Painel: () => null,
  chegou: () => undefined,
  respondeu: () => undefined,
};
