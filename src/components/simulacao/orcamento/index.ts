import { falasDe } from "@/lib/simulacao/falas";

import type { TelaModulo } from "../comum";
import { emDinheiro } from "../pagamento/pecas";
import { FolhaOrcamento } from "./Folha";
import { PainelOrcamento } from "./Painel";
import { nomeDoPorte } from "./pecas";

/** O orçamento: o pedido com foto no cliente, valor e horário no painel. */
export const telaOrcamento: TelaModulo<"orcamento"> = {
  Folha: FolhaOrcamento,
  Painel: PainelOrcamento,
  chegou(antes, { config, estado }) {
    const f = falasDe(config.idioma).orc;
    const mexeu = estado.orcamentos.find((o) => {
      const velho = antes.estado.orcamentos.find((v) => v.id === o.id);
      return !velho || (velho.status !== o.status && o.status !== "respondido");
    });
    if (!mexeu) return undefined;
    const titulo = { pedido: f.chegou, respondido: f.resposta, aceito: f.aceito, recusado: f.recusado }[mexeu.status];
    return { id: mexeu.id, titulo, texto: nomeDoPorte(mexeu.porte, config, f) };
  },
  respondeu(antes, { config, estado }) {
    const f = falasDe(config.idioma).orc;
    const mudou = estado.orcamentos.find((o) => {
      const velho = antes.estado.orcamentos.find((v) => v.id === o.id);
      return velho && velho !== o && o.status !== "aceito";
    });
    if (!mudou) return undefined;
    if (mudou.status === "recusado") return { id: mudou.id, titulo: f.recusado, texto: f.recusadoTexto };
    return { id: mudou.id, titulo: f.resposta, texto: emDinheiro(mudou.valorCent ?? 0, config) };
  },
};
