import { MODOS_AGENDA, type ModoAgenda } from "@/lib/demos/agendaPor";

import { inteiro, soTemChaves, umDe } from "./modulos/dados";
import { METODOS, SINAL_LIMITES, type Metodo } from "./modulos/pagamento";
import type { ConfigSessao } from "./tipos";

/**
 * COMO O NEGÓCIO TRABALHA: as escolhas que o dono faria na primeira semana
 * de uso. A aba "Simulação" do editor diz como a apresentação começa; a aba
 * "Ajustes" do painel muda no meio dela, e o celular do cliente acompanha.
 * As duas usam estes mesmos valores, conferidos por este mesmo arquivo.
 */

/**
 * Quem confirma o horário.
 * `dono`: o pedido espera alguém tocar em Confirmar.
 * `hora`: já entra confirmado.
 * `pago`: confirma sozinho quando o pagamento entra.
 */
export const CONFIRMACOES = ["dono", "hora", "pago"] as const;
export type ModoConfirmacao = (typeof CONFIRMACOES)[number];

/** O que se cobra pelo site ao marcar. `nada` só existe ao vivo, no painel. */
export const COBRANCAS = ["escolhe", "sinal", "total"] as const;
export type ModoCobranca = (typeof COBRANCAS)[number];

/** Com quanto tempo de antecedência o cliente pode marcar, em minutos. */
export const ANTECEDENCIAS = [0, 60, 120, 240, 1_440] as const;
/** Respiro entre um atendimento e o próximo, em minutos. */
export const FOLGAS = [0, 5, 10, 15, 30] as const;

export interface Ajustes {
  confirmacao?: ModoConfirmacao;
  cobranca?: ModoCobranca | "nada";
  sinalPct?: number;
  metodos?: Metodo[];
  antecedenciaMin?: number;
  /** Como o cliente agenda: muda os botões do site no outro celular. */
  agendaPor?: ModoAgenda;
}

const umNumeroDe = (valor: unknown, opcoes: readonly number[]) => opcoes.find((o) => o === valor);

export const antecedenciaValida = (valor: unknown) => umNumeroDe(valor, ANTECEDENCIAS);
export const folgaValida = (valor: unknown) => umNumeroDe(valor, FOLGAS);

/** Pix, cartão, ou os dois; sempre na ordem da casa, nunca vazio nem repetido. */
export function metodosValidos(valor: unknown): Metodo[] | undefined {
  if (!Array.isArray(valor) || valor.length === 0) return undefined;
  const certos = METODOS.filter((m) => valor.includes(m));
  return certos.length === valor.length ? certos : undefined;
}

/** O que o painel mandou mudar, ou `undefined` se algo ali não vale. */
export function lerAjustes(dados: Record<string, unknown>, config: ConfigSessao): Ajustes | undefined {
  if (!soTemChaves(dados, ["confirmacao", "cobranca", "sinalPct", "metodos", "antecedenciaMin", "agendaPor"])) return undefined;
  const { pagamento } = config;
  const novo: Ajustes = {};
  if (dados.confirmacao !== undefined) {
    const modo = umDe(dados.confirmacao, CONFIRMACOES);
    // Sem pagamento na apresentação, "confirma quando pagar" nunca confirmaria.
    if (!modo || (modo === "pago" && !pagamento)) return undefined;
    novo.confirmacao = modo;
  }
  if (dados.cobranca !== undefined) {
    const modo = umDe(dados.cobranca, [...COBRANCAS, "nada"] as const);
    if (!modo || !pagamento) return undefined;
    novo.cobranca = modo;
  }
  if (dados.sinalPct !== undefined) {
    if (!pagamento || !inteiro(dados.sinalPct, SINAL_LIMITES.min, SINAL_LIMITES.max)) return undefined;
    novo.sinalPct = dados.sinalPct;
  }
  if (dados.metodos !== undefined) {
    const metodos = metodosValidos(dados.metodos);
    if (!metodos || !pagamento) return undefined;
    // Pix fora do Brasil não existe: só vale o que a sessão já podia oferecer.
    if (metodos.some((m) => !(pagamento.possiveis ?? pagamento.metodos).includes(m))) return undefined;
    novo.metodos = metodos;
  }
  if (dados.antecedenciaMin !== undefined) {
    const minutos = antecedenciaValida(dados.antecedenciaMin);
    if (minutos === undefined) return undefined;
    novo.antecedenciaMin = minutos;
  }
  if (dados.agendaPor !== undefined) {
    const modo = umDe(dados.agendaPor, MODOS_AGENDA);
    if (!modo) return undefined;
    novo.agendaPor = modo;
  }
  return Object.keys(novo).length > 0 ? novo : undefined;
}

/** A configuração da sessão com o que o dono mudou por cima. */
export function comAjustes(config: ConfigSessao, ajustes: Ajustes | undefined): ConfigSessao {
  if (!ajustes) return config;
  const { confirmacao, cobranca, sinalPct, metodos, antecedenciaMin, agendaPor } = ajustes;
  // O canal vale em todo ramo; o resto é de quem tem agenda.
  const comCanal = agendaPor ? { ...config, agendaPor } : config;
  if (!config.agendamento) return comCanal;
  const { pagamento } = config;
  return {
    ...comCanal,
    agendamento: {
      ...config.agendamento,
      ...(confirmacao && { confirmacao }),
      ...(antecedenciaMin !== undefined && { antecedenciaMin }),
    },
    ...(pagamento && {
      pagamento: {
        ...pagamento,
        ...(cobranca === "nada" ? { desligado: true as const } : cobranca && { cobranca, desligado: undefined }),
        ...(sinalPct !== undefined && { percentual: sinalPct }),
        ...(metodos && { metodos }),
      },
    }),
  };
}
