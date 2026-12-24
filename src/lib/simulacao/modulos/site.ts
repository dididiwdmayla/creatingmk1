import { trocarValorNoTexto } from "@/lib/demos/precos";

import { comAjustes, lerAjustes, type Ajustes } from "../ajustes";
import { textoSeguro } from "../texto";
import type { EstadoApresentacao, EventoSimulacao, MotivoRecusa } from "../tipos";
import type { ItemAgenda } from "./agendamento";
import type { ModuloSimulacao } from "./contrato";
import { indiceDe, inteiro, recusa, soTemChaves } from "./dados";

/**
 * MÓDULO "MEU SITE" — o dono muda o site na frente do cliente. Aqui só se
 * guarda O QUE MUDOU; o original fica na configuração, intacto. A demo nunca
 * é escrita: desfazer é esquecer as mudanças.
 */

/** Um item como a demo o tem. `origem` diz onde ele mora na página. */
export type ItemDoSite = ItemAgenda & { origem?: string };

export interface ConfigSite {
  idioma: string;
  moeda: string;
  /** Na mesma ordem de `ConfigAgendamento.itens`. */
  itens: ItemDoSite[];
  /** Carro, imóvel: coisa única, que se vende e sai. */
  catalogo?: true;
}

/** Só o que mudou em relação à demo. */
export interface EdicaoDeItem {
  nome?: string;
  valorCent?: number;
  vendido?: true;
}

export interface EstadoSite {
  /** Pelo índice do item, em texto. */
  itens: Record<string, EdicaoDeItem>;
  /** A faixa no alto do site. */
  aviso?: string;
  /** Dito pelo dono; ausente, vale o horário de funcionamento. */
  aberto?: boolean;
  /** Como o negócio trabalha, mudado ao vivo (ver ../ajustes.ts). */
  ajustes?: Ajustes;
}

export const MAX_NOME_ITEM = 80;
export const MAX_AVISO = 90;
export const VALOR_ITEM = { min: 1, max: 100_000_000_00 };

type Resultado = { ok: true; estado: EstadoSite } | { ok: false; motivo: MotivoRecusa };

/** O dono pode mudar este item? O genérico não existe na página. */
export const editavel = (item: ItemDoSite | undefined): item is ItemDoSite => !!item?.origem;

/** Junta a mudança ao que já havia; o que voltou ao original deixa de ser mudança. */
function comEdicao(estado: EstadoSite, indice: number, original: ItemDoSite, nova: EdicaoDeItem): EstadoSite {
  const { nome, valorCent, vendido } = nova;
  const limpa: EdicaoDeItem = {
    ...(nome && nome !== original.nome && { nome }),
    ...(valorCent && valorCent !== original.valorCent && { valorCent }),
    ...(vendido && { vendido }),
  };
  const itens = { ...estado.itens };
  delete itens[indice];
  return { ...estado, itens: Object.keys(limpa).length > 0 ? { ...itens, [indice]: limpa } : itens };
}

function aplicar(
  config: ConfigSite,
  estado: EstadoSite,
  { tipo, dados }: EventoSimulacao,
  sessao: EstadoApresentacao,
): Resultado {
  if (tipo === "ajustar") {
    const novo = lerAjustes(dados, sessao.config);
    return novo ? { ok: true, estado: { ...estado, ajustes: { ...estado.ajustes, ...novo } } } : recusa("invalido");
  }
  if (tipo === "desfazer") {
    return soTemChaves(dados, [])
      ? // Desfazer é do site; como o negócio trabalha continua como o dono deixou.
        { ok: true, estado: { itens: {}, ...(estado.ajustes && { ajustes: estado.ajustes }) } }
      : recusa("invalido");
  }
  if (tipo === "aviso") {
    if (!soTemChaves(dados, ["texto"]) || typeof dados.texto !== "string") return recusa("invalido");
    const aviso = textoSeguro(dados.texto, MAX_AVISO);
    const resto = { ...estado };
    delete resto.aviso;
    return { ok: true, estado: { ...resto, ...(aviso && { aviso }) } };
  }
  if (tipo === "aberto") {
    const { valor } = dados;
    if (!soTemChaves(dados, ["valor"]) || (valor !== undefined && typeof valor !== "boolean")) return recusa("invalido");
    const resto = { ...estado };
    delete resto.aberto;
    return { ok: true, estado: { ...resto, ...(typeof valor === "boolean" && { aberto: valor }) } };
  }

  const { item } = dados;
  if (!indiceDe(item, config.itens.length)) return recusa("invalido");
  const original = config.itens[item];
  if (!editavel(original)) return recusa("invalido");
  const atual = estado.itens[item] ?? {};
  if (tipo === "vender") {
    if (!config.catalogo || !soTemChaves(dados, ["item", "vendido"]) || typeof dados.vendido !== "boolean") {
      return recusa("invalido");
    }
    return { ok: true, estado: comEdicao(estado, item, original, { ...atual, vendido: dados.vendido || undefined }) };
  }

  if (!soTemChaves(dados, ["item", "nome", "valorCent"])) return recusa("invalido");
  const { nome, valorCent } = dados;
  const limpo = typeof nome === "string" ? textoSeguro(nome, MAX_NOME_ITEM) : undefined;
  if (nome !== undefined && !limpo) return recusa("invalido");
  // Onde a demo não mostra preço, não se inventa um.
  if (valorCent !== undefined && (!original.valorCent || !inteiro(valorCent, VALOR_ITEM.min, VALOR_ITEM.max))) {
    return recusa("invalido");
  }
  return {
    ok: true,
    estado: comEdicao(estado, item, original, {
      ...atual,
      ...(limpo && { nome: limpo }),
      ...(valorCent !== undefined && { valorCent: valorCent as number }),
    }),
  };
}

export const site: ModuloSimulacao<ConfigSite, EstadoSite> = {
  eventos: {
    editar: ["painel"],
    vender: ["painel"],
    aviso: ["painel"],
    aberto: ["painel"],
    desfazer: ["painel"],
    ajustar: ["painel"],
  },
  iniciar: () => ({ itens: {} }),
  aplicar,
};

export function mudouAlgo({ itens, aviso, aberto }: EstadoSite): boolean {
  return Object.keys(itens).length > 0 || aviso !== undefined || aberto !== undefined;
}

/** Os itens como o cliente deve ver agora. */
export function itensDoSite({ itens, idioma, moeda }: ConfigSite, estado: EstadoSite): ItemAgenda[] {
  return itens.map((original, i) => {
    const { nome, preco, valorCent } = original;
    const edicao = estado.itens[i];
    const novo = edicao?.valorCent;
    return {
      nome: edicao?.nome ?? nome,
      ...(preco && { preco: novo && valorCent ? trocarValorNoTexto(preco, valorCent, novo, idioma, moeda) : preco }),
      ...(valorCent && { valorCent: novo ?? valorCent }),
      ...(edicao?.vendido && { vendido: true as const }),
    };
  });
}

/**
 * O estado com o site do jeito que o dono deixou. Sai sempre dos originais
 * guardados em `config.site`: aplicar duas vezes dá no mesmo, e desfazer
 * devolve exatamente o que era.
 */
export function comSite(estado: EstadoApresentacao): EstadoApresentacao {
  const { config, modulos } = estado;
  if (!config.site || !modulos.site || !config.agendamento) return estado;
  const agendamento = { ...config.agendamento, itens: itensDoSite(config.site, modulos.site) };
  delete agendamento.aberto;
  if (modulos.site.aberto !== undefined) agendamento.aberto = modulos.site.aberto;
  return { ...estado, config: comAjustes({ ...config, agendamento }, modulos.site.ajustes) };
}
