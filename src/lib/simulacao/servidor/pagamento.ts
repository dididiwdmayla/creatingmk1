import { randomBytes } from "node:crypto";

import type { AppDb } from "@/lib/firestore-like";

import { situacaoCobranca, type Cobranca, type SituacaoCobranca } from "../modulos/pagamento";
import { aplicarEvento } from "../nucleo";
import { agoraDaSessao } from "../relogio";
import { APRESENTACOES_COLLECTION, asApresentacao, encerrada, paraDoc, type Apresentacao } from "./repo";

/**
 * O CELULAR QUE PAGA. A página do QR não entra na sessão: o endereço dela é
 * o id da apresentação mais o id da cobrança (80 bits sorteados no aparelho
 * do cliente, ou um hash com chave no WhatsApp), e só serve para andar
 * AQUELA cobrança. Não lê conversa nem agenda.
 *
 * Nenhum dinheiro se move: "pagar" troca uma palavra no documento da sessão.
 */
const TOKEN = /^([0-9a-f]{24})([a-z0-9]{12,40})$/;

export const ACOES_PAGINA = ["pagar", "concluir"] as const;
export type AcaoDaPagina = (typeof ACOES_PAGINA)[number];

function abrir(
  dados: Record<string, unknown> | undefined,
  idCobranca: string,
  agora: number,
): { apresentacao: Apresentacao; cobranca: Cobranca } | undefined {
  const apresentacao = asApresentacao(dados);
  if (!apresentacao || encerrada(apresentacao, agora)) return undefined;
  const cobranca = apresentacao.estado.modulos.pagamento?.cobrancas.find((c) => c.id === idCobranca);
  return cobranca && { apresentacao, cobranca };
}

/** `undefined` = endereço errado, sessão encerrada ou cobrança trocada por outra. */
export async function acharCobranca(db: AppDb, token: string, agora: number = Date.now()) {
  const [, id, idCobranca] = TOKEN.exec(token) ?? [];
  if (!id) return undefined;
  const aberta = abrir((await db.collection(APRESENTACOES_COLLECTION).doc(id).get()).data(), idCobranca, agora);
  return (
    aberta && {
      ...aberta,
      situacao: situacaoCobranca(aberta.cobranca, agoraDaSessao(aberta.apresentacao.estado, agora)),
    }
  );
}

/** Anda a cobrança e diz como ela ficou. O que não cabe na situação não muda nada. */
export async function moverCobranca(
  db: AppDb,
  token: unknown,
  acao: AcaoDaPagina,
  agora: number = Date.now(),
): Promise<SituacaoCobranca | undefined> {
  const [, id, idCobranca] = (typeof token === "string" && TOKEN.exec(token)) || [];
  if (!id) return undefined;
  const ref = db.collection(APRESENTACOES_COLLECTION).doc(id);
  return db.runTransaction(async (tx) => {
    const aberta = abrir((await tx.get(ref)).data(), idCobranca, agora);
    if (!aberta) return undefined;
    const { apresentacao, cobranca } = aberta;
    const r = aplicarEvento(apresentacao.estado, {
      id: randomBytes(10).toString("hex"),
      modulo: "pagamento",
      tipo: acao,
      dados: { id: cobranca.id },
      autor: "cliente",
      em: agora,
    });
    if (!r.ok) return situacaoCobranca(cobranca, agoraDaSessao(apresentacao.estado, agora));
    tx.set(ref, paraDoc({ ...apresentacao, estado: r.estado }));
    return acao === "pagar" ? "processando" : "aprovado";
  });
}
