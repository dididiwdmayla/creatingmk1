import { falasDe } from "@/lib/simulacao/falas";
import { preencher } from "@/lib/simulacao/texto";

import type { TelaModulo } from "../comum";
import { emDinheiro } from "../pagamento/pecas";
import { FolhaPedido } from "./Folha";
import { PainelPedido } from "./Painel";
import { nomeDoStatus } from "./pecas";

/** O pedido: cardápio e acompanhamento no cliente, cozinha no painel. */
export const telaPedido: TelaModulo<"pedido"> = {
  Folha: FolhaPedido,
  Painel: PainelPedido,
  chegou(antes, { config, estado }) {
    const novo = estado.pedidos.at(-1);
    if (!novo || estado.pedidos.length === antes.estado.pedidos.length) return undefined;
    const itens = novo.linhas.map((l) => `${l.qtd}× ${l.nome}`).join(", ");
    return { id: novo.id, titulo: falasDe(config.idioma).ped.chegou, texto: `${itens} · ${emDinheiro(novo.totalCent, config)}` };
  },
  respondeu(antes, { config, estado }) {
    const f = falasDe(config.idioma).ped;
    const mudou = estado.pedidos.find((p) => {
      const velho = antes.estado.pedidos.find((v) => v.id === p.id);
      return velho && velho.status !== p.status;
    });
    return mudou && { id: mudou.id, titulo: nomeDoStatus(mudou, f), texto: preencher(f.numero, { n: mudou.numero }) };
  },
};
