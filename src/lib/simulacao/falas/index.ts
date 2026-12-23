import { IDIOMA_PADRAO } from "@/lib/idioma";

import { DE } from "./de";
import { EN } from "./en";
import { ES } from "./es";
import { FR } from "./fr";
import { IT } from "./it";
import { NL } from "./nl";
import { PEDIDO, type FalasPedido } from "./pedido";
import { PT } from "./pt";
import type { Falas as FalasBase } from "./tipos";

/** As partes comuns, um arquivo por língua; cada módulo de ramo, um arquivo com as sete. */
export interface Falas extends FalasBase {
  ped: FalasPedido;
}

const BASE = { pt: PT, en: EN, es: ES, fr: FR, de: DE, it: IT, nl: NL } as const;
export type RaizFalas = keyof typeof BASE;

const juntar = (raiz: RaizFalas): Falas => ({ ...BASE[raiz], ped: PEDIDO[raiz] });

export const FALAS_POR_RAIZ: Record<RaizFalas, Falas> = {
  pt: juntar("pt"),
  en: juntar("en"),
  es: juntar("es"),
  fr: juntar("fr"),
  de: juntar("de"),
  it: juntar("it"),
  nl: juntar("nl"),
};

/** Mesma regra de `microcopiaSimulacao`: a raiz do idioma, ou português. */
export function raizDasFalas(idioma: string | undefined): RaizFalas {
  const raiz = (idioma ?? IDIOMA_PADRAO).split("-")[0];
  return Object.hasOwn(FALAS_POR_RAIZ, raiz) ? (raiz as RaizFalas) : "pt";
}

export function falasDe(idioma: string | undefined): Falas {
  return FALAS_POR_RAIZ[raizDasFalas(idioma)];
}
