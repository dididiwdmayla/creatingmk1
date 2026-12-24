import type { ModoCobranca } from "../ajustes";
import { agoraDaSessao } from "../relogio";
import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa } from "../tipos";
import { nomeDoHorario, ocupaHorario, valorDoHorario, type Agendamento } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";
import { soTemChaves } from "./dados";

/**
 * PAGAMENTO DE DEMONSTRAÇÃO — só estados. Nenhum dinheiro se move, nenhum
 * banco é chamado, nada aqui tem formato de cobrança de verdade. O QR (na
 * tela) leva a uma página do próprio Radar, e o cartão é um desenho.
 */

export const METODOS = ["pix", "cartao"] as const;
export type Metodo = (typeof METODOS)[number];
export const TIPOS_COBRANCA = ["sinal", "total"] as const;
export type TipoCobranca = (typeof TIPOS_COBRANCA)[number];

export interface ConfigPagamento {
  /** Quanto do preço é o sinal, em %. */
  percentual: number;
  metodos: Metodo[];
  /** Todos os que valem neste país; `metodos` é o que está ligado. */
  possiveis?: Metodo[];
  /** Ausente: o cliente escolhe entre o sinal e o valor inteiro. */
  cobranca?: ModoCobranca;
  /** O dono desligou a cobrança pelo site, ao vivo. */
  desligado?: true;
  idioma: string;
  moeda: string;
  /** Quem recebe, só para escrever na tela. */
  negocio: string;
}

export interface Cobranca {
  /** Id do evento que a criou: é também a parte secreta do endereço do QR. */
  id: string;
  /** O que está sendo pago: o id de um horário ou de um pedido. */
  agendamento: string;
  tipo: TipoCobranca;
  /** `local`: pagou no balcão, e o dono deu baixa. */
  metodo: Metodo | "local";
  valorCent: number;
  status: "aguardando" | "processando" | "aprovado" | "recusado";
  em: number;
  venceEm: number;
  /** Quando entrou em processamento ou foi aprovada. */
  mudouEm?: number;
}

export type SituacaoCobranca = Cobranca["status"] | "vencido";

export interface EstadoPagamento {
  cobrancas: Cobranca[];
}

export const SINAL_PADRAO_PCT = 30;
export const SINAL_LIMITES = { min: 5, max: 100 };
export const VALIDADE_COBRANCA_MS = 5 * 60_000;
/** Quanto a tela fica em "Processando" antes de aprovar. */
export const PROCESSAMENTO_MS = 1_400;

/** "Vencido" é uma conta com o relógio, nunca um estado guardado. */
export function situacaoCobranca(cobranca: Cobranca, agora: number): SituacaoCobranca {
  return cobranca.status === "aguardando" && agora >= cobranca.venceEm ? "vencido" : cobranca.status;
}

export function valorDaCobranca(valorCent: number, tipo: TipoCobranca, percentual: number): number {
  return tipo === "total" ? valorCent : Math.max(1, Math.round((valorCent * percentual) / 100));
}

export interface AlvoDaCobranca {
  id: string;
  /** O nome que a tela de pagamento mostra: o serviço, ou os itens do pedido. */
  nome: string;
  valorCent: number;
  /** Pedido se paga inteiro; sinal é de quem reserva um horário. */
  tipos: readonly TipoCobranca[];
  /** Só no horário: quando é. */
  inicio?: number;
}

/** Sinal, inteiro, ou os dois para o cliente escolher. */
export function tiposDeCobranca({ cobranca }: Pick<ConfigPagamento, "cobranca">): readonly TipoCobranca[] {
  return cobranca === "sinal" || cobranca === "total" ? [cobranca] : TIPOS_COBRANCA;
}

/** O que dá para cobrar com este id. Exemplo, recusado e sem preço não entram. */
export function alvoDaCobranca(
  { config, modulos }: Pick<EstadoApresentacao, "config" | "modulos">,
  id: unknown,
): AlvoDaCobranca | undefined {
  const horario = modulos.agendamento?.lista.find((a) => a.id === id);
  if (horario) {
    const valorCent = config.agendamento && valorDoHorario(config.agendamento, horario);
    if (!valorCent || horario.exemplo || !ocupaHorario(horario)) return undefined;
    return { id: horario.id, nome: nomeDoHorario(config.agendamento!, horario), valorCent, tipos: tiposDeCobranca(config.pagamento ?? {}), inicio: horario.inicio };
  }
  const pedido = modulos.pedido?.pedidos.find((p) => p.id === id);
  if (!pedido || pedido.status === "recusado") return undefined;
  const nome = pedido.linhas.map((l) => `${l.qtd}× ${l.nome}`).join(", ");
  return { id: pedido.id, nome, valorCent: pedido.totalCent, tipos: ["total"] };
}

/** Quanto falta para garantir este horário; `undefined` = não há o que cobrar. */
export function valorDoSinal(
  { config }: Pick<EstadoApresentacao, "config">,
  agendamento: Pick<Agendamento, "item" | "valorCent" | "exemplo">,
): number | undefined {
  const valor = config.agendamento && valorDoHorario(config.agendamento, agendamento);
  if (!config.pagamento || config.pagamento.desligado || !valor || agendamento.exemplo) return undefined;
  return valorDaCobranca(valor, tiposDeCobranca(config.pagamento)[0], config.pagamento.percentual);
}

export interface ContaDoHorario {
  valorCent: number;
  pagoCent: number;
  faltaCent: number;
}

/**
 * Quanto vale, quanto já entrou e quanto falta. Sem preço não há conta, e em
 * carro e imóvel o preço é o da compra, não o da visita: ninguém o recebe no
 * balcão no dia do test-drive.
 */
export function contaDoHorario(
  { config, modulos }: Pick<EstadoApresentacao, "config" | "modulos">,
  agendamento: Pick<Agendamento, "id" | "item" | "valorCent">,
): ContaDoHorario | undefined {
  const valorCent = config.agendamento && valorDoHorario(config.agendamento, agendamento);
  if (!valorCent || config.site?.catalogo) return undefined;
  const pagoCent = (modulos.pagamento?.cobrancas ?? [])
    .filter((c) => c.agendamento === agendamento.id && c.status === "aprovado")
    .reduce((soma, c) => soma + c.valorCent, 0);
  return { valorCent, pagoCent, faltaCent: Math.max(0, valorCent - pagoCent) };
}

export function cobrancaAprovada(
  { modulos }: Pick<EstadoApresentacao, "modulos">,
  agendamento: string,
): Cobranca | undefined {
  return modulos.pagamento?.cobrancas.find(
    (c) => c.agendamento === agendamento && c.status === "aprovado",
  );
}

/** Há alguém no meio de um pagamento? `agora` é a hora real. */
export function cobrancaAberta(estado: EstadoApresentacao, agora: number): boolean {
  const naSessao = agoraDaSessao(estado, agora);
  return !!estado.modulos.pagamento?.cobrancas.some((c) =>
    ["aguardando", "processando"].includes(situacaoCobranca(c, naSessao)),
  );
}

type Resultado = { ok: true; estado: EstadoPagamento } | { ok: false; motivo: MotivoRecusa };
const recusa = (motivo: MotivoRecusa): Resultado => ({ ok: false, motivo });

function cobrar(
  config: ConfigPagamento,
  { cobrancas }: EstadoPagamento,
  { id, em, dados }: EventoSimulacao,
  sessao: EstadoApresentacao,
): Resultado {
  const { agendamento, tipo, metodo } = dados;
  if (Object.keys(dados).some((c) => !["agendamento", "tipo", "metodo"].includes(c))) return recusa("invalido");
  if (config.desligado) return recusa("invalido");
  const alvo = alvoDaCobranca(sessao, agendamento);
  if (!alvo?.tipos.some((t) => t === tipo) || !config.metodos.some((m) => m === metodo)) {
    return recusa("invalido");
  }
  if (cobrancaAprovada(sessao, alvo.id)) return recusa("invalido");
  return {
    ok: true,
    estado: {
      cobrancas: [
        // Uma cobrança aberta por alvo: trocar de Pix para cartão, ou
        // tentar de novo, aposenta a anterior (e o QR dela).
        ...cobrancas.filter((c) => c.agendamento !== alvo.id),
        {
          id,
          agendamento: alvo.id,
          tipo: tipo as TipoCobranca,
          metodo: metodo as Metodo,
          valorCent: valorDaCobranca(alvo.valorCent, tipo as TipoCobranca, config.percentual),
          status: "aguardando",
          em,
          venceEm: em + VALIDADE_COBRANCA_MS,
        },
      ],
    },
  };
}

/** O dono recebeu no balcão o que faltava. */
function receber(
  { cobrancas }: EstadoPagamento,
  { id, em, dados }: EventoSimulacao,
  sessao: EstadoApresentacao,
): Resultado {
  const horario = sessao.modulos.agendamento?.lista.find((a) => a.id === dados.agendamento);
  if (!horario || !soTemChaves(dados, ["agendamento"]) || horario.exemplo || !ocupaHorario(horario)) return recusa("invalido");
  const conta = contaDoHorario(sessao, horario);
  if (!conta || conta.faltaCent === 0) return recusa("invalido");
  return {
    ok: true,
    estado: {
      cobrancas: [
        // O que estava aberto no celular do cliente perde o sentido.
        ...cobrancas.filter((c) => c.agendamento !== horario.id || c.status === "aprovado"),
        {
          id,
          agendamento: horario.id,
          tipo: "total",
          metodo: "local",
          valorCent: conta.faltaCent,
          status: "aprovado",
          em,
          venceEm: em,
          mudouEm: em,
        },
      ],
    },
  };
}

function mudar({ cobrancas }: EstadoPagamento, { tipo, em, dados }: EventoSimulacao): Resultado {
  const alvo = cobrancas.find((c) => c.id === dados.id);
  if (!alvo || Object.keys(dados).length > 1) return recusa("invalido");
  const situacao = situacaoCobranca(alvo, em);
  const para = (status: Cobranca["status"]): Resultado => ({
    ok: true,
    estado: { cobrancas: cobrancas.map((c) => (c.id === alvo.id ? { ...c, status, mudouEm: em } : c)) },
  });
  if (situacao === "vencido") return recusa("passou");
  if (tipo === "pagar") return situacao === "aguardando" ? para("processando") : recusa("invalido");
  if (tipo === "concluir") return situacao === "processando" ? para("aprovado") : recusa("invalido");
  return situacao === "aguardando" || situacao === "processando" ? para("recusado") : recusa("invalido");
}

export const pagamento: ModuloSimulacao<ConfigPagamento, EstadoPagamento> = {
  eventos: {
    cobrar: ["cliente"],
    pagar: ["cliente"],
    // Quem viu "Processando" primeiro conclui: se o celular que pagou fechar
    // a página, os outros dois não ficam presos.
    concluir: ["cliente", "painel"],
    recusar: ["painel"],
    receber: ["painel"],
  },
  iniciar: () => ({ cobrancas: [] }),
  aplicar: (config, estado, evento, sessao) =>
    evento.tipo === "cobrar"
      ? cobrar(config, estado, evento, sessao)
      : evento.tipo === "receber"
        ? receber(estado, evento, sessao)
        : mudar(estado, evento),
};
