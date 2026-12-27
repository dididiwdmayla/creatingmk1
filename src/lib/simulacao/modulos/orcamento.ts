import { situacaoDoHorario, vagaEm } from "../agenda";
import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa } from "../tipos";
import type { ItemAgenda } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";
import { nomeDigitado } from "../nome";
import { indiceDe, inteiro, recusa, soTemChaves } from "./dados";

/**
 * O ORÇAMENTO: tamanho, serviços e uma foto de um lado; valor e horário do
 * outro. Aceito, vira horário confirmado na agenda (ver ./ligacoes.ts), com o
 * valor combinado no lugar do preço de tabela.
 */

/** O que se mede: o porte do carro, o tamanho da arte ou o do lugar. */
export const MEDIDAS = ["carro", "tamanho", "lugar"] as const;
export type Medida = (typeof MEDIDAS)[number];
export const PORTES = [0, 1, 2] as const;
export type Porte = (typeof PORTES)[number];

export interface ConfigOrcamento {
  idioma: string;
  moeda: string;
  medida: Medida;
}

export interface Orcamento {
  /** Id do evento que o criou. */
  id: string;
  /** Índices em `ConfigAgendamento.itens`. */
  servicos: number[];
  porte: Porte;
  /** Id do arquivo na rota própria; o conteúdo nunca passa por aqui. */
  foto?: string;
  status: "pedido" | "respondido" | "aceito" | "recusado";
  valorCent?: number;
  /** Minuto local oferecido (ver ../agenda.ts). */
  inicio?: number;
  /** Id do horário que nasceu quando o cliente aceitou. */
  agendamento?: string;
  em: number;
  cliente?: string;
}

export interface EstadoOrcamento {
  orcamentos: Orcamento[];
}

export const MAX_SERVICOS = 6;
const MAX_CENT = 1_000_000_00;
const ARQUIVO = /^[a-z0-9]{12,40}$/;
/** Quanto o porte costuma pesar: é só de onde o painel parte, e ele muda. */
const PESO_DO_PORTE = [1, 1.25, 1.5];
const SEM_TABELA_CENT = 300_00;

/** O valor que o painel vê ao abrir: a tabela da demo, pesada pelo porte. */
export function valorSugerido({ servicos, porte }: Pick<Orcamento, "servicos" | "porte">, itens: readonly ItemAgenda[]) {
  const tabela = servicos.reduce((t, i) => t + (itens[i]?.valorCent ?? 0), 0) || SEM_TABELA_CENT;
  return Math.max(10_00, Math.round((tabela * PESO_DO_PORTE[porte]) / 10_00) * 10_00);
}

type Resultado = { ok: true; estado: EstadoOrcamento } | { ok: false; motivo: MotivoRecusa };

function pedir({ orcamentos }: EstadoOrcamento, { id, em, dados }: EventoSimulacao, itens: readonly ItemAgenda[]): Resultado {
  const { servicos, porte, foto } = dados;
  const cliente = nomeDigitado(dados.nome);
  if (cliente === null || !soTemChaves(dados, ["servicos", "porte", "foto", "nome"]) || !Array.isArray(servicos)) return recusa("invalido");
  const unicos = new Set(servicos).size === servicos.length && inteiro(servicos.length, 1, MAX_SERVICOS);
  if (!unicos || !servicos.every((s) => indiceDe(s, itens.length) && !itens[s].vendido) || !indiceDe(porte, PORTES.length)) {
    return recusa("invalido");
  }
  if (foto !== undefined && (typeof foto !== "string" || !ARQUIVO.test(foto))) return recusa("invalido");
  const novo: Orcamento = {
    id,
    servicos: servicos as number[],
    porte: porte as Porte,
    ...(foto !== undefined && { foto }),
    status: "pedido",
    em,
    ...(cliente && { cliente }),
  };
  return { ok: true, estado: { orcamentos: [...orcamentos, novo] } };
}

function mudar(
  { orcamentos }: EstadoOrcamento,
  { id, tipo, em, dados }: EventoSimulacao,
  { config, modulos }: EstadoApresentacao,
): Resultado {
  const alvo = orcamentos.find((o) => o.id === dados.id);
  const agenda = config.agendamento;
  const lista = modulos.agendamento?.lista;
  if (!alvo || !agenda || !lista) return recusa("invalido");
  if (alvo.status === "aceito" || alvo.status === "recusado") return recusa("mudou");
  const trocar = (novo: Partial<Orcamento>): Resultado => ({
    ok: true,
    estado: { orcamentos: orcamentos.map((o) => (o === alvo ? { ...o, ...novo } : o)) },
  });
  /** O horário ainda serve? A mesma conta da agenda, no instante do toque. */
  const horario = (inicio: number) => {
    const situacao = situacaoDoHorario(agenda, inicio, em);
    if (situacao !== "ok") return situacao;
    return vagaEm(agenda, lista, inicio, {}) === undefined ? "ocupado" : undefined;
  };

  if (tipo === "recusar") return soTemChaves(dados, ["id"]) ? trocar({ status: "recusado" }) : recusa("invalido");
  if (tipo === "responder") {
    const { valorCent, inicio } = dados;
    if (!soTemChaves(dados, ["id", "valorCent", "inicio"])) return recusa("invalido");
    if (!inteiro(valorCent, 1, MAX_CENT) || !Number.isInteger(inicio)) return recusa("invalido");
    const problema = horario(inicio as number);
    return problema ? recusa(problema) : trocar({ status: "respondido", valorCent, inicio: inicio as number });
  }
  // Aceitar vale pelo que estava na tela: valor e horário voltam no evento.
  if (!soTemChaves(dados, ["id", "valorCent", "inicio"])) return recusa("invalido");
  if (alvo.status !== "respondido" || alvo.valorCent !== dados.valorCent || alvo.inicio !== dados.inicio) {
    return recusa("mudou");
  }
  const problema = horario(alvo.inicio!);
  return problema ? recusa(problema) : trocar({ status: "aceito", agendamento: id });
}

export const orcamento: ModuloSimulacao<ConfigOrcamento, EstadoOrcamento> = {
  eventos: {
    pedir: ["cliente"],
    responder: ["painel"],
    aceitar: ["cliente"],
    recusar: ["cliente", "painel"],
  },
  iniciar: () => ({ orcamentos: [] }),
  aplicar: (_config, estado, evento, sessao) =>
    evento.tipo === "pedir"
      ? pedir(estado, evento, sessao.config.agendamento?.itens ?? [])
      : mudar(estado, evento, sessao),
};
