import { IDIOMA_PADRAO } from "@/lib/idioma";

import { DE } from "./de";
import { EN } from "./en";
import { ES } from "./es";
import { FR } from "./fr";
import { IT } from "./it";
import { NL } from "./nl";
import { PT } from "./pt";
import type { Falas } from "./tipos";

export type { Falas } from "./tipos";

export const FALAS_POR_RAIZ = { pt: PT, en: EN, es: ES, fr: FR, de: DE, it: IT, nl: NL } as const;
export type RaizFalas = keyof typeof FALAS_POR_RAIZ;

/** Mesma regra de `microcopiaSimulacao`: a raiz do idioma, ou português. */
export function raizDasFalas(idioma: string | undefined): RaizFalas {
  const raiz = (idioma ?? IDIOMA_PADRAO).split("-")[0];
  return Object.hasOwn(FALAS_POR_RAIZ, raiz) ? (raiz as RaizFalas) : "pt";
}

export function falasDe(idioma: string | undefined): Falas {
  return FALAS_POR_RAIZ[raizDasFalas(idioma)];
}
