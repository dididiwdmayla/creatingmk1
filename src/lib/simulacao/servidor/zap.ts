import { createHmac, randomInt } from "node:crypto";

import { CANAL_INDIVIDUAL, type CorpoMensagemRecebida } from "@/lib/fila/mensagemRecebida";
import type { AppDb } from "@/lib/firestore-like";
import { digitosTelefone } from "@/lib/wa";

import { emTextoPuro } from "../atendente/responder";
import { CAMINHO_PAGAR } from "../enderecos";
import { falasDe } from "../falas";
import { limparTexto, type Mensagem } from "../modulos/conversa";
import { aplicarEvento, iniciarEstado } from "../nucleo";
import { preencher } from "../texto";
import type { EstadoApresentacao } from "../tipos";
import {
  ALFABETO_CODIGO,
  codigoNaMensagem,
  MAX_RESPOSTAS_ZAP,
  mensagemComCodigo,
  semCodigo,
  TAMANHO_CODIGO,
} from "../zap";
import { ZAP_COLLECTION } from "./limpeza";
import {
  APRESENTACOES_COLLECTION,
  asApresentacao,
  encerrada,
  paraDoc,
  type Apresentacao,
} from "./repo";
import { idDaApresentacao } from "./segredo";

/**
 * WHATSAPP DE VERDADE — o elo entre `POST /api/fila/mensagem-recebida` e a
 * apresentação. O dono manda, do celular dele, a mensagem que o site deixou
 * pronta com o código da sessão; daí em diante o mesmo atendente da conversa
 * responde, e o MacroDroid devolve o texto na própria notificação.
 *
 * Nunca inicia conversa: só existe resposta como corpo da requisição que
 * trouxe uma mensagem. No máximo uma por mensagem e MAX_RESPOSTAS_ZAP por
 * sessão.
 *
 * PRIVACIDADE: do número só fica um hash com chave, e do texto só o que está
 * no documento da sessão. Nada aqui registra texto em log, nem em erro.
 *
 * Coleção `apresentacoesZap`, dois tipos de documento, os dois só com
 * ponteiros: `cod-<código>` → sessão e `rem-<hash>` → sessão e código.
 */

const docZap = (db: AppDb, id: string) => db.collection(ZAP_COLLECTION).doc(id);
const docSessao = (db: AppDb, id: string) => db.collection(APRESENTACOES_COLLECTION).doc(id);

/**
 * Hash com chave: sem ela, os poucos milhões de celulares de um DDD seriam
 * testados um a um. A chave é a do próprio aparelho que chama a rota.
 */
function resumo(tipo: "remetente" | "chave", valor: string): string {
  return createHmac("sha256", process.env.RADAR_DEVICE_KEY ?? "")
    .update(`${tipo}:${valor}`)
    .digest("hex")
    .slice(0, 32);
}

/** Contato salvo no aparelho chega com o NOME no lugar do número. */
function idDoRemetente(remetente: string): string {
  const digitos = digitosTelefone(remetente);
  return `rem-${resumo("remetente", digitos.length >= 8 ? digitos : remetente.trim().toLowerCase())}`;
}

function sortearCodigo(): string {
  return Array.from({ length: TAMANHO_CODIGO }, () => ALFABETO_CODIGO[randomInt(ALFABETO_CODIGO.length)]).join("");
}

type Ponteiro = { sessao: string; codigo: string; expiraEm: number };
const asPonteiro = (dados: Record<string, unknown> | undefined) => dados as unknown as Ponteiro | undefined;

/** A sessão que este ponteiro mira ainda está aberta, com ESTE código? */
function viva(
  apresentacao: Apresentacao | undefined,
  { codigo }: Pick<Ponteiro, "codigo">,
  agora: number,
): apresentacao is Apresentacao {
  return !!apresentacao && apresentacao.estado.zap?.codigo === codigo && !encerrada(apresentacao, agora);
}

export type ResultadoCanal =
  | { ok: true; apresentacao: Apresentacao }
  | { ok: false; motivo: "sem_sessao" | "sem_conversa" };

/**
 * Troca para onde os botões do site levam. `numero` ausente volta ao
 * atendente do site. O mesmo número outra vez não muda o código: a mensagem
 * que o dono já tem escrita continua valendo.
 */
export async function trocarCanal(
  db: AppDb,
  { demoId, avulsa, numero }: { demoId: string; avulsa: boolean; numero?: string },
  agora: number = Date.now(),
): Promise<ResultadoCanal> {
  const id = idDaApresentacao(demoId, avulsa);
  return db.runTransaction(async (tx) => {
    const ref = docSessao(db, id);
    const atual = asApresentacao((await tx.get(ref)).data());
    if (!atual || encerrada(atual, agora)) return { ok: false, motivo: "sem_sessao" };
    const { zap, ...resto } = atual.estado;
    if (zap?.numero === numero) return { ok: true, apresentacao: atual };
    if (numero && !atual.estado.modulos.conversa) return { ok: false, motivo: "sem_conversa" };

    let estado: EstadoApresentacao = { ...resto, seq: resto.seq + 1 };
    if (numero) {
      const codigo = zap?.codigo ?? (await codigoLivre());
      estado = { ...estado, zap: { numero, codigo, respostas: zap?.respostas ?? 0 } };
      tx.set(docZap(db, `cod-${codigo}`), { sessao: id, codigo, expiraEm: estado.expiraEm });
    }
    const apresentacao = { ...atual, estado };
    tx.set(ref, paraDoc(apresentacao));
    return { ok: true, apresentacao };

    async function codigoLivre(): Promise<string> {
      for (;;) {
        const codigo = sortearCodigo();
        const dono = asPonteiro((await tx.get(docZap(db, `cod-${codigo}`))).data());
        if (!dono || agora >= dono.expiraEm) return codigo;
      }
    }
  });
}

/** O que volta no corpo da rota. Sem `responder`, o aparelho não faz nada. */
export interface RespostaZap {
  responder?: string;
}

/**
 * Uma mensagem do WhatsApp dentro da sessão: o mesmo evento da conversa, com
 * a resposta do atendente em texto puro.
 */
export function responderNaSessao(
  estado: EstadoApresentacao,
  mensagem: { id: string; texto: string },
  agora: number,
  /** Onde fica a página de pagamento, e o id (secreto) da cobrança que esta mensagem pode abrir. */
  pagar?: { endereco: string; cobranca: string },
): { estado: EstadoApresentacao } & RespostaZap {
  const { zap, config } = estado;
  const conversa = estado.modulos.conversa;
  if (!zap || !conversa || !config.conversa) return { estado };
  if (ehEco(conversa.mensagens, mensagem.texto, config.conversa.idioma)) return { estado };
  // Acabaram as respostas: a mensagem ainda aparece no painel, com aviso.
  const acabou = (zap.respostas ?? 0) >= MAX_RESPOSTAS_ZAP;
  const partida: EstadoApresentacao =
    acabou && conversa.modo === "auto"
      ? { ...estado, modulos: { ...estado.modulos, conversa: { ...conversa, modo: "pessoa", chamou: true } } }
      : estado;
  const r = aplicarEvento(partida, {
    id: mensagem.id,
    modulo: "conversa",
    tipo: "texto",
    dados: { texto: limparTexto(semCodigo(mensagem.texto)) || falasDe(config.conversa.idioma).zap.mensagem },
    autor: "cliente",
    em: agora,
    via: "zap",
  });
  if (!r.ok || r.repetido) return { estado };
  const antes = conversa.mensagens.length;
  const cobrada = pagar ? cobrarPorLink(r.estado, antes, agora, pagar) : r.estado;
  const falas = cobrada.modulos.conversa!.mensagens.slice(antes).filter((m) => m.de === "auto");
  if (falas.length === 0) return { estado: cobrada };
  return {
    estado: { ...cobrada, zap: { ...zap, respostas: (zap.respostas ?? 0) + 1 } },
    responder: comoTexto(falas, config.conversa.idioma),
  };
}

/**
 * No aplicativo de verdade não há folha para abrir: o botão "Pagar sinal"
 * vira uma cobrança já pronta e o endereço da página dela.
 */
function cobrarPorLink(
  estado: EstadoApresentacao,
  desde: number,
  agora: number,
  { endereco, cobranca }: { endereco: string; cobranca: string },
): EstadoApresentacao {
  const { conversa, pagamento } = estado.config;
  const oferta = estado.modulos
    .conversa!.mensagens.slice(desde)
    .find((m) => m.opcoes?.some((o) => o.acao.t === "pagar"));
  const acao = oferta?.opcoes?.find((o) => o.acao.t === "pagar")?.acao;
  if (!oferta || acao?.t !== "pagar" || !conversa || !pagamento) return estado;
  const r = aplicarEvento(estado, {
    id: cobranca,
    modulo: "pagamento",
    tipo: "cobrar",
    dados: { agendamento: acao.id, tipo: "sinal", metodo: pagamento.metodos[0] },
    autor: "cliente",
    em: agora,
  });
  if (!r.ok) return estado;
  const { linkPagar, aviso } = falasDe(conversa.idioma).pag;
  const link = `${preencher(linkPagar, { link: `${endereco}${cobranca}` })}\n(${aviso})`;
  const atual = r.estado.modulos.conversa!;
  return {
    ...r.estado,
    modulos: {
      ...r.estado.modulos,
      conversa: {
        ...atual,
        mensagens: atual.mensagens.map(({ opcoes, ...m }) =>
          m.id === oferta.id ? { ...m, texto: `${m.texto}\n${link}` } : { ...m, ...(opcoes && { opcoes }) },
        ),
      },
    },
  };
}

const comoTexto = (falas: readonly Mensagem[], idioma: string) =>
  falas.map((m) => emTextoPuro({ texto: m.texto ?? "", opcoes: m.opcoes }, idioma)).join("\n\n");

/**
 * A notificação da NOSSA resposta também pode disparar a macro. Sem esta
 * conferência o atendente conversaria sozinho até acabarem as 40.
 */
function ehEco(mensagens: readonly Mensagem[], texto: string, idioma: string): boolean {
  const ultima = mensagens.findLastIndex((m) => m.de !== "auto");
  const falas = mensagens.slice(ultima + 1);
  const enxuto = (t: string) => t.replace(/\s+/g, " ").trim();
  return falas.length > 0 && enxuto(texto).endsWith(enxuto(comoTexto(falas, idioma)));
}

/**
 * A mensagem é de uma apresentação aberta? `undefined` = não é, e a rota
 * segue exatamente como sempre foi. Qualquer objeto = é, e nada mais na fila
 * pode tocar nela, haja resposta ou não.
 */
export async function atenderPeloZap(
  db: AppDb,
  { remetente, texto, chave, canal }: Omit<CorpoMensagemRecebida, "recebidoEm">,
  agora: number = Date.now(),
  /** De onde o site é servido, para o endereço da página de pagamento. */
  origem = "",
): Promise<RespostaZap | undefined> {
  if (canal !== CANAL_INDIVIDUAL) return undefined;
  const idRemetente = idDoRemetente(remetente);
  const codigo = codigoNaMensagem(texto);
  const ler = async (id: string) => {
    const ponteiro = asPonteiro((await docZap(db, id).get()).data());
    return ponteiro && agora < ponteiro.expiraEm ? ponteiro : undefined;
  };
  let candidatos: Ponteiro[];
  try {
    // O código manda: quem escreve com um novo muda de sessão.
    candidatos = [codigo ? await ler(`cod-${codigo}`) : undefined, await ler(idRemetente)].filter(
      (p) => p !== undefined,
    );
  } catch (error) {
    // Não deu nem para conferir: a mensagem segue o caminho de sempre.
    registrarFalha("conferir", error);
    return undefined;
  }

  for (const ponteiro of candidatos) {
    try {
      const resposta = await registrar(ponteiro);
      if (resposta) return resposta;
    } catch (error) {
      // É de uma apresentação: na dúvida, silêncio, nunca o caminho de lead.
      registrarFalha("responder", error);
      return {};
    }
  }
  return undefined;

  function registrar(ponteiro: Ponteiro): Promise<RespostaZap | undefined> {
    return db.runTransaction(async (tx) => {
      const ref = docSessao(db, ponteiro.sessao);
      const apresentacao = asApresentacao((await tx.get(ref)).data());
      if (!viva(apresentacao, ponteiro, agora)) return undefined;
      const { estado, responder } = responderNaSessao(
        apresentacao.estado,
        { id: resumo("chave", chave), texto },
        agora,
        {
          endereco: `${origem}${CAMINHO_PAGAR}${ponteiro.sessao}`,
          cobranca: resumo("chave", `cobranca:${chave}`),
        },
      );
      const { zapRemetentes: remetentes = [] } = apresentacao;
      const novo = !remetentes.includes(idRemetente);
      if (estado !== apresentacao.estado || novo) {
        const zapRemetentes = novo ? [...remetentes, idRemetente] : remetentes;
        tx.set(ref, paraDoc({ ...apresentacao, estado, zapRemetentes }));
      }
      tx.set(docZap(db, idRemetente), { ...ponteiro });
      return responder ? { responder } : {};
    });
  }
}

/** Só o tipo do erro: a mensagem de um erro pode carregar o corpo dela. */
function registrarFalha(etapa: string, error: unknown): void {
  console.error(`[radar] WhatsApp da apresentação: falha ao ${etapa}`, error instanceof Error ? error.name : "");
}

export interface EnsaioZap {
  codigo: boolean;
  resposta?: string;
  /** Sem a chave, o celular nem consegue chamar a rota. */
  aparelho: boolean;
  ms: number;
}

/**
 * "Testar agora": a mesma mensagem que o botão do site escreve, pelo mesmo
 * caminho, até a resposta — numa cópia zerada da sessão, sem gravar nada e
 * sem gastar as 40.
 */
export async function ensaiarZap(
  db: AppDb,
  { demoId, avulsa }: { demoId: string; avulsa: boolean },
  agora: number = Date.now(),
): Promise<EnsaioZap | undefined> {
  const inicio = performance.now();
  const ler = async (id: string) => asApresentacao((await docSessao(db, id).get()).data());
  const zap = (await ler(idDaApresentacao(demoId, avulsa)))?.estado.zap;
  if (!zap) return undefined;
  const mensagem = mensagemComCodigo("", zap.codigo, "pt-BR");
  const codigo = codigoNaMensagem(mensagem);
  const ponteiro = codigo && asPonteiro((await docZap(db, `cod-${codigo}`).get()).data());
  const sessao = ponteiro ? await ler(ponteiro.sessao) : undefined;
  const reconhecida = !!ponteiro && viva(sessao, ponteiro, agora) && sessao.demoId === demoId;
  const resposta =
    reconhecida &&
    responderNaSessao(
      {
        ...iniciarEstado(sessao.estado.config, {
          agora,
          expiraEm: sessao.estado.expiraEm,
          semente: sessao.segredoCliente,
        }),
        zap: { ...zap, respostas: 0 },
      },
      { id: resumo("chave", "ensaio"), texto: mensagem },
      agora,
    ).responder;
  return {
    codigo: reconhecida,
    ...(resposta && { resposta }),
    aparelho: !!process.env.RADAR_DEVICE_KEY,
    ms: Math.round(performance.now() - inicio),
  };
}
