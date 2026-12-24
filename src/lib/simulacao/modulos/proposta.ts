import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa, PapelApresentacao } from "../tipos";
import type { ItemAgenda } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";
import { nomeDigitado } from "../nome";
import { indiceDe, inteiro, recusa, soTemChaves } from "./dados";

/**
 * A PROPOSTA de quem quer comprar ou alugar: o cliente diz um valor, e a
 * negociação vai e volta, um lance de cada vez, até alguém aceitar ou
 * recusar. Só age quem está com a vez.
 */

export interface ConfigProposta {
  idioma: string;
  moeda: string;
}

export interface Lance {
  de: PapelApresentacao;
  valorCent: number;
  em: number;
}

export interface Negociacao {
  /** Id do evento que a abriu. */
  id: string;
  /** Índice em `ConfigAgendamento.itens`. */
  item: number;
  status: "aberta" | "aceita" | "recusada";
  /** Nunca vazia; o último é o que está na mesa. */
  lances: Lance[];
  cliente?: string;
}

export interface EstadoProposta {
  negociacoes: Negociacao[];
}

export const MAX_LANCES = 20;
/** Fora disto não é proposta, é dedo escorregando. */
const LIMITES = { min: 0.1, max: 2 };

export function limitesDaProposta(valorCent: number): { min: number; max: number } {
  return { min: Math.max(1, Math.ceil(valorCent * LIMITES.min)), max: Math.floor(valorCent * LIMITES.max) };
}

/** Só item anunciado com preço, e ainda à venda. */
export function negociavel(item: ItemAgenda | undefined): item is ItemAgenda & { valorCent: number } {
  return !!item?.valorCent && !item.vendido;
}

export const naMesa = ({ lances }: Negociacao): Lance => lances[lances.length - 1];

export function vezDe(n: Negociacao): PapelApresentacao | undefined {
  if (n.status !== "aberta") return undefined;
  return naMesa(n).de === "cliente" ? "painel" : "cliente";
}

type Resultado = { ok: true; estado: EstadoProposta } | { ok: false; motivo: MotivoRecusa };

function aplicar(
  { negociacoes }: EstadoProposta,
  { id, tipo, autor, em, dados }: EventoSimulacao,
  itens: readonly ItemAgenda[],
): Resultado {
  if (tipo === "propor") {
    const { item, valorCent } = dados;
    const cliente = nomeDigitado(dados.nome);
    if (cliente === null || !soTemChaves(dados, ["item", "valorCent", "nome"]) || !indiceDe(item, itens.length)) return recusa("invalido");
    const alvo = itens[item];
    if (!negociavel(alvo)) return recusa("invalido");
    const { min, max } = limitesDaProposta(alvo.valorCent);
    if (!inteiro(valorCent, min, max)) return recusa("invalido");
    if (negociacoes.some((n) => n.item === item && n.status === "aberta")) return recusa("mudou");
    return {
      ok: true,
      estado: { negociacoes: [...negociacoes, { id, item, status: "aberta", lances: [{ de: autor, valorCent, em }], ...(cliente && { cliente }) }] },
    };
  }

  const alvo = negociacoes.find((n) => n.id === dados.id);
  const chaves = tipo === "contrapor" ? ["id", "lance", "valorCent"] : ["id", "lance"];
  if (!alvo || !soTemChaves(dados, chaves)) return recusa("invalido");
  // `lance` é o que a pessoa VIU na mesa: aceitar no mesmo instante em que o
  // outro mudou o valor não fecha por um número que ela não leu.
  if (vezDe(alvo) !== autor || dados.lance !== alvo.lances.length) return recusa("mudou");
  const trocar = (nova: Partial<Negociacao>): Resultado => ({
    ok: true,
    estado: { negociacoes: negociacoes.map((n) => (n === alvo ? { ...n, ...nova } : n)) },
  });
  if (tipo === "aceitar") return trocar({ status: "aceita" });
  if (tipo === "recusar") return trocar({ status: "recusada" });

  const { min, max } = limitesDaProposta(itens[alvo.item]?.valorCent ?? naMesa(alvo).valorCent);
  const { valorCent } = dados;
  if (!inteiro(valorCent, min, max) || valorCent === naMesa(alvo).valorCent) return recusa("invalido");
  if (alvo.lances.length >= MAX_LANCES) return recusa("limite");
  return trocar({ lances: [...alvo.lances, { de: autor, valorCent, em }] });
}

export const proposta: ModuloSimulacao<ConfigProposta, EstadoProposta> = {
  eventos: {
    propor: ["cliente"],
    contrapor: ["cliente", "painel"],
    aceitar: ["cliente", "painel"],
    recusar: ["cliente", "painel"],
  },
  iniciar: () => ({ negociacoes: [] }),
  aplicar: (_config, estado, evento, sessao: EstadoApresentacao) =>
    aplicar(estado, evento, sessao.config.agendamento?.itens ?? []),
};
