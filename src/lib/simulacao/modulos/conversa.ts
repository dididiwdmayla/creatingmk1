import {
  responderTexto,
  responderToque,
  type Assunto,
  type ConfigConversa,
  type ContextoAtendente,
  type Fala,
  type Opcao,
  type RespostaAtendente,
} from "../atendente/responder";
import { falasDe } from "../falas";
import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa } from "../tipos";
import { agendamento as regrasAgenda, type EstadoAgendamento } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";

export type { ConfigConversa } from "../atendente/responder";

/**
 * A CONVERSA — mensagens dos dois lados e o atendente automático, que
 * responde DENTRO do evento que trouxe a pergunta. Quando o servidor aceita
 * a mensagem, a resposta já existe; a espera natural é de quem mostra
 * (`atraso`), nunca do servidor.
 */

export type QuemEscreveu = "cliente" | "auto" | "pessoa";
export const REACOES = ["👍", "❤️", "😂", "😮", "🙏", "👏"] as const;

export interface Anexo {
  tipo: "foto" | "audio";
  /** Id do arquivo na rota própria; o conteúdo nunca passa por aqui. */
  arquivo: string;
  segundos?: number;
}

export interface Mensagem {
  id: string;
  de: QuemEscreveu;
  /** `seq` da sessão quando entrou: é com ele que se sabe se o outro já buscou. */
  seq: number;
  /** Hora da sessão (epoch ms). */
  em: number;
  texto?: string;
  /** Quanto o "digitando" dura antes de ela aparecer. Só nas automáticas. */
  atraso?: number;
  anexo?: Anexo;
  /** Cartão de serviço: índice em `ConfigAgendamento.itens`. */
  servico?: number;
  local?: true;
  opcoes?: Opcao[];
  lista?: true;
  /** Id da mensagem respondida. */
  resposta?: string;
  reacoes?: { cliente?: string; painel?: string };
  via?: "zap";
}

export interface EstadoConversa {
  mensagens: Mensagem[];
  modo: "auto" | "pessoa";
  /** O automático passou a vez. */
  chamou?: true;
  /** Alguém da equipe já escreveu. */
  humano?: true;
  /** O automático deu uma informação ou marcou um horário. */
  resolveu?: true;
  assunto?: Assunto;
  /** O que foi marcado por aqui: mudança do painel volta como mensagem. */
  agendamentos: string[];
  /** Quando o cliente tocou no botão que abre o WhatsApp de verdade. */
  zapAberto?: number;
}

export const MAX_TEXTO = 1_000;
export const MAX_SEGUNDOS_AUDIO = 15;
const ID = /^[a-z0-9]{12,40}$/;

type Resultado =
  | { ok: true; estado: EstadoConversa; outros?: EstadoApresentacao["modulos"] }
  | { ok: false; motivo: MotivoRecusa };
const invalido: Resultado = { ok: false, motivo: "invalido" };

/** Texto digitado: mantém a quebra de linha, tira controle e direção. */
export function limparTexto(valor: unknown): string {
  if (typeof valor !== "string") return "";
  return valor
    .replace(/\r\n?/g, "\n")
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f-\u009f\u200b\u200c\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, MAX_TEXTO)
    .trim();
}

/** Curto e natural: de 0,6 a 1,5 s, conforme o tamanho da resposta. */
export function atrasoDaFala(texto: string): number {
  return Math.min(1_500, 600 + texto.length * 7);
}

/** Acrescenta falas do automático ao fim da conversa. */
export function comFalas(
  estado: EstadoConversa,
  falas: readonly Fala[],
  { id, seq, em, via, imediato }: { id: string; seq: number; em: number; via?: "zap"; imediato?: true },
): EstadoConversa {
  return {
    ...estado,
    mensagens: [
      ...estado.mensagens,
      ...falas.map(
        (fala, i): Mensagem => ({
          id: `${id}r${i + 1}`,
          de: "auto",
          seq,
          em,
          ...(!imediato && { atraso: atrasoDaFala(fala.texto) }),
          ...fala,
          ...(via && { via }),
        }),
      ),
    ],
  };
}

/** As opções da última fala do automático, se ninguém da equipe falou depois. */
function opcoesVivas({ mensagens }: EstadoConversa): Opcao[] | undefined {
  for (let i = mensagens.length - 1; i >= 0; i -= 1) {
    if (mensagens[i].de === "auto") return mensagens[i].opcoes;
    if (mensagens[i].de === "pessoa") return undefined;
  }
  return undefined;
}

function atender(
  config: ConfigConversa,
  estado: EstadoConversa,
  evento: EventoSimulacao,
  sessao: EstadoApresentacao,
  pergunta: { texto: string } | { opcao: Opcao },
): Resultado {
  const agenda = sessao.config.agendamento;
  let mudou: EstadoAgendamento | undefined;
  const lista = () => (mudou ?? sessao.modulos.agendamento)?.lista ?? [];
  const contexto: ContextoAtendente = {
    config,
    agenda: sessao.modulos.agendamento && agenda,
    lista: lista(),
    pagamento: sessao.modulos.pagamento && sessao.config.pagamento,
    agora: evento.em,
    assunto: estado.assunto,
    opcoes: opcoesVivas(estado),
    jaChamou: estado.chamou,
    // Marcar pela conversa É marcar pela folha: a mesma função, com o mesmo
    // id de evento, disputando a mesma lista.
    naAgenda: (tipo, dados) => {
      const atual = sessao.modulos.agendamento;
      if (!agenda || !atual) return { ok: false, motivo: "invalido" };
      const r = regrasAgenda.aplicar(
        agenda,
        atual,
        { ...evento, modulo: "agendamento", tipo, dados },
        sessao,
      );
      if (!r.ok) return r;
      mudou = r.estado;
      return { ok: true, lista: r.estado.lista, id: evento.id };
    },
  };
  const r: RespostaAtendente =
    "texto" in pergunta
      ? responderTexto(contexto, pergunta.texto)
      : responderToque(contexto, pergunta.opcao.acao);

  const semAssunto = { ...estado };
  delete semAssunto.assunto;
  const criou = mudou?.lista.some((a) => a.id === evento.id);
  return {
    ok: true,
    estado: comFalas(
      {
        ...semAssunto,
        ...(r.assunto && Object.keys(r.assunto).length > 0 && { assunto: r.assunto }),
        ...(r.chamar && { chamou: true as const }),
        ...(r.resolveu && { resolveu: true as const }),
        ...(criou && { agendamentos: [...estado.agendamentos, evento.id] }),
      },
      r.falas,
      { id: evento.id, seq: sessao.seq + 1, em: evento.em, via: evento.via },
    ),
    ...(mudou && { outros: { agendamento: mudou } }),
  };
}

const CHAVES: Record<string, readonly string[]> = {
  texto: ["texto", "resposta"],
  toque: ["mensagem", "opcao"],
  anexo: ["tipo", "arquivo", "segundos"],
  reagir: ["mensagem", "emoji"],
  cartao: ["item"],
  localizacao: [],
  assumir: [],
  devolver: [],
  zapAberto: [],
};

function anexoValido({ tipo, arquivo, segundos }: Record<string, unknown>): Anexo | undefined {
  if (typeof arquivo !== "string" || !ID.test(arquivo)) return undefined;
  if (tipo === "foto") return segundos === undefined ? { tipo, arquivo } : undefined;
  if (tipo !== "audio" || !Number.isInteger(segundos)) return undefined;
  const s = segundos as number;
  return s >= 1 && s <= MAX_SEGUNDOS_AUDIO ? { tipo, arquivo, segundos: s } : undefined;
}

function aplicar(
  config: ConfigConversa,
  estado: EstadoConversa,
  evento: EventoSimulacao,
  sessao: EstadoApresentacao,
): Resultado {
  const { tipo, dados, autor } = evento;
  if (Object.keys(dados).some((c) => !CHAVES[tipo].includes(c))) return invalido;
  const doCliente = autor === "cliente";
  const achar = (id: unknown) => estado.mensagens.find((m) => m.id === id);

  const escrever = (conteudo: Partial<Mensagem>): EstadoConversa => ({
    ...estado,
    // Quem está com o painel escreveu: o automático sai de cena.
    ...(!doCliente && { modo: "pessoa" as const, humano: true as const }),
    mensagens: [
      ...estado.mensagens,
      {
        id: evento.id,
        de: doCliente ? "cliente" : "pessoa",
        seq: sessao.seq + 1,
        em: evento.em,
        ...conteudo,
        ...(evento.via && { via: evento.via }),
      },
    ],
  });
  const atendeSozinho = doCliente && estado.modo === "auto";

  switch (tipo) {
    case "texto": {
      const texto = limparTexto(dados.texto);
      if (!texto) return invalido;
      if (dados.resposta !== undefined && !achar(dados.resposta)) return invalido;
      const novo = escrever({
        texto,
        ...(dados.resposta !== undefined && { resposta: dados.resposta as string }),
      });
      return atendeSozinho
        ? atender(config, novo, evento, sessao, { texto })
        : { ok: true, estado: novo };
    }
    case "toque": {
      const opcao = achar(dados.mensagem)?.opcoes?.[Number(dados.opcao)];
      if (!opcao || !Number.isInteger(dados.opcao)) return invalido;
      // Botão que o sistema já ofereceu continua valendo com uma pessoa na
      // conversa: "Confirmar" do lembrete não pode virar um toque no vazio.
      return atender(config, escrever({ texto: opcao.rotulo }), evento, sessao, { opcao });
    }
    case "anexo": {
      const anexo = anexoValido(dados);
      if (!anexo) return invalido;
      const novo = escrever({ anexo });
      if (!atendeSozinho) return { ok: true, estado: novo };
      return {
        ok: true,
        estado: comFalas({ ...novo, chamou: true }, [{ texto: falasDe(config.idioma).auto.recebiArquivo }], {
          id: evento.id,
          seq: sessao.seq + 1,
          em: evento.em,
          via: evento.via,
        }),
      };
    }
    case "reagir": {
      const alvo = achar(dados.mensagem);
      const emoji = REACOES.find((r) => r === dados.emoji);
      if (!alvo || !emoji) return invalido;
      const reacoes = { ...alvo.reacoes };
      if (reacoes[autor] === emoji) delete reacoes[autor];
      else reacoes[autor] = emoji;
      return {
        ok: true,
        estado: { ...estado, mensagens: estado.mensagens.map((m) => (m === alvo ? { ...m, reacoes } : m)) },
      };
    }
    case "cartao": {
      const itens = sessao.config.agendamento?.itens ?? [];
      if (!Number.isInteger(dados.item) || !itens[dados.item as number]) return invalido;
      return { ok: true, estado: escrever({ servico: dados.item as number }) };
    }
    case "localizacao":
      return config.endereco
        ? { ok: true, estado: escrever({ texto: config.endereco, local: true }) }
        : invalido;
    case "assumir":
      return { ok: true, estado: { ...estado, modo: "pessoa", humano: true } };
    case "devolver": {
      const resto: EstadoConversa = { ...estado, modo: "auto" };
      delete resto.chamou;
      return { ok: true, estado: resto };
    }
    case "zapAberto":
      return sessao.zap ? { ok: true, estado: { ...estado, zapAberto: evento.em } } : invalido;
    default:
      return invalido;
  }
}

/** O negócio já tem o que responder? Conta para o selo "resolvido". */
export function resolvidoSemNinguem(estado: EstadoConversa): boolean {
  return !!estado.resolveu && !estado.chamou && !estado.humano;
}

export const conversa: ModuloSimulacao<ConfigConversa, EstadoConversa> = {
  eventos: {
    texto: ["cliente", "painel"],
    toque: ["cliente"],
    anexo: ["cliente", "painel"],
    reagir: ["cliente", "painel"],
    cartao: ["painel"],
    localizacao: ["painel"],
    assumir: ["painel"],
    devolver: ["painel"],
    zapAberto: ["cliente"],
  },
  iniciar: () => ({ mensagens: [], modo: "auto", agendamentos: [] }),
  aplicar,
};
