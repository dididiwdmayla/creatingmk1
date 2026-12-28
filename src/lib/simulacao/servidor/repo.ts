import { isDeepStrictEqual } from "node:util";

import type { AppDb } from "@/lib/firestore-like";
import { compararEmTempoConstante } from "@/lib/seguranca";

import { indiceDe } from "../modulos/dados";
import { aplicarEvento, iniciarEstado } from "../nucleo";
import { totalDeToques } from "../uso";
import {
  DURACAO_SESSAO_MS,
  FAZENDO,
  type ConfigSessao,
  type EstadoApresentacao,
  type EventoEntrada,
  type Fazendo,
  type PapelApresentacao,
  type ResultadoEvento,
  type SinaisDoOutro,
  type UsoDaSessao,
} from "../tipos";
import { escolhaDoDono, guardarNoHistorico, historicoDaDemo, lerUsoLocal, type EscolhaDoDono } from "./historico";
import { apagarArquivos, apagarZap, ARQUIVOS_COLLECTION, idDoArquivo, ZAP_COLLECTION } from "./limpeza";
import { gerarSegredo, idDaApresentacao, idDoSegredo } from "./segredo";

/**
 * Coleção `/apresentacoes` — ver "Modo Apresentação" no ARCHITECTURE.md.
 *
 * Nada aqui lê ou escreve `/leads`, `/demosAvulsas`, `/usage` ou qualquer
 * métrica: uma apresentação não é visita, não é envio e não muda status. O
 * que sobra para a ficha do lead fica em coleção própria (./historico.ts).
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
  /** O que o modo de um celular contou de si (ver /api/demo-apresentacao/uso). */
  usoLocal?: UsoDaSessao;
  /** Idem: a versão de "A cara do seu site" que ficou no ar ali. */
  caraLocal?: number;
  /**
   * Último sinal de cada celular (epoch ms), em campos de TOPO: a presença é
   * gravada com `merge` fora da transação do evento, e um mapa aninhado
   * dependeria de merge profundo, que o banco falso dos testes não faz.
   */
  vistoCliente?: number;
  vistoPainel?: number;
  /**
   * Os recibos da conversa, também de topo e pelo mesmo motivo: até que `seq`
   * este celular já BUSCOU e até onde LEU com a conversa aberta.
   */
  recebidoCliente?: number;
  recebidoPainel?: number;
  lidoCliente?: number;
  lidoPainel?: number;
  /** "digitando"/"gravando", ou `null`; vale FAZENDO_VALE_MS a partir de `…Em`. */
  fazendoCliente?: Fazendo | null;
  fazendoPainel?: Fazendo | null;
  fazendoClienteEm?: number;
  fazendoPainelEm?: number;
  /** Áudio e foto que subiram (ver ./arquivos.ts). */
  arquivos?: ArquivoDaSessao[];
  /** Quem já escreveu pelo WhatsApp de verdade: ids com hash (ver ./zap.ts). */
  zapRemetentes?: string[];
}

export interface ArquivoDaSessao {
  id: string;
  papel: PapelApresentacao;
  tipo: "foto" | "audio";
  /** Subiu para o site, e não para a conversa: conta à parte. */
  site?: true;
}

/** Sem renovar por este tempo, ninguém está mais digitando. */
export const FAZENDO_VALE_MS = 6_000;
const FAZENDO_RENOVA_MS = 2_500;

const CAMPO_VISTO = { cliente: "vistoCliente", painel: "vistoPainel" } as const;
const CAMPOS_SINAIS = {
  cliente: {
    recebido: "recebidoCliente",
    lido: "lidoCliente",
    fazendo: "fazendoCliente",
    fazendoEm: "fazendoClienteEm",
  },
  painel: {
    recebido: "recebidoPainel",
    lido: "lidoPainel",
    fazendo: "fazendoPainel",
    fazendoEm: "fazendoPainelEm",
  },
} as const;

function docRef(db: AppDb, id: string) {
  return db.collection(APRESENTACOES_COLLECTION).doc(id);
}

/** Um documento sem estado (resto de escrita de presença) não é apresentação. */
export function asApresentacao(data: Record<string, unknown> | undefined): Apresentacao | undefined {
  return data?.estado ? (data as unknown as Apresentacao) : undefined;
}

export function encerrada(apresentacao: Apresentacao, agora: number): boolean {
  return apresentacao.encerradaEm !== undefined || agora >= apresentacao.estado.expiraEm;
}

/** Compara com os DOIS segredos sempre, para o tempo não dizer qual quase bateu. */
export function papelDe(apresentacao: Apresentacao | undefined, segredo: string): PapelApresentacao | undefined {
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
  let anterior: Apresentacao | undefined;
  const aberta = await db.runTransaction(async (tx) => {
    const atual = asApresentacao((await tx.get(ref)).data());
    anterior = undefined;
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
    anterior = atual;
    tx.set(ref, paraDoc(apresentacao));
    return { apresentacao, reaberta: false, mudou: false };
  });
  await Promise.all([
    apagarArquivos(db, id, anterior?.arquivos),
    apagarZap(db, anterior),
    guardarNoHistorico(db, anterior),
  ]);
  return aberta;
}

/** A apresentação aberta de uma demo, se houver. */
export async function acharApresentacao(
  db: AppDb,
  demoId: string,
  avulsa: boolean,
  agora: number = Date.now(),
): Promise<Apresentacao | undefined> {
  const atual = asApresentacao((await docRef(db, idDaApresentacao(demoId, avulsa)).get()).data());
  return atual && !encerrada(atual, agora) ? atual : undefined;
}

/** Encerra a apresentação aberta de uma demo. Sem nenhuma, não faz nada. */
export async function encerrarApresentacao(
  db: AppDb,
  demoId: string,
  avulsa: boolean,
  agora: number = Date.now(),
): Promise<void> {
  const id = idDaApresentacao(demoId, avulsa);
  const ref = docRef(db, id);
  // Antes de apagar: se falhar aqui, a sessão continua inteira.
  await guardarNoHistorico(db, asApresentacao((await ref.get()).data()));
  const morta = await db.runTransaction(async (tx) => {
    const atual = asApresentacao((await tx.get(ref)).data());
    if (!atual || encerrada(atual, agora)) return undefined;
    // O que foi escrito e o que foi marcado não esperam o cron para sumir.
    const estado = { ...atual.estado, modulos: {}, zap: undefined };
    const encerradaEm = new Date(agora).toISOString();
    tx.set(ref, paraDoc({ ...atual, estado, arquivos: [], zapRemetentes: [], encerradaEm }));
    return atual;
  });
  await Promise.all([apagarArquivos(db, id, morta?.arquivos), apagarZap(db, morta)]);
}

export interface RespostaApresentacao extends AcessoApresentacao {
  encerrada: boolean;
  /** O outro celular deu sinal de vida há pouco? */
  outro: boolean;
  sinais: SinaisDoOutro;
}

function sinaisDe(apresentacao: Apresentacao, papel: PapelApresentacao, agora: number): SinaisDoOutro {
  const campos = CAMPOS_SINAIS[papel];
  const fazendo = apresentacao[campos.fazendo];
  return {
    recebido: apresentacao[campos.recebido] ?? 0,
    lido: apresentacao[campos.lido] ?? 0,
    ...(fazendo && agora - (apresentacao[campos.fazendoEm] ?? 0) < FAZENDO_VALE_MS && { fazendo }),
  };
}

function comPresenca(acesso: AcessoApresentacao, agora: number): RespostaApresentacao {
  const { apresentacao, papel } = acesso;
  const outroPapel = papel === "cliente" ? "painel" : "cliente";
  const visto = apresentacao[CAMPO_VISTO[outroPapel]];
  return {
    ...acesso,
    encerrada: encerrada(apresentacao, agora),
    outro: visto !== undefined && agora - visto < PRESENCA_VALE_MS,
    sinais: sinaisDe(apresentacao, outroPapel, agora),
  };
}

/** O que o celular diz de si na consulta. Nada disto é evento. */
export interface SinaisDaConsulta {
  /** Último `seq` que ele já tem. */
  recebido?: number;
  /** O mesmo, com a conversa aberta na tela. */
  lido?: number;
  fazendo?: string;
}

/** Só o que muda alguma coisa: recibo anda para a frente e nunca passa do diário. */
function novosSinais(
  apresentacao: Apresentacao,
  papel: PapelApresentacao,
  { recebido, lido, fazendo }: SinaisDaConsulta,
  agora: number,
): Record<string, unknown> {
  const campos = CAMPOS_SINAIS[papel];
  const novos: Record<string, unknown> = {};
  const andar = (campo: (typeof campos)["recebido" | "lido"], valor: number | undefined) => {
    if (valor === undefined || !Number.isInteger(valor)) return;
    const ate = Math.min(valor, apresentacao.estado.seq);
    if (ate > (apresentacao[campo] ?? 0)) novos[campo] = ate;
  };
  andar(campos.recebido, recebido);
  andar(campos.lido, lido);
  const agoraFaz = FAZENDO.find((f) => f === fazendo) ?? null;
  const antes = apresentacao[campos.fazendo] ?? null;
  const velho = agora - (apresentacao[campos.fazendoEm] ?? 0) >= FAZENDO_RENOVA_MS;
  if (agoraFaz !== antes || (agoraFaz && velho)) {
    novos[campos.fazendo] = agoraFaz;
    novos[campos.fazendoEm] = agora;
  }
  return novos;
}

/**
 * A consulta periódica: UMA leitura e no máximo UMA gravação, com o que
 * mudou neste celular: que ele está aqui (a cada PRESENCA_GRAVA_MS), até onde
 * já recebeu e leu, e se está digitando.
 */
export async function consultar(
  db: AppDb,
  segredo: unknown,
  sinais: SinaisDaConsulta = {},
  agora: number = Date.now(),
): Promise<RespostaApresentacao | undefined> {
  const acesso = await acessar(db, segredo);
  if (!acesso) return undefined;
  const resposta = comPresenca(acesso, agora);
  const campo = CAMPO_VISTO[acesso.papel];
  const ultimo = acesso.apresentacao[campo] ?? 0;
  const novos = novosSinais(acesso.apresentacao, acesso.papel, sinais, agora);
  if (!resposta.encerrada && (agora - ultimo >= PRESENCA_GRAVA_MS || Object.keys(novos).length > 0)) {
    await docRef(db, acesso.apresentacao.id).set({ ...novos, [campo]: agora }, { merge: true });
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

    if (!arquivoConfere(apresentacao, papel, evento)) {
      return { ...resposta, resultado: { ok: false, motivo: "arquivo" } as const };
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

/** As apresentações deste lead, da mais nova à mais antiga, com a atual por cima. */
export async function apresentacoesDoLead(db: AppDb, leadId: string) {
  const atual = asApresentacao((await docRef(db, idDaApresentacao(leadId, false)).get()).data());
  return historicoDaDemo(db, leadId, atual);
}

/** A versão do site que o dono escolheu, na sessão em curso ou na última. */
export async function escolhaDoDonoDaDemo(
  db: AppDb,
  alvo: { demoId: string; avulsa: boolean },
): Promise<EscolhaDoDono | undefined> {
  const atual = asApresentacao((await docRef(db, idDaApresentacao(alvo.demoId, alvo.avulsa)).get()).data());
  return escolhaDoDono(db, alvo, atual);
}

/** Um celular só: guarda a contagem, que nunca anda para trás. */
export async function registrarUsoLocal(
  db: AppDb,
  segredo: unknown,
  valor: unknown,
  agora: number = Date.now(),
): Promise<"ok" | "invalido" | "nao_encontrada"> {
  const acesso = await acessar(db, segredo);
  if (acesso?.papel !== "cliente" || encerrada(acesso.apresentacao, agora)) return "nao_encontrada";
  const usoLocal = lerUsoLocal(valor, agora);
  if (!usoLocal) return "invalido";
  const { id, usoLocal: antes, estado } = acesso.apresentacao;
  if (!antes || totalDeToques(usoLocal) > totalDeToques(antes)) {
    const { cara } = valor as { cara?: unknown };
    const caraLocal = indiceDe(cara, estado.config.site?.cara?.versoes.length ?? 0) ? cara : 0;
    await docRef(db, id).set({ usoLocal, caraLocal }, { merge: true });
  }
  return "ok";
}

/** Mensagem e orçamento só citam arquivo que ESTE celular subiu, nesta sessão. */
function arquivoConfere(
  { arquivos = [] }: Apresentacao,
  papel: PapelApresentacao,
  { modulo, tipo, dados }: EventoEntrada,
): boolean {
  const citado =
    modulo === "conversa" && tipo === "anexo"
      ? { id: dados.arquivo, tipo: dados.tipo }
      : modulo === "orcamento" && dados.foto !== undefined
        ? { id: dados.foto, tipo: "foto" }
        : modulo === "site" && dados.arquivo !== undefined
          ? { id: dados.arquivo, tipo: "foto", site: true }
          : undefined;
  return (
    !citado ||
    arquivos.some((a) => a.id === citado.id && a.papel === papel && a.tipo === citado.tipo && (!("site" in citado) || a.site))
  );
}

/** Cron diário: apaga o que venceu ou foi encerrado. Devolve quantas. */
export async function limparApresentacoes(db: AppDb, agora: number = Date.now()): Promise<number> {
  // Os arquivos primeiro: um que suba no meio disto não está na lista, e fica.
  const arquivos = (await db.collection(ARQUIVOS_COLLECTION).get()).docs;
  const { docs } = await db.collection(APRESENTACOES_COLLECTION).get();
  const mortas = docs.filter((doc) => {
    const apresentacao = asApresentacao(doc.data());
    return !apresentacao || encerrada(apresentacao, agora);
  });
  for (const doc of mortas) {
    await guardarNoHistorico(db, asApresentacao(doc.data()));
    await docRef(db, doc.id).delete();
  }

  const vivos = new Set(
    docs
      .filter((doc) => !mortas.includes(doc))
      .flatMap((doc) => (asApresentacao(doc.data())?.arquivos ?? []).map((a) => idDoArquivo(doc.id, a.id))),
  );
  for (const { id } of arquivos) {
    if (!vivos.has(id)) await db.collection(ARQUIVOS_COLLECTION).doc(id).delete();
  }
  for (const doc of (await db.collection(ZAP_COLLECTION).get()).docs) {
    if (agora >= Number(doc.data().expiraEm)) await db.collection(ZAP_COLLECTION).doc(doc.id).delete();
  }
  return mortas.length;
}

/** O Firestore recusa `undefined`; o round-trip descarta as chaves. */
export function paraDoc(apresentacao: Apresentacao): Record<string, unknown> {
  return JSON.parse(JSON.stringify(apresentacao)) as Record<string, unknown>;
}
