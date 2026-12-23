import { falasDe } from "@/lib/simulacao/falas";

import type { TelaModulo } from "../comum";
import { FolhaTriagem } from "./Folha";
import { PainelTriagem } from "./Painel";

/** A triagem: três toques no cliente, uma ficha por assunto no painel. */
export const telaTriagem: TelaModulo<"triagem"> = {
  Folha: FolhaTriagem,
  Painel: PainelTriagem,
  chegou(antes, { config, estado }) {
    const nova = estado.fichas.at(-1);
    if (!nova || estado.fichas.length === antes.estado.fichas.length) return undefined;
    const f = falasDe(config.idioma).tri;
    return { id: nova.id, titulo: f.chegou, texto: f[nova.urgencia] };
  },
  respondeu(antes, { config, estado }) {
    const lida = estado.fichas.find((x) => x.lida && antes.estado.fichas.some((v) => v.id === x.id && !v.lida));
    const f = falasDe(config.idioma).tri;
    return lida && { id: lida.id, titulo: f.foiLida, texto: f.enviadoTexto };
  },
};
