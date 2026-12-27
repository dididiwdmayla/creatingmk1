import { fotoParaFundo } from "@/lib/demos/foto/variantes";
import type { DemoData } from "@/lib/demos/types";

import PROPORCOES from "./proporcoes.json";
import type { Ramo } from "./ramos";
import { textoSeguro } from "./texto";

/**
 * O TRABALHO DO DONO, POR SKIN: quais espaços de foto são dele, com que lista
 * de texto cada grupo anda junto, e em que listas entra o que ele cria. É o
 * único lugar que sabe disto. Levantado lendo cada `Skin.tsx`; o teste
 * __tests__/trabalhos.test.tsx monta as skins de verdade e confere cada par.
 *
 * Skin nova: declare aqui e rode `node scripts/medir-proporcoes.mjs`.
 */

/** Onde mora uma lista de texto: "servicos", "extras" ou "secoes.<id>". */
export type ListaDeTexto = "servicos" | "extras" | `secoes.${string}`;

export interface GrupoDeFotos {
  /** Seção da página. Escondida no editor, o grupo some daqui também. */
  secao: string;
  slots: readonly string[];
  /** O item N desta lista é o texto da foto N. Ausente: fotos soltas. */
  texto?: ListaDeTexto;
  /** Variantes em que a foto não pode ser trocada. */
  menosEm?: readonly string[];
}

export interface TrabalhoDaSkin {
  /** Na ordem em que o painel mostra: primeiro o que o dono mais troca. */
  fotos: readonly GrupoDeFotos[];
  /** Onde o item novo entra, sempre no começo. */
  novo: readonly {
    lista: ListaDeTexto;
    /**
     * Com fotos, a lista tem tamanho fixo: o novo empurra os outros uma casa,
     * foto e texto juntos, e o último sai de vista. Sem fotos, ela cresce.
     */
    fotos?: readonly string[];
    /** Tabela de preços: só entra o que tem preço. */
    soComPreco?: true;
    /** A skin mostra as fotos mesmo sem nenhum texto na lista. */
    semTexto?: true;
  }[];
  /** A foto única de uma lista sem foto por item: é ali que entra a do item novo. */
  capa?: string;
}

const n = (prefixo: string, quantos: number) => Array.from({ length: quantos }, (_, i) => `${prefixo}-${i + 1}`);
const DO_CARTAO = {
  galeria5: n("galeria", 5),
  galeria6: n("galeria", 6),
  portfolio: n("portfolio", 8),
  lanches: n("lanche", 6),
  imoveis: n("imovel", 5),
  carros: n("carro", 9),
  resultado: ["pintura", "roda", "interior"],
};

const TATUAGEM: Pick<TrabalhoDaSkin, "novo"> = {
  novo: [
    { lista: "secoes.portfolio", fotos: DO_CARTAO.portfolio },
    { lista: "servicos", soComPreco: true },
  ],
};

export const TRABALHOS: Record<string, TrabalhoDaSkin> = {
  "barbearia-editorial": {
    fotos: [
      { secao: "servicos", slots: ["servicos"] },
      { secao: "equipe", slots: n("equipe", 3), texto: "secoes.equipe" },
      { secao: "hero", slots: ["hero"] },
      { secao: "agendamentoRapido", slots: ["agendamento-rapido"] },
    ],
    novo: [{ lista: "servicos" }],
    capa: "servicos",
  },
  "barbearia2-sul": {
    fotos: [
      { secao: "galeria", slots: DO_CARTAO.galeria5, texto: "secoes.galeria" },
      { secao: "barbeiros", slots: n("equipe", 2), texto: "secoes.barbeiros" },
      { secao: "hero", slots: ["hero"] },
      { secao: "contato", slots: ["casa"] },
    ],
    novo: [{ lista: "secoes.galeria", fotos: DO_CARTAO.galeria5 }, { lista: "servicos", soComPreco: true }],
  },
  "barbearia-brasileira": {
    fotos: [
      { secao: "servicos", slots: ["servicos"] },
      { secao: "equipe", slots: n("equipe", 3), texto: "secoes.equipe" },
      { secao: "hero", slots: ["hero"] },
      { secao: "agendamentoRapido", slots: ["agendamento-rapido"] },
      { secao: "contato", slots: ["casa"] },
    ],
    novo: [{ lista: "servicos" }],
    capa: "servicos",
  },
  "tatuagem-editorial": {
    fotos: [
      { secao: "portfolio", slots: DO_CARTAO.portfolio, texto: "secoes.portfolio" },
      { secao: "hero", slots: ["hero"] },
      { secao: "sobre", slots: ["sobre"] },
    ],
    ...TATUAGEM,
  },
  "tatuagem-pigmento-vivo": {
    fotos: [{ secao: "portfolio", slots: DO_CARTAO.portfolio, texto: "secoes.portfolio" }],
    ...TATUAGEM,
  },
  "lancheria-chapa-burger": {
    fotos: [
      { secao: "cardapio", slots: DO_CARTAO.lanches, texto: "servicos" },
      { secao: "acompanhamentos", slots: n("acompanhamento", 4), texto: "secoes.acompanhamentos" },
      { secao: "bebidas", slots: n("bebida", 5), texto: "secoes.bebidas" },
      { secao: "hero", slots: ["hero"] },
    ],
    novo: [{ lista: "servicos", fotos: DO_CARTAO.lanches }],
  },
  // O pacote refaz a própria árvore e os produtos dele não têm espaço de foto:
  // trocar por fora não é seguro. A aba esconde "Fotos".
  "lancheria-2": {
    fotos: [],
    novo: [{ lista: "extras" }],
  },
  "imobiliaria-curada": {
    fotos: [
      { secao: "imoveis", slots: DO_CARTAO.imoveis, texto: "servicos" },
      { secao: "hero", slots: ["hero"] },
      { secao: "bairros", slots: n("bairro", 5), texto: "secoes.bairros" },
      { secao: "anunciar", slots: ["anunciar"] },
    ],
    novo: [{ lista: "servicos", fotos: DO_CARTAO.imoveis }],
  },
  "multimarcas-vortice": {
    fotos: [
      { secao: "estoque", slots: DO_CARTAO.carros, texto: "servicos" },
      { secao: "destaque", slots: ["destaque"] },
      { secao: "hero", slots: ["hero"] },
    ],
    novo: [{ lista: "servicos", fotos: DO_CARTAO.carros }],
  },
  "petshop-focinho-feliz": {
    fotos: [
      { secao: "galeria", slots: DO_CARTAO.galeria6, texto: "secoes.galeria" },
      // Sem `texto`: na `visita` elas ilustram outros blocos, longe do serviço.
      { secao: "servicos", slots: n("servico", 4) },
      { secao: "equipe", slots: n("equipe", 4), texto: "secoes.equipe" },
      { secao: "hero", slots: ["hero"] },
    ],
    novo: [{ lista: "secoes.galeria", fotos: DO_CARTAO.galeria6, semTexto: true }],
  },
  "advocacia-acervo": {
    fotos: [
      { secao: "escritorio", slots: ["escritorio"] },
      { secao: "hero", slots: ["hero"] },
    ],
    novo: [{ lista: "secoes.artigos" }],
  },
  "estetica-estudio-nove": {
    fotos: [
      { secao: "galeria", slots: DO_CARTAO.galeria6, texto: "secoes.galeria" },
      { secao: "unhas", slots: n("unhas", 2), texto: "secoes.unhas" },
      { secao: "equipe", slots: n("equipe", 2), texto: "secoes.equipe" },
      { secao: "hero", slots: ["hero"] },
      { secao: "protocolo", slots: ["protocolo"] },
    ],
    novo: [{ lista: "secoes.galeria", fotos: DO_CARTAO.galeria6 }, { lista: "servicos", soComPreco: true }],
  },
  "automotiva-reflexo": {
    fotos: [
      { secao: "resultado", slots: DO_CARTAO.resultado, texto: "secoes.resultado" },
      // No `farol` a foto da abertura tem uma luz desenhada por cima dela.
      { secao: "hero", slots: ["hero"], menosEm: ["farol"] },
    ],
    novo: [{ lista: "secoes.resultado", fotos: DO_CARTAO.resultado }, { lista: "servicos", soComPreco: true }],
  },
};

/** Uma foto que o dono pode trocar, com o que o painel precisa para mostrá-la. */
export interface FotoDoSite {
  slot: string;
  /** Miniatura da que está no site hoje. */
  url: string;
  /** Largura ÷ altura do espaço, medida no celular. */
  razao: number;
  /** De que item ela é: "servicos.2", "secoes.galeria.0". */
  item?: string;
  /** O nome desse item ao abrir. */
  nome?: string;
}

/** O que o botão "Novo…" pede e onde o item entra. Decidido ao abrir a sessão. */
export interface EntradaDoNovo {
  /** `semTexto`: a skin mostra as fotos mesmo com a lista vazia (ver TrabalhoDaSkin). */
  listas: { em: ListaDeTexto; fotos?: string[]; soComPreco?: true; semTexto?: true }[];
  capa?: string;
  preco?: "sempre" | "opcional";
  /** `precisa`: a lista é de fotos, e um item sem ela abriria um buraco. */
  foto?: "precisa" | "pode";
  razao?: number;
}

const RAZAO_RESERVA = 1;
const LARGURA_MINIATURA = 400;

type Medidas = Record<string, Record<string, Record<string, number>>>;

/** A foto cabe em 200 KB e em pé ou deitada demais não se enquadra: 9:16 a 16:9, com folga. */
const razaoUtil = (r: number) => Math.min(2.4, Math.max(0.45, r));

function razoesDe(skinId: string, variante: string): Record<string, number> | undefined {
  return (PROPORCOES as Medidas)[skinId]?.[variante];
}

const itensDaLista = (data: DemoData, lista: ListaDeTexto): readonly { nome?: string; titulo?: string }[] => {
  if (lista === "servicos") return data.servicos;
  if (lista === "extras") return data.lancheria?.extras ?? [];
  return data.secoes[lista.slice("secoes.".length)]?.itens ?? [];
};

const visivel = (data: DemoData, secao: string) => !data.secoes[secao]?.oculta;

/** O que ESTA demo mostra: seção escondida e espaço que a variante não usa ficam de fora. */
export function trabalhoDaDemo(
  { skinId, variante, data }: { skinId: string; variante: string; data: DemoData },
  ramo: Ramo,
  { temPreco }: { temPreco: boolean },
): { fotos: FotoDoSite[]; novo?: EntradaDoNovo } {
  const skin = Object.hasOwn(TRABALHOS, skinId) ? TRABALHOS[skinId] : undefined;
  if (!skin) return { fotos: [] };
  const razoes = razoesDe(skinId, variante);
  const aparece = (slot: string) => !razoes || razoes[slot] !== undefined;

  const fotos = skin.fotos.flatMap(({ secao, slots, texto, menosEm }) =>
    !visivel(data, secao) || menosEm?.includes(variante)
      ? []
      : slots.flatMap((slot, i): FotoDoSite[] => {
          const url = data.imagens[slot];
          if (!url || !aparece(slot)) return [];
          const item = texto && itensDaLista(data, texto)[i];
          const nome = item && textoSeguro(item.nome ?? item.titulo ?? "", 80);
          return [
            {
              slot,
              url: fotoParaFundo(url, LARGURA_MINIATURA),
              razao: razaoUtil(razoes?.[slot] ?? RAZAO_RESERVA),
              ...(item && { item: `${texto}.${i}` }),
              ...(nome && { nome }),
            },
          ];
        }),
  );

  const secaoDaLista = (lista: ListaDeTexto) =>
    skin.fotos.find((g) => g.texto === lista)?.secao ?? (lista.startsWith("secoes.") ? lista.slice(7) : "servicos");
  const listas = skin.novo.flatMap(({ lista, fotos: doCartao, soComPreco, semTexto }) => {
    const secao = secaoDaLista(lista);
    if (!visivel(data, secao)) return [];
    if (lista !== "servicos" && lista !== "extras" && !data.secoes[secao]) return [];
    // Tabela sem preço nenhum: um item com preço destoaria do resto.
    if (soComPreco && !temPreco) return [];
    const usados = doCartao?.filter((slot) => data.imagens[slot] && aparece(slot));
    if (doCartao && !usados?.length) return [];
    return [{ em: lista, ...(usados && { fotos: usados }), ...(soComPreco && { soComPreco }), ...(semTexto && { semTexto }) }];
  });
  if (listas.length === 0) return { fotos };

  const daFoto = listas.find((l) => l.fotos)?.fotos?.[0];
  const capa = !daFoto && skin.capa && fotos.some((f) => f.slot === skin.capa) ? skin.capa : undefined;
  const espaco = daFoto ?? capa;
  // "Item novo" sem lista de preço onde caiba não pergunta o preço à toa.
  const preco = temPreco ? ramo.preco : undefined;
  return {
    fotos,
    novo: {
      listas,
      ...(capa && { capa }),
      ...(preco && { preco }),
      ...(espaco && {
        foto: daFoto ? ("precisa" as const) : ("pode" as const),
        razao: razaoUtil(razoes?.[espaco] ?? RAZAO_RESERVA),
      }),
    },
  };
}
