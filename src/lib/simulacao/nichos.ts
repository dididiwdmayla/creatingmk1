import { normalizar } from "./atendente/texto";
import type { Vocabulario } from "./modulos/agendamento";
import type { Medida } from "./modulos/orcamento";
import type { FuncionamentoSimulacao, ModuloId, SimulacaoDemo } from "./tipos";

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
  /** Nenhum preço em lugar nenhum da sessão, nem que a demo o escreva. */
  semPreco?: true;
  /** Pedir nota depois do atendimento não cabe nesta profissão. */
  semAvaliacao?: true;
  /** Cada item é um só: vende e sai. "Meu site" deixa marcar como vendido. */
  catalogo?: true;
  /** O que o orçamento mede. */
  medida: Medida;
}

const COMERCIAL: FuncionamentoSimulacao = { dias: [1, 2, 3, 4, 5, 6], abre: "09:00", fecha: "18:00" };
const ESCRITORIO: FuncionamentoSimulacao = { dias: [1, 2, 3, 4, 5], abre: "09:00", fecha: "18:00" };

export const PADRAO: PadraoNicho = {
  modulos: ["conversa", "agendamento", "pagamento", "tempo"],
  proibidos: [],
  vocabulario: "horario",
  duracaoMin: 60,
  funcionamento: COMERCIAL,
  medida: "tamanho",
};

const AGENDA: ModuloId[] = PADRAO.modulos;
/** Orçamento primeiro; o valor combinado é que vira sinal. */
const ORCAMENTO: ModuloId[] = ["orcamento", "conversa", "agendamento", "pagamento", "tempo"];

/** O preço ali é o do imóvel ou do carro: negocia-se, e 30% disso não é sinal de visita. */
const A_VENDA: Partial<PadraoNicho> = {
  modulos: ["proposta", "agendamento", "conversa", "tempo"],
  catalogo: true,
};

/** Profissão que atende por assunto: nenhum preço, nenhuma cobrança, nenhuma promessa. */
const POR_ASSUNTO: Partial<PadraoNicho> = {
  modulos: ["triagem", "agendamento", "conversa", "tempo"],
  proibidos: ["pagamento", "pedido", "proposta", "orcamento"],
  semPreco: true,
  vocabulario: "consulta",
  funcionamento: ESCRITORIO,
};

const OBRA: Partial<PadraoNicho> = {
  modulos: ORCAMENTO,
  medida: "lugar",
  vocabulario: "visita",
  funcionamento: { ...COMERCIAL, abre: "08:00" },
};

/**
 * O MAPA, um só. Skin nova de um nicho listado já nasce com o módulo certo;
 * nicho que não está aqui cai em PADRAO. A chave não tem acento nem caixa.
 */
const POR_NICHO: Record<string, Partial<PadraoNicho>> = {
  barbearia: { duracaoMin: 30, funcionamento: { ...COMERCIAL, fecha: "19:00" } },
  tatuagem: {
    modulos: ["conversa", "agendamento", "orcamento", "pagamento", "tempo"],
    funcionamento: { dias: [2, 3, 4, 5, 6], abre: "10:00", fecha: "19:00" },
  },
  petshop: { modulos: AGENDA },
  estetica: { modulos: AGENDA },
  salao: { modulos: AGENDA, funcionamento: { ...COMERCIAL, fecha: "19:00" } },
  academia: { modulos: AGENDA, funcionamento: { ...COMERCIAL, abre: "06:00", fecha: "22:00" } },
  personal: { modulos: AGENDA, funcionamento: { ...COMERCIAL, abre: "06:00", fecha: "21:00" } },
  lancheria: {
    modulos: ["pedido", "conversa", "pagamento"],
    cardapio: true,
    vocabulario: "retirada",
    duracaoMin: 30,
    funcionamento: { dias: [0, 2, 3, 4, 5, 6], abre: "18:00", fecha: "23:30" },
  },
  imobiliaria: { ...A_VENDA, vocabulario: "visita" },
  multimarcas: { ...A_VENDA, vocabulario: "testdrive" },
  "estetica automotiva": { modulos: ORCAMENTO, medida: "carro" },
  construcao: OBRA,
  eletricista: OBRA,
  advocacia: { ...POR_ASSUNTO, semAvaliacao: true },
  psicologia: { ...POR_ASSUNTO, semAvaliacao: true },
  contabilidade: POR_ASSUNTO,
};

export const NICHOS_MAPEADOS = Object.keys(POR_NICHO);

export function padraoDoNicho(nicho: string): PadraoNicho {
  const chave = normalizar(nicho);
  return { ...PADRAO, ...(Object.hasOwn(POR_NICHO, chave) ? POR_NICHO[chave] : undefined) };
}

/** Os módulos que esta demo pede, sem os que a profissão não aceita. */
export function modulosDaDemo(nicho: string, simulacao?: Pick<SimulacaoDemo, "modulos">): ModuloId[] {
  const padrao = padraoDoNicho(nicho);
  const pedidos = simulacao?.modulos?.length ? simulacao.modulos : padrao.modulos;
  return pedidos.filter((m) => !padrao.proibidos.includes(m));
}
