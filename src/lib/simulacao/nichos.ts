import type { Vocabulario } from "./modulos/agendamento";
import type { FuncionamentoSimulacao, ModuloId } from "./tipos";

/**
 * O PADRÃO POR NICHO: que módulo os botões do site abrem, como o nicho chama
 * o que está marcando, quanto dura e que horas atende. A chave é o `nicho`
 * da skin. Nicho sem entrada (skin nova) usa PADRAO — já funciona, só com
 * as palavras mais neutras.
 */
export interface PadraoNicho {
  /** O primeiro é o principal. */
  modulos: ModuloId[];
  /** Não entram nem quando ligados no editor. */
  proibidos: ModuloId[];
  vocabulario: Vocabulario;
  duracaoMin: number;
  funcionamento: FuncionamentoSimulacao;
  /** O cardápio inclui o que está nas seções do site, não só nos serviços. */
  cardapio?: true;
}

const COMERCIAL: FuncionamentoSimulacao = { dias: [1, 2, 3, 4, 5, 6], abre: "09:00", fecha: "18:00" };
const ESCRITORIO: FuncionamentoSimulacao = { dias: [1, 2, 3, 4, 5], abre: "09:00", fecha: "18:00" };

export const PADRAO: PadraoNicho = {
  modulos: ["conversa", "agendamento", "pagamento", "tempo"],
  proibidos: [],
  vocabulario: "horario",
  duracaoMin: 60,
  funcionamento: COMERCIAL,
};

/** O preço ali é o do imóvel ou do carro: 30% disso não é sinal de visita. */
const SEM_PAGAMENTO: ModuloId[] = ["conversa", "agendamento", "tempo"];

const POR_NICHO: Record<string, Partial<PadraoNicho>> = {
  barbearia: { duracaoMin: 30, funcionamento: { ...COMERCIAL, fecha: "19:00" } },
  tatuagem: { funcionamento: { dias: [2, 3, 4, 5, 6], abre: "10:00", fecha: "19:00" } },
  lancheria: {
    modulos: ["pedido", "conversa", "pagamento"],
    cardapio: true,
    vocabulario: "retirada",
    duracaoMin: 30,
    funcionamento: { dias: [0, 2, 3, 4, 5, 6], abre: "18:00", fecha: "23:30" },
  },
  imobiliaria: { modulos: SEM_PAGAMENTO, vocabulario: "visita" },
  multimarcas: { modulos: SEM_PAGAMENTO, vocabulario: "visita" },
  advocacia: { modulos: SEM_PAGAMENTO, vocabulario: "consulta", funcionamento: ESCRITORIO, proibidos: ["pagamento"] },
};

export function padraoDoNicho(nicho: string): PadraoNicho {
  return { ...PADRAO, ...(Object.hasOwn(POR_NICHO, nicho) ? POR_NICHO[nicho] : undefined) };
}
