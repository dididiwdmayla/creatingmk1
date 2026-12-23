import { ocupaHorario } from "./modulos/agendamento";
import { resolvidoSemNinguem } from "./modulos/conversa";
import { naMesa } from "./modulos/proposta";
import { recursosPorAtencao, RECURSOS } from "./uso";
import type { EstadoApresentacao, RecursoId } from "./tipos";

/** "Ver o que aconteceu": tirado do estado da sessão, sem guardar nada a mais. */
export interface ResumoDaSessao {
  /** Só o que entrou NESTA apresentação: os exemplos da agenda não contam. */
  agendamentos: number;
  pedidos: number;
  propostas: number;
  orcamentos: number;
  fichas: number;
  /** Conversas em que ninguém da equipe precisou digitar. */
  semDigitar: number;
  /** Soma do que ficou de pé. Zero onde a demo não tem preço. */
  valorCent: number;
  /** Do primeiro ao último toque. */
  duracaoMs: number;
  /** Os recursos que alguém usou, na ordem em que o painel os mostra. */
  vistos: RecursoId[];
}

export function resumoDaSessao({ config, modulos, uso }: EstadoApresentacao): ResumoDaSessao {
  const agendados = (modulos.agendamento?.lista ?? []).filter((a) => !a.exemplo && ocupaHorario(a));
  const pedidos = (modulos.pedido?.pedidos ?? []).filter((p) => p.status !== "recusado");
  const propostas = modulos.proposta?.negociacoes ?? [];
  const itens = config.agendamento?.itens ?? [];

  // Visitar um imóvel não vale o preço dele: no catálogo só a proposta aceita conta.
  const precoDe = (item: number) => (config.site?.catalogo ? 0 : (itens[item]?.valorCent ?? 0));
  const valores = [
    ...agendados.map((a) => a.valorCent ?? precoDe(a.item)),
    ...pedidos.map((p) => p.totalCent),
    ...propostas.filter((n) => n.status === "aceita").map((n) => naMesa(n).valorCent),
  ];

  const usados = new Set(uso ? recursosPorAtencao(uso).map((r) => r.id) : []);
  // Marcado pela conversa ou por um orçamento também é agenda em uso.
  if (agendados.length > 0) usados.add("agendamento");

  return {
    agendamentos: agendados.length,
    pedidos: pedidos.length,
    propostas: propostas.length,
    orcamentos: modulos.orcamento?.orcamentos.length ?? 0,
    fichas: modulos.triagem?.fichas.length ?? 0,
    semDigitar: modulos.conversa && resolvidoSemNinguem(modulos.conversa) ? 1 : 0,
    valorCent: valores.reduce((soma, v) => soma + v, 0),
    duracaoMs: uso ? uso.ate - uso.de : 0,
    vistos: RECURSOS.filter((id) => usados.has(id)),
  };
}

/** "8 min", "1 h 05 min". Nunca zero: quem está lendo gastou algum tempo. */
export function duracaoEmTexto(ms: number): string {
  const minutos = Math.max(1, Math.round(ms / 60_000));
  const horas = Math.floor(minutos / 60);
  return horas > 0 ? `${horas} h ${String(minutos % 60).padStart(2, "0")} min` : `${minutos} min`;
}
