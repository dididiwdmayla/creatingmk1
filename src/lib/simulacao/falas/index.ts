import { IDIOMA_PADRAO } from "@/lib/idioma";

import type { RaizFalas } from "./colunas";
import { DE } from "./de";
import { EN } from "./en";
import { ES } from "./es";
import { FR } from "./fr";
import { GESTAO, NOMES_DE_EXEMPLO } from "./gestao";
import { GESTOR, type FalasGestor } from "./gestor";
import { IT } from "./it";
import { NL } from "./nl";
import { ORCAMENTO } from "./orcamento";
import { PEDIDO, type FalasPedido } from "./pedido";
import { PT } from "./pt";
import { PROPOSTA } from "./proposta";
import { PUBLICO } from "./publico";
import { FRASES_RESUMO, RESUMO } from "./resumo";
import { SITE } from "./site";
import type { Falas as FalasBase } from "./tipos";
import { TRIAGEM } from "./triagem";

/** As partes comuns, um arquivo por língua; cada módulo de ramo, um arquivo com as sete. */
export interface Falas extends FalasBase {
  ped: FalasPedido;
  prop: (typeof PROPOSTA)[RaizFalas];
  tri: (typeof TRIAGEM)[RaizFalas];
  orc: (typeof ORCAMENTO)[RaizFalas];
  site: (typeof SITE)[RaizFalas];
  res: (typeof RESUMO)[RaizFalas];
  ges: (typeof GESTAO)[RaizFalas];
  /** A aba "Site": a área do dono. */
  gestor: FalasGestor;
  /** A folha na página pública, e a mensagem que ela deixa pronta. */
  pub: (typeof PUBLICO)[RaizFalas];
  /** Uma por recurso, em "O que você viu". */
  frases: (typeof FRASES_RESUMO)[RaizFalas];
}

const BASE: Record<RaizFalas, FalasBase> = { pt: PT, en: EN, es: ES, fr: FR, de: DE, it: IT, nl: NL };
export type { RaizFalas };

const juntar = (raiz: RaizFalas): Falas => ({
  ...BASE[raiz],
  ped: PEDIDO[raiz],
  prop: PROPOSTA[raiz],
  tri: TRIAGEM[raiz],
  orc: ORCAMENTO[raiz],
  site: SITE[raiz],
  res: RESUMO[raiz],
  ges: GESTAO[raiz],
  gestor: GESTOR[raiz],
  pub: PUBLICO[raiz],
  frases: FRASES_RESUMO[raiz],
});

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

/** Quem aparece nos horários de exemplo, na língua da demo. */
export function nomesDeExemplo(idioma: string | undefined): string[] {
  return [...NOMES_DE_EXEMPLO[raizDasFalas(idioma)]];
}

export function falasDe(idioma: string | undefined): Falas {
  return FALAS_POR_RAIZ[raizDasFalas(idioma)];
}
