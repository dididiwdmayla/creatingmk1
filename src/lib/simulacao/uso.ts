import { MODULOS_IDS, type EventoSimulacao, type RecursoId, type UsoDaSessao } from "./tipos";

/**
 * O USO da apresentação: quando começou, quando foi o último toque e quantos
 * toques cada recurso levou. É o que o resumo mostra e o que a ficha do lead
 * guarda. Toque = evento aceito, de qualquer um dos dois celulares.
 */
export const RECURSOS: readonly RecursoId[] = [...MODULOS_IDS, "zap"];

/** Como o Radar chama cada um (a ficha e a /config são em português). */
export const NOMES_RECURSOS: Record<RecursoId, string> = {
  conversa: "Mensagens com atendente automático",
  agendamento: "Agendamento",
  pedido: "Pedido com cozinha",
  proposta: "Proposta de valor",
  triagem: "Triagem em três toques",
  orcamento: "Orçamento com foto",
  pagamento: "Pagamento",
  tempo: "Lembrete e o dia seguinte",
  site: "Mudar o site ao vivo",
  zap: "WhatsApp de verdade",
};

export function contarToque(
  uso: UsoDaSessao | undefined,
  { modulo, tipo, via, em }: Pick<EventoSimulacao, "modulo" | "tipo" | "via" | "em">,
): UsoDaSessao | undefined {
  // A tela conclui o pagamento sozinha: não é o dedo de ninguém.
  if (modulo === "pagamento" && tipo === "concluir") return uso;
  const recurso = via === "zap" || tipo === "zapAberto" ? "zap" : (modulo as RecursoId);
  return {
    ...uso,
    de: uso?.de ?? em,
    ate: Math.max(uso?.ate ?? em, em),
    toques: { ...uso?.toques, [recurso]: (uso?.toques[recurso] ?? 0) + 1 },
  };
}

export function totalDeToques({ toques }: Pick<UsoDaSessao, "toques">): number {
  return Object.values(toques).reduce((soma, n) => soma + n, 0);
}

/** Do mais tocado ao menos; empate na ordem dos módulos. */
export function recursosPorAtencao({ toques }: Pick<UsoDaSessao, "toques">): { id: RecursoId; toques: number }[] {
  return RECURSOS.flatMap((id) => (toques[id] ? [{ id, toques: toques[id] }] : [])).sort(
    (a, b) => b.toques - a.toques,
  );
}
