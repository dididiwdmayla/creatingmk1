import type { ModoAgenda } from "@/lib/demos/agendaPor";
import type { AppDb } from "@/lib/firestore-like";

import type { EstadoApresentacao } from "../tipos";
import { APRESENTACOES_COLLECTION, asApresentacao, encerrada, paraDoc } from "./repo";
import { idDaApresentacao } from "./segredo";

/**
 * Troca como o cliente agenda na apresentação aberta, sem recomeçá-la. Vai na
 * config, para reabrir a janela não dizer que "a demo mudou", e nos ajustes,
 * que são o que chega aos celulares na consulta (a config vai uma vez só).
 */
export async function trocarAgendaDaSessao(
  db: AppDb,
  { demoId, avulsa, agendaPor }: { demoId: string; avulsa: boolean; agendaPor: ModoAgenda },
  agora: number = Date.now(),
): Promise<EstadoApresentacao | undefined> {
  const ref = db.collection(APRESENTACOES_COLLECTION).doc(idDaApresentacao(demoId, avulsa));
  return db.runTransaction(async (tx) => {
    const atual = asApresentacao((await tx.get(ref)).data());
    if (!atual || encerrada(atual, agora)) return undefined;
    const { estado } = atual;
    const site = estado.modulos.site ?? { itens: {} };
    const novo: EstadoApresentacao = {
      ...estado,
      seq: estado.seq + 1,
      config: { ...estado.config, agendaPor },
      modulos: { ...estado.modulos, site: { ...site, ajustes: { ...site.ajustes, agendaPor } } },
    };
    tx.set(ref, paraDoc({ ...atual, estado: novo }));
    return novo;
  });
}
