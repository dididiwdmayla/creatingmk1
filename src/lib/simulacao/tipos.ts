import type { ModoAgenda } from "@/lib/demos/agendaPor";

import type { ModoCobranca, ModoConfirmacao } from "./ajustes";
import type { ConfigAgendamento, EstadoAgendamento } from "./modulos/agendamento";
import type { ConfigConversa, EstadoConversa } from "./modulos/conversa";
import type { ConfigOrcamento, EstadoOrcamento } from "./modulos/orcamento";
import type { ConfigPagamento, EstadoPagamento, Metodo } from "./modulos/pagamento";
import type { ConfigPedido, EstadoPedido } from "./modulos/pedido";
import type { ConfigProposta, EstadoProposta } from "./modulos/proposta";
import type { ConfigSite, EstadoSite } from "./modulos/site";
import type { ConfigTempo, EstadoTempo } from "./modulos/tempo";
import type { ConfigTriagem, EstadoTriagem } from "./modulos/triagem";

/**
 * MODO APRESENTAÇÃO — os tipos que atravessam servidor, rede e navegador.
 * Módulo sem dependência de runtime: pode ser importado de qualquer lado.
 *
 * Desenho e decisões em docs/plano-simulacao.md; a visão do sistema em
 * "Modo Apresentação" no ARCHITECTURE.md.
 */

/** Quem está com o celular. Sai SEMPRE do segredo apresentado, nunca do corpo. */
export type PapelApresentacao = "cliente" | "painel";

/**
 * Módulos de simulação. Entrar aqui é o primeiro passo de um módulo novo —
 * o compilador cobra os outros (registro em ./modulos, config, tela).
 */
export const MODULOS_IDS = [
  "conversa",
  "agendamento",
  "pedido",
  "proposta",
  "triagem",
  "orcamento",
  "pagamento",
  "tempo",
  "site",
] as const;
export type ModuloId = (typeof MODULOS_IDS)[number];
/** Os que o editor liga e desliga. "Meu site" está em toda apresentação. */
export const MODULOS_DE_ESCOLHA = MODULOS_IDS.filter((id) => id !== "site");

/** Um recurso que o cliente viu: os módulos, e o WhatsApp de verdade. */
export type RecursoId = ModuloId | "zap";
/** O que quem vende diz de um recurso. Sem definição: "a combinar". */
export type RotuloRecurso = "incluido" | "proxima";
export type RotulosRecursos = Partial<Record<RecursoId, RotuloRecurso>>;

/** Quanto a apresentação foi usada (ver ./uso.ts). Relógio de verdade, não o da sessão. */
export interface UsoDaSessao {
  /** Primeiro e último toque (epoch ms). */
  de: number;
  ate: number;
  toques: Partial<Record<RecursoId, number>>;
  /** O que o dono fez no próprio site, uma vez por coisa (ver ./mudancas.ts). Não vai para a ficha. */
  dono?: { fotos: string[]; precos: number[]; nomes: number[]; novos: number };
}

/** Uma apresentação que aconteceu, na ficha do lead. */
export interface RegistroDeApresentacao extends UsoDaSessao {
  /** `criadoEm` da sessão: a mesma não entra duas vezes. */
  sessao: string;
  /** Id de quem apresentou. */
  por?: string;
}

/** O que o aparelho manda. `id` nasce nele: é o que torna o reenvio inofensivo. */
export interface EventoEntrada {
  id: string;
  modulo: string;
  tipo: string;
  dados: Record<string, unknown>;
}

/** O evento já carimbado por quem o aplica: papel de quem mandou e relógio. */
export interface EventoSimulacao extends EventoEntrada {
  autor: PapelApresentacao;
  /** Epoch em ms — relógio do servidor, ou do aparelho no modo de um celular. */
  em: number;
  /** Veio do WhatsApp de verdade. Só o servidor preenche; o corpo não tem como. */
  via?: "zap";
}

/** Por que um evento não entrou. Vira texto só na tela, no idioma da demo. */
export type MotivoRecusa =
  /** Sessão vencida ou encerrada. */
  | "encerrada"
  /** Passou de LIMITE_EVENTOS ou de MAX_ESTADO_BYTES. */
  | "limite"
  /** Tipo desconhecido, campo fora do contrato ou alvo inexistente. */
  | "invalido"
  /** O papel não pode mandar este evento. */
  | "proibido"
  /** O horário já é de outra pessoa. */
  | "ocupado"
  /** O horário já passou. */
  | "passou"
  /** Cozinha cheia: o dono pausou os pedidos. */
  | "pausado"
  /** O dono marcou "fechado agora". */
  | "fechado"
  /** O outro lado agiu no mesmo instante, e o que estava na tela já não vale. */
  | "mudou"
  /** Áudio ou foto além do permitido, ou sem sinal para subir. */
  | "arquivo";

/** O que cada módulo guarda de fixo durante a sessão. */
export interface ConfigPorModulo {
  conversa: ConfigConversa;
  agendamento: ConfigAgendamento;
  pedido: ConfigPedido;
  proposta: ConfigProposta;
  triagem: ConfigTriagem;
  orcamento: ConfigOrcamento;
  pagamento: ConfigPagamento;
  tempo: ConfigTempo;
  site: ConfigSite;
}

/** O que cada módulo muda a cada evento. */
export interface EstadoPorModulo {
  conversa: EstadoConversa;
  agendamento: EstadoAgendamento;
  pedido: EstadoPedido;
  proposta: EstadoProposta;
  triagem: EstadoTriagem;
  orcamento: EstadoOrcamento;
  pagamento: EstadoPagamento;
  tempo: EstadoTempo;
  site: EstadoSite;
}

/** Decidido ao abrir a sessão e nunca mais alterado. */
export interface ConfigSessao extends Partial<ConfigPorModulo> {
  /** Ordem = prioridade: a primeira ferramenta é a que os botões do site abrem. */
  modulos: ModuloId[];
  /** Como o cliente agenda (ver lib/demos/agendaPor). Ausente, "ambos". */
  agendaPor?: ModoAgenda;
}

export interface EstadoApresentacao {
  /** Epoch em ms. Depois disto nenhum evento entra. */
  expiraEm: number;
  /** Quantos eventos já entraram — o "último número visto" da consulta. */
  seq: number;
  /** Ids dos eventos aplicados: o mesmo evento duas vezes conta uma. */
  vistos: string[];
  config: ConfigSessao;
  modulos: Partial<EstadoPorModulo>;
  uso?: UsoDaSessao;
  /** Ligado na tela "Apresentar": os botões do site abrem o WhatsApp de verdade. */
  zap?: CanalZap;
}

/** Para onde os botões do site levam no modo "WhatsApp de verdade". */
export interface CanalZap {
  /** Número do WhatsApp Business da apresentação, só dígitos. Nunca o do lead. */
  numero: string;
  /** Vai no fim da mensagem; é o que liga o remetente a esta sessão. */
  codigo: string;
  /** Quantas o automático já mandou para o aplicativo. */
  respostas?: number;
}

/** O que se sabe do OUTRO celular, fora do diário de eventos. */
export interface SinaisDoOutro {
  /** Até que `seq` ele já buscou. */
  recebido: number;
  /** Até que `seq` ele já viu com a conversa aberta. */
  lido: number;
  fazendo?: Fazendo;
}
export const FAZENDO = ["digitando", "gravando"] as const;
export type Fazendo = (typeof FAZENDO)[number];

/** O que muda e viaja na consulta. A config vai uma vez só, com a página. */
export type VisaoApresentacao = Pick<EstadoApresentacao, "seq" | "modulos" | "uso" | "zap">;

export type ResultadoEvento =
  | { ok: true; estado: EstadoApresentacao; repetido?: true }
  | { ok: false; motivo: MotivoRecusa };

/** Vale 12 horas: cobre um dia de visitas sem deixar link vivo de um dia para o outro. */
export const DURACAO_SESSAO_MS = 12 * 60 * 60 * 1000;
export const LIMITE_EVENTOS = 400;
/**
 * Teto do estado em bytes, conferido a cada evento: 400 mensagens de mil
 * letras passariam de 1 MB, e o documento do banco (com segredos e lista de
 * arquivos em volta) tem de ficar abaixo de 200 KB.
 */
export const MAX_ESTADO_BYTES = 190 * 1024;

/** Query param com o segredo do cliente na URL da demo. */
export const AP_QUERY_PARAM = "ap";
/** Query param do modo de um celular só (`?ap=…&um=1`). */
export const UM_CELULAR_QUERY_PARAM = "um";
/** Query param do dono olhando o próprio site, com o segredo do PAINEL (`?ap=…&ver=1`). */
export const VER_QUERY_PARAM = "ver";
/** Query param da miniatura de "A cara do seu site": qual das versões, parada e sem camada. */
export const CARA_QUERY_PARAM = "cara";

/** Funcionamento digitado no editor — só vale quando o lead não tem faixas reais. */
export interface FuncionamentoSimulacao {
  /** 0 = domingo … 6 = sábado. */
  dias: number[];
  /** "HH:MM" — `fecha` menor ou igual a `abre` cruza a meia-noite. */
  abre: string;
  fecha: string;
}

/**
 * Aba "Simulação" do editor (`LeadDemo.simulacao`). Tudo opcional: campo
 * ausente segue o padrão do nicho, e demo sem o campo inteiro já funciona.
 */
export interface SimulacaoDemo {
  modulos?: ModuloId[];
  /** Duração padrão do atendimento, em minutos. */
  duracaoMin?: number;
  profissionais?: string[];
  funcionamento?: FuncionamentoSimulacao;
  /** Quanto do preço é o sinal, em %. */
  sinalPct?: number;
  /** Quem confirma o horário. Ausente: o dono toca em Confirmar. */
  confirmacao?: ModoConfirmacao;
  /** O que se cobra pelo site. Ausente: o cliente escolhe, sinal ou tudo. */
  cobranca?: ModoCobranca;
  /** Ausente: Pix e cartão (Pix só onde se cobra em real). */
  metodos?: Metodo[];
  antecedenciaMin?: number;
  folgaMin?: number;
  /** Só `false` é gravado: não perguntar o nome de quem marca. */
  pedirNome?: false;
  /** A agenda começa sem os horários de exemplo. */
  agendaVazia?: true;
}
