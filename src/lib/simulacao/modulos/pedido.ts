import { nomeDigitado } from "../nome";
import { textoSeguro } from "../texto";
import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa } from "../tipos";
import type { ItemAgenda } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";

/**
 * O PEDIDO da lanchonete — o cliente monta, a cozinha anda com ele. O preço
 * de cada item é sempre o da demo, somado aqui: o aparelho não manda total.
 */

export interface ConfigPedido {
  idioma: string;
  moeda: string;
}

export const MODOS_PEDIDO = ["entrega", "retirada"] as const;
export type ModoPedido = (typeof MODOS_PEDIDO)[number];

export type StatusPedido = "recebido" | "preparo" | "saiu" | "pronto" | "entregue" | "recusado";

export interface LinhaPedido {
  /** Índice em `ConfigAgendamento.itens`; ausente no lanche que a pessoa montou no site. */
  item?: number;
  nome: string;
  valorCent: number;
  qtd: number;
  /** "+ bacon": o que o carrinho da skin escreveu embaixo do item. */
  obs?: string;
}

export interface Pedido {
  /** Id do evento que o criou. */
  id: string;
  /** "Pedido 3": curto, para falar em voz alta na cozinha. */
  numero: number;
  linhas: LinhaPedido[];
  modo: ModoPedido;
  totalCent: number;
  status: StatusPedido;
  em: number;
  mudouEm: number;
  /** O nome de quem pediu, quando disse. */
  cliente?: string;
}

export interface EstadoPedido {
  pedidos: Pedido[];
  /** "Cozinha cheia": nada novo entra, e o site avisa. */
  pausado?: true;
}

export const MAX_LINHAS = 20;
export const MAX_QTD = 20;
const MAX_NOME = 80;
const MAX_OBS = 120;
const MAX_CENT = 10_000_00;

/** Por onde este pedido passa, do começo ao fim. */
export function etapasDo({ modo }: Pick<Pedido, "modo">): StatusPedido[] {
  return ["recebido", "preparo", modo === "entrega" ? "saiu" : "pronto", "entregue"];
}

export function proximaEtapa(pedido: Pick<Pedido, "modo" | "status">): StatusPedido | undefined {
  const etapas = etapasDo(pedido);
  const i = etapas.indexOf(pedido.status);
  return i < 0 ? undefined : etapas[i + 1];
}

export function pedidoVivo({ status }: Pick<Pedido, "status">): boolean {
  return status !== "recusado" && status !== "entregue";
}

/** O que dá para pedir: só o que tem preço na demo e não foi vendido. */
export function pedivel(item: ItemAgenda | undefined): item is ItemAgenda & { valorCent: number } {
  return !!item?.valorCent && !item.vendido;
}

type Resultado = { ok: true; estado: EstadoPedido } | { ok: false; motivo: MotivoRecusa };
const recusa = (motivo: MotivoRecusa): Resultado => ({ ok: false, motivo });

function inteiro(valor: unknown, min: number, max: number): valor is number {
  return Number.isInteger(valor) && (valor as number) >= min && (valor as number) <= max;
}

/** Uma linha do aparelho: `{ item, qtd }`, ou o lanche montado com nome e valor. */
function lerLinha(crua: unknown, itens: readonly ItemAgenda[]): LinhaPedido | undefined {
  if (typeof crua !== "object" || crua === null) return undefined;
  const { item, qtd, nome, valorCent, obs, ...resto } = crua as Record<string, unknown>;
  if (Object.keys(resto).length > 0 || !inteiro(qtd, 1, MAX_QTD)) return undefined;
  if (item !== undefined) {
    if (!Number.isInteger(item) || nome !== undefined || valorCent !== undefined || obs !== undefined) return undefined;
    const alvo = itens[item as number];
    return pedivel(alvo) ? { item: item as number, nome: alvo.nome, valorCent: alvo.valorCent, qtd } : undefined;
  }
  const limpo = typeof nome === "string" ? textoSeguro(nome, MAX_NOME) : "";
  const nota = typeof obs === "string" ? textoSeguro(obs, MAX_OBS) : "";
  if (!limpo || !inteiro(valorCent, 1, MAX_CENT) || (obs !== undefined && !nota)) return undefined;
  return { nome: limpo, valorCent, qtd, ...(nota && { obs: nota }) };
}

function pedir(estado: EstadoPedido, { id, em, dados }: EventoSimulacao, sessao: EstadoApresentacao): Resultado {
  const agenda = sessao.config.agendamento;
  const { linhas, modo } = dados;
  const chavesCertas = Object.keys(dados).every((c) => ["linhas", "modo", "nome"].includes(c));
  const cliente = nomeDigitado(dados.nome);
  if (!agenda || !chavesCertas || cliente === null || !Array.isArray(linhas) || !inteiro(linhas.length, 1, MAX_LINHAS)) return recusa("invalido");
  const qual = MODOS_PEDIDO.find((m) => m === modo);
  const lidas = linhas.map((l) => lerLinha(l, agenda.itens));
  if (!qual || lidas.some((l) => !l)) return recusa("invalido");
  if (estado.pausado) return recusa("pausado");
  if (agenda.aberto === false) return recusa("fechado");
  const certas = lidas as LinhaPedido[];
  return {
    ok: true,
    estado: {
      ...estado,
      pedidos: [
        ...estado.pedidos,
        {
          id,
          numero: estado.pedidos.length + 1,
          linhas: certas,
          modo: qual,
          totalCent: certas.reduce((t, l) => t + l.valorCent * l.qtd, 0),
          status: "recebido",
          em,
          mudouEm: em,
          ...(cliente && { cliente }),
        },
      ],
    },
  };
}

function cozinha(estado: EstadoPedido, { tipo, em, dados }: EventoSimulacao): Resultado {
  if (tipo === "pausar" || tipo === "retomar") {
    if (Object.keys(dados).length > 0) return recusa("invalido");
    return { ok: true, estado: { pedidos: estado.pedidos, ...(tipo === "pausar" && { pausado: true as const }) } };
  }
  const alvo = estado.pedidos.find((p) => p.id === dados.id);
  const chaves = tipo === "andar" ? ["id", "para"] : ["id"];
  if (!alvo || Object.keys(dados).some((c) => !chaves.includes(c))) return recusa("invalido");
  // `para` diz a etapa que o dono VIU no botão: dois toques seguidos, ou dois
  // celulares no painel, não pulam uma.
  const proxima = proximaEtapa(alvo);
  if (tipo === "andar" ? !proxima || dados.para !== proxima : alvo.status !== "recebido") return recusa("mudou");
  const status = tipo === "andar" ? proxima! : "recusado";
  return {
    ok: true,
    estado: { ...estado, pedidos: estado.pedidos.map((p) => (p === alvo ? { ...p, status, mudouEm: em } : p)) },
  };
}

export const pedido: ModuloSimulacao<ConfigPedido, EstadoPedido> = {
  eventos: {
    pedir: ["cliente"],
    andar: ["painel"],
    recusar: ["painel"],
    pausar: ["painel"],
    retomar: ["painel"],
  },
  iniciar: () => ({ pedidos: [] }),
  aplicar: (_config, estado, evento, sessao) =>
    evento.tipo === "pedir" ? pedir(estado, evento, sessao) : cozinha(estado, evento),
};
