import { falasDe } from "@/lib/simulacao/falas";
import { naMesa, type EstadoProposta, type Negociacao } from "@/lib/simulacao/modulos/proposta";
import type { PapelApresentacao } from "@/lib/simulacao/tipos";

import type { TelaModulo } from "../comum";
import { emDinheiroRedondo } from "../EscolherValor";
import { FolhaProposta } from "./Folha";
import { PainelProposta } from "./Painel";

/** O que o OUTRO fez de novo na mesa. Quem fez não precisa ser avisado. */
function novidade(antes: EstadoProposta, depois: EstadoProposta, de: PapelApresentacao): Negociacao | undefined {
  return depois.negociacoes.find((n) => {
    const velha = antes.negociacoes.find((v) => v.id === n.id);
    if (velha === n) return false;
    const fechou = velha && velha.status !== n.status;
    // Quem fecha é sempre quem não deu o último lance.
    return fechou ? naMesa(n).de !== de : naMesa(n).de === de;
  });
}

/** A proposta: o valor de um lado, a resposta do outro, nos dois celulares. */
export const telaProposta: TelaModulo<"proposta"> = {
  Folha: FolhaProposta,
  Painel: PainelProposta,
  chegou(antes, { config, estado }) {
    const n = novidade(antes.estado, estado, "cliente");
    if (!n) return undefined;
    const f = falasDe(config.idioma).prop;
    const titulo = n.status === "aceita" ? f.aceita : n.status === "recusada" ? f.recusada : f.chegou;
    return { id: n.id, titulo, texto: emDinheiroRedondo(naMesa(n).valorCent, config) };
  },
  respondeu(antes, { config, estado }) {
    const n = novidade(antes.estado, estado, "painel");
    if (!n) return undefined;
    const f = falasDe(config.idioma).prop;
    const titulo = n.status === "aceita" ? f.aceita : n.status === "recusada" ? f.recusada : f.contra;
    return { id: n.id, titulo, texto: emDinheiroRedondo(naMesa(n).valorCent, config) };
  },
};
