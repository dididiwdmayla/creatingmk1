import type { Fatos, FormatoSecao, SecaoComposicao, Sinal } from "./types";

/** Regra 1: o formato atende ao que pede? E o quanto combina com o comércio? */

const MUITOS = 7;
const POUCOS = 4;
const NOME_CURTO = 22;
const NOME_LONGO = 27;

/** `undefined` = atende; senão, o que falta, em português. */
export function oQueFalta(
  secaoId: string,
  formato: FormatoSecao,
  fatos: Fatos,
): string | undefined {
  const pede = formato.pede;
  if (!pede) return undefined;
  const secao = fatos.secoes[secaoId];
  const itens = secao?.itens ?? 0;
  if (pede.itens?.min !== undefined && itens < pede.itens.min)
    return `pede ao menos ${pede.itens.min} itens`;
  if (pede.itens?.max !== undefined && itens > pede.itens.max)
    return `aceita até ${pede.itens.max} itens`;
  if (pede.precos !== undefined && (secao?.comPreco ?? 0) < pede.precos)
    return `pede preço em ao menos ${pede.precos} itens`;
  const letras = secaoId === "hero" ? fatos.nome.length : (secao?.nomeMax ?? 0);
  if (pede.nomeMax !== undefined && letras > pede.nomeMax)
    return `aceita nomes de até ${pede.nomeMax} letras`;
  for (const [espaco, regra] of Object.entries(pede.fotos ?? {})) {
    const foto = fatos.fotos[espaco];
    if (regra.exige && !foto?.propria) return "pede uma foto do próprio negócio";
    if (!foto?.propria || !foto.orientacao) continue;
    if (regra.moldura === "pe" && foto.orientacao === "deitada")
      return "a foto enviada é deitada e o espaço é em pé";
    if (regra.moldura === "deitada" && foto.orientacao === "pe")
      return "a foto enviada é em pé e o espaço é deitado";
  }
  return undefined;
}

export function sinalVale(
  sinal: Sinal,
  secaoId: string,
  secao: SecaoComposicao | undefined,
  fatos: Fatos,
): boolean {
  const f = fatos.secoes[secaoId] ?? { itens: 0, nomeMax: 0, comPreco: 0, comDescricao: 0 };
  const letras = secaoId === "hero" ? fatos.nome.length : f.nomeMax;
  const proprias = (secao?.fotos ?? []).filter((espaco) => fatos.fotos[espaco]?.propria).length;
  switch (sinal) {
    case "muitos-itens":
      return f.itens >= MUITOS;
    case "poucos-itens":
      return f.itens > 0 && f.itens <= POUCOS;
    case "com-preco":
      return f.itens > 0 && f.comPreco >= f.itens / 2;
    case "sem-preco":
      return f.itens > 0 && f.comPreco === 0;
    case "nomes-curtos":
      return letras > 0 && letras <= NOME_CURTO;
    case "nomes-longos":
      return letras >= NOME_LONGO;
    case "com-descricao":
      return f.itens > 0 && f.comDescricao >= f.itens / 2;
    case "foto-propria":
      return proprias > 0;
    case "sem-foto":
      return proprias === 0;
  }
}

/**
 * De 0 a 1, com 0,5 de ponto neutro. Um sinal sozinho puxa pouco e vários
 * puxam mais: senão "sem foto própria", que vale para quase toda demo, daria
 * nota cheia ao mesmo desenho e a seção sairia sempre igual.
 */
export function encaixeDoFormato(
  secaoId: string,
  secao: SecaoComposicao | undefined,
  formato: FormatoSecao,
  fatos: Fatos,
): number {
  const sinais = formato.combina ?? [];
  const valem = sinais.filter((s) => sinalVale(s, secaoId, secao, fatos)).length;
  return (valem + 0.5) / (sinais.length + 1);
}
