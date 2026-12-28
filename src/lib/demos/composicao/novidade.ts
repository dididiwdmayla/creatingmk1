import { ABERTURA, FECHO, formatoDe } from "./declaracao";
import {
  EIXOS_ACABAMENTO,
  type Acabamento,
  type Composicao,
  type ComposicaoDaSkin,
  type Impressao,
} from "./types";

/** Quão diferente uma demo é das últimas do mesmo template. */

export const HISTORICO_MAX = 40;
/** Parte da distância possível que separa "bem diferente" de "parecida". */
export const DISTANCIA_MINIMA = 0.45;
/** Quantas das últimas demos a abertura não pode repetir. */
export const ABERTURAS_SEM_REPETIR = 2;

const PESO_ABERTURA = 3;
const PESO_ALTO = 2;
const PESO_ACABAMENTO = 2;
/** Outra personalidade já é outra letra e outra cor. */
const PESO_PERSONALIDADE = 2;

export function pontoAlto(decl: ComposicaoDaSkin, formatos: Record<string, string>): string {
  for (const secao of Object.keys(decl.secoes)) {
    if (secao === ABERTURA || secao === FECHO) continue;
    const formato = formatoDe(decl, secao, formatos[secao]);
    if (formato?.peso === 3) return `${secao}:${formato.id}`;
  }
  return "";
}

export function impressaoDe(
  decl: ComposicaoDaSkin,
  personalidade: string,
  composicao: Pick<Composicao, "formatos" | "acabamento">,
): Impressao {
  return {
    personalidade,
    formatos: composicao.formatos,
    acabamento: composicao.acabamento,
    alto: pontoAlto(decl, composicao.formatos),
  };
}

function acabamentosDiferentes(a: Acabamento, b: Acabamento): number {
  return EIXOS_ACABAMENTO.filter((eixo) => a[eixo] !== b[eixo]).length / EIXOS_ACABAMENTO.length;
}

/** De 0 (iguais) a 1 (nada em comum); outra personalidade pode passar de 1. */
export function distancia(decl: ComposicaoDaSkin, a: Impressao, b: Impressao): number {
  const demais = Object.keys(decl.secoes).filter((id) => id !== ABERTURA);
  const total = PESO_ABERTURA + PESO_ALTO + PESO_ACABAMENTO + demais.length;
  let soma = 0;
  if (a.formatos[ABERTURA] !== b.formatos[ABERTURA]) soma += PESO_ABERTURA;
  if (a.alto !== b.alto) soma += PESO_ALTO;
  soma += PESO_ACABAMENTO * acabamentosDiferentes(a.acabamento, b.acabamento);
  for (const id of demais) if (a.formatos[id] !== b.formatos[id]) soma += 1;
  if (a.personalidade !== b.personalidade) soma += PESO_PERSONALIDADE;
  return soma / total;
}

/** A menor distância até o histórico (1 quando não há com o que comparar). */
export function distanciaMinima(
  decl: ComposicaoDaSkin,
  nova: Impressao,
  historico: readonly Impressao[],
): number {
  return historico.reduce((menor, antiga) => Math.min(menor, distancia(decl, nova, antiga)), 1);
}

/** `historico` vem da mais antiga para a mais nova. */
export function repeteAbertura(nova: Impressao, historico: readonly Impressao[]): boolean {
  return historico
    .slice(-ABERTURAS_SEM_REPETIR)
    .some((antiga) => antiga.formatos[ABERTURA] === nova.formatos[ABERTURA]);
}

export function ehNova(
  decl: ComposicaoDaSkin,
  nova: Impressao,
  historico: readonly Impressao[],
): boolean {
  return (
    !repeteAbertura(nova, historico) &&
    distanciaMinima(decl, nova, historico) >= DISTANCIA_MINIMA
  );
}
