import type { AutomotivaComposicao } from "@/lib/demos/types";

/**
 * As artes da skin (`public/demos/automotiva/`): todas
 * desenhadas para ela, em SVG. O slot de `DemoData.imagens` guarda o MESMO
 * arquivo nas quatro variantes (é o contrato que a trava confere); enquanto
 * for esse arquivo padrão, a skin desenha a arte da variante. Qualquer outra
 * imagem é foto do operador e ocupa a mesma caixa, em `object-fit: cover`.
 *
 * O que muda entre as variantes não é a cor da arte, é a linguagem: `farol`
 * desenha com luz, `prancha` com linha, `faixa` com cor e `gota` com matéria.
 */
export const SLOTS_AUTOMOTIVA = ["hero", "pintura", "roda", "interior"] as const;
export type SlotAutomotiva = (typeof SLOTS_AUTOMOTIVA)[number];

type Medidas = Record<SlotAutomotiva, readonly [largura: number, altura: number]>;

export const ARTES: Record<AutomotivaComposicao["arte"], Medidas> = {
  farol: { hero: [1600, 980], pintura: [1200, 900], roda: [1200, 900], interior: [900, 675] },
  prancha: { hero: [1584, 492], pintura: [1200, 900], roda: [1200, 900], interior: [1200, 900] },
  faixa: { hero: [780, 1470], pintura: [900, 1200], roda: [900, 1200], interior: [900, 1200] },
  gota: { hero: [1200, 1300], pintura: [1200, 900], roda: [1200, 900], interior: [1200, 900] },
};

const PASTA = "/demos/automotiva/";

/** O arquivo do slot ainda é o padrão da skin? */
export const artePadrao = (src: string) => src.startsWith(PASTA);

/** A arte da `farol` É o arquivo padrão do slot; as outras três moram em pasta própria. */
export const caminhoArte = (arte: AutomotivaComposicao["arte"], slot: string) =>
  `${PASTA}${arte === "farol" ? "" : `${arte}/`}${slot}.svg`;
