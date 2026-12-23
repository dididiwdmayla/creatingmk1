import { isDeepStrictEqual } from "node:util";

import type { AppDb } from "@/lib/firestore-like";
import { compararEmTempoConstante } from "@/lib/seguranca";

import { aplicarEvento, iniciarEstado } from "../nucleo";
import {
  DURACAO_SESSAO_MS,
  type ConfigSessao,
  type EstadoApresentacao,
  type EventoEntrada,
  type PapelApresentacao,
  type ResultadoEvento,
} from "../tipos";
import { gerarSegredo, idDaApresentacao, idDoSegredo } from "./segredo";

/**
 * Coleção `/apresentacoes` — ver "Modo Apresentação" no ARCHITECTURE.md.
 *
 * Nada aqui lê ou escreve `/leads`, `/demosAvulsas`, `/usage` ou qualquer
 * métrica: uma apresentação não é visita, não é envio e não muda status.
 */
export const APRESENTACOES_COLLECTION = "apresentacoes";

/** De quanto em quanto a consulta grava "este celular está aqui". */
export const PRESENCA_GRAVA_MS = 10_000;
/** Sem sinal de vida por este tempo, o outro lado aparece desconectado. */
export const PRESENCA_VALE_MS = 25_000;

export interface Apresentacao {
  id: string;
  demoId: string;
  avulsa: boolean;
  segredoCliente: string;
  segredoPainel: string;
  criadoEm: string;
  criadoPor?: string;
  encerradaEm?: string;
  estado: EstadoApresentacao;
  /**
   * Último sinal de cada celular (epoch ms), em campos de TOPO: a presença é
   * gravada com `merge` fora da transação do evento, e um mapa aninhado
   * dependeria de merge profundo, que o banco falso dos testes não faz.
   */
  vistoCliente?: number;
  vistoPainel?: number;
}

const CAMPO_VISTO = { cliente: "vistoCliente", painel: "vistoPainel" } as const;

function docRef(db: AppDb, id: string) {
  return db.collection(APRESENTACOES_COLLECTION).doc(id);
}

/** Um documento sem estado (resto de escrita de presença) não é apresentação. */
function asApresentacao(data: Record<string, unknown> | undefined): Apresentacao | undefined {
  return data?.estado ? (data as unknown as Apresentacao) : undefined;
}

export function encerrada(apresentacao: Apresentacao, agora: number): boolean {
  return apresentacao.encerradaEm !== undefined || agora >= apresentacao.estado.expiraEm;
}

/** Compara com os DOIS segredos sempre, para o tempo não dizer qual quase bateu. */
function papelDe(apresentacao: Apresentacao | undefined, segredo: string): PapelApresentacao | undefined {
  const cliente = compararEmTempoConstante(segredo, apresentacao?.segredoCliente ?? "");
  const painel = compararEmTempoConstante(segredo, apresentacao?.segredoPainel ?? "");
  if (!apresentacao) return undefined;
  return cliente ? "cliente" : painel ? "painel" : undefined;
}

export interface AcessoApresentacao {
  apresentacao: Apresentacao;
  papel: PapelApresentacao;
}

/**
 * Uma leitura de documento. Segredo errado, mal formado e apresentação
 * inexistente dão o mesmo `undefined` — quem chama não tem como distinguir,
 * e por isso não tem como contar.
 */
export async function acessar(db: AppDb, segredo: unknown): Promise<AcessoApresentacao | undefined> {
  const id = idDoSegredo(segredo);
  if (!id) return undefined;
  const snap = await docRef(db, id).get();
  const apresentacao = asApresentacao(snap.data());
  const papel = papelDe(apresentacao, segredo as string);
  return apresentacao && papel ? { apresentacao, papel } : undefined;
}

/**
 * Abre a apresentação de uma demo. Com uma viva e sem `nova`, devolve a
 * mesma — é o que deixa a tela "Apresentar" ser reaberta sem derrubar o
 * painel que já está no celular do dono. Transação: dois toques seguidos no
 * botão não criam dois pares de segredos.
 *
 * `mudou`: a viva começou com outra configuração (serviço, preço, horário…
 * editados depois). Ela segue como estava; trocar as regras no meio apagaria
 * o que já foi marcado.
 */
export async function abrirApresentacao(
  db: AppDb,
  pedido: {
    demoId: string;
    avulsa: boolean;
    config: ConfigSessao;
    nova?: boolean;
    criadoPor?: string;
  },
  agora: number = Date.now(),
): Promise<{ apresentacao: Apresentacao; reaberta: boolean; mudou: boolean }> {
  const id = idDaApresentacao(pedido.demoId, pedido.avulsa);
  const ref = docRef(db, id);
  return db.runTransaction(async (tx) => {
    const atual = asApresentacao((await tx.get(ref)).data());
    if (atual && !pedido.nova && !encerrada(atual, agora)) {
      // O banco não guarda `undefined`: compara o que de fato seria gravado.
      const gravavel: unknown = JSON.parse(JSON.stringify(pedido.config));
      const mudou = !isDeepStrictEqual(gravavel, atual.estado.config);
      return { apresentacao: atual, reaberta: true, mudou };
    }
    const segredoCliente = gerarSegredo(id);
    const apresentacao: Apresentacao = {
      id,
      demoId: pedido.demoId,
      avulsa: pedido.avulsa,
      segredoCliente,
      segredoPainel: gerarSegredo(id),
      criadoEm: new Date(agora).toISOString(),
      ...(pedido.criadoPor && { criadoPor: pedido.criadoPor }),
      estado: iniciarEstado(pedido.config, {
        agora,
        expiraEm: agora + DURACAO_SESSAO_MS,
        semente: segredoCliente,
      }),
    };
    tx.set(ref, paraDoc(apresentacao));
    return { apresentacao, reaberta: false, mudou: false };
  });
}

/** Encerra a apresentação aberta de uma demo. Sem nenhuma, não faz nada. */
export async function encerrarApresentacao(
  db: AppDb,
  demoId: string,
  avulsa: boolean,
  agora: number = Date.now(),
): Promise<void> {
  const ref = docRef(db, idDaApresentacao(demoId, avulsa));
  await db.runTransaction(async (tx) => {
    const atual = asApresentacao((await tx.get(ref)).data());
    if (!atual || encerrada(atual, agora)) return;
    tx.set(ref, paraDoc({ ...atual, encerradaEm: new Date(agora).toISOString() }));
  });
}

export interface RespostaApresentacao extends AcessoApresentacao {
  encerrada: boolean;
  /** O outro celular deu sinal de vida há pouco? */
  outro: boolean;
}

function comPresenca(acesso: AcessoApresentacao, agora: number): RespostaApresentacao {
  const { apresentacao, papel } = acesso;
  const visto = apresentacao[CAMPO_VISTO[papel === "cliente" ? "painel" : "cliente"]];
  return {
    ...acesso,
    encerrada: encerrada(apresentacao, agora),
    outro: visto !== undefined && agora - visto < PRESENCA_VALE_MS,
  };
}

/**
 * A consulta periódica: UMA leitura, e no máximo uma gravação a cada
 * PRESENCA_GRAVA_MS para dizer que este celular está aqui.
 */
export async function consultar(
  db: AppDb,
  segredo: unknown,
  agora: number = Date.now(),
): Promise<RespostaApresentacao | undefined> {
  const acesso = await acessar(db, segredo);
  if (!acesso) return undefined;
  const resposta = comPresenca(acesso, agora);
  const campo = CAMPO_VISTO[acesso.papel];
  const ultimo = acesso.apresentacao[campo] ?? 0;
  if (!resposta.encerrada && agora - ultimo >= PRESENCA_GRAVA_MS) {
    await docRef(db, acesso.apresentacao.id).set({ [campo]: agora }, { merge: true });
  }
  return resposta;
}

/**
 * Um evento, uma transação. O papel sai do segredo, nunca do corpo. Evento
 * repetido e evento recusado não escrevem nada.
 */
export async function registrarEvento(
  db: AppDb,
  segredo: unknown,
  evento: EventoEntrada,
  agora: number = Date.now(),
): Promise<(RespostaApresentacao & { resultado: ResultadoEvento }) | undefined> {
  const id = idDoSegredo(segredo);
  if (!id) return undefined;
  const ref = docRef(db, id);
  return db.runTransaction(async (tx) => {
    const apresentacao = asApresentacao((await tx.get(ref)).data());
    const papel = papelDe(apresentacao, segredo as string);
    if (!apresentacao || !papel) return undefined;
    const resposta = comPresenca({ apresentacao, papel }, agora);
    if (resposta.encerrada) {
      return { ...resposta, resultado: { ok: false, motivo: "encerrada" } as const };
    }

    const resultado = aplicarEvento(apresentacao.estado, { ...evento, autor: papel, em: agora });
    if (!resultado.ok || resultado.repetido) return { ...resposta, resultado };
    const atualizada: Apresentacao = {
      ...apresentacao,
      estado: resultado.estado,
      [CAMPO_VISTO[papel]]: agora,
    };
    tx.set(ref, paraDoc(atualizada));
    return { ...resposta, apresentacao: atualizada, resultado };
  });
}

/** Cron diário: apaga o que venceu ou foi encerrado. Devolve quantas. */
export async function limparApresentacoes(db: AppDb, agora: number = Date.now()): Promise<number> {
  const { docs } = await db.collection(APRESENTACOES_COLLECTION).get();
  const mortas = docs.filter((doc) => {
    const apresentacao = asApresentacao(doc.data());
    return !apresentacao || encerrada(apresentacao, agora);
  });
  for (const doc of mortas) await docRef(db, doc.id).delete();
  return mortas.length;
}

/** O Firestore recusa `undefined`; o round-trip descarta as chaves. */
function paraDoc(apresentacao: Apresentacao): Record<string, unknown> {
  return JSON.parse(JSON.stringify(apresentacao)) as Record<string, unknown>;
}
