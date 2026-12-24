import { falasDe } from "@/lib/simulacao/falas";

import type { TelaModulo } from "../comum";
import { FolhaPagamento } from "./Folha";
import { PainelPagamento } from "./Painel";
import { quemPagou } from "./caixa";
import { emDinheiro } from "./pecas";

/** Pagamento de demonstração: a folha do cliente e o "Recebido hoje" do dono. */
export const telaPagamento: TelaModulo<"pagamento"> = {
  Folha: FolhaPagamento,
  Painel: PainelPagamento,
  chegou(antes, { config, estado }, { sessao }) {
    const paga = estado.cobrancas.find(
      (c) =>
        c.status === "aprovado" &&
        antes.estado.cobrancas.find((a) => a.id === c.id)?.status !== "aprovado",
    );
    return (
      paga && {
        id: paga.id,
        titulo: falasDe(config.idioma).pag.chegouPagamento,
        texto: `${emDinheiro(paga.valorCent, config)} · ${quemPagou(sessao, paga)}`,
      }
    );
  },
  // Pago, quem avisa o cliente é a conversa ou o próprio horário confirmado.
  respondeu: () => undefined,
};
