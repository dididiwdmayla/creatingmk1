import {
  DIRECAO_PADRAO,
  EIXOS_ACABAMENTO,
  VERSAO_COMPOSICAO,
  type Acabamento,
  type Composicao,
  type ComposicaoDaSkin,
  type Direcao,
  type EixoAcabamento,
  type FormatoSecao,
  type ValorAcabamento,
} from "./types";

/** Leituras da declaração de uma skin. Nada aqui decide arranjo. */

export const ABERTURA = "hero";
export const FECHO = "contato";

export function formatoDe(
  decl: ComposicaoDaSkin,
  secao: string,
  id: string | undefined,
): FormatoSecao | undefined {
  return decl.secoes[secao]?.formatos.find((f) => f.id === id && !f.aposentado);
}

/** O formato existe na personalidade (mesmo reprovado)? */
export function existeNa(formato: FormatoSecao, personalidade: string): boolean {
  return !formato.aposentado && (!formato.de || formato.de.includes(personalidade));
}

export function motivoReprovado(formato: FormatoSecao, personalidade: string): string | undefined {
  return formato.reprovado?.[personalidade];
}

/** Os formatos que a pessoa pode escolher e o motor pode usar, naquela personalidade. */
export function formatosAprovados(
  decl: ComposicaoDaSkin,
  secao: string,
  personalidade: string,
): FormatoSecao[] {
  return (decl.secoes[secao]?.formatos ?? []).filter(
    (f) => existeNa(f, personalidade) && !motivoReprovado(f, personalidade),
  );
}

export function originalDaSecao(
  decl: ComposicaoDaSkin,
  secao: string,
  personalidade: string,
): FormatoSecao | undefined {
  return formatoDe(decl, secao, decl.original[personalidade]?.[secao]);
}

export function valoresAprovados(
  decl: ComposicaoDaSkin,
  eixo: EixoAcabamento,
  personalidade: string,
  direcao?: Direcao,
): ValorAcabamento[] {
  return (decl.acabamento[eixo] ?? []).filter(
    (v) =>
      !v.reprovado?.[personalidade] &&
      (direcao === undefined || !v.direcoes || v.direcoes.includes(direcao)),
  );
}

/** O lado do título na abertura: é do formato, salvo quando o acabamento o vira. */
export function ladoDaAbertura(
  decl: ComposicaoDaSkin,
  personalidade: string,
  composicao: Pick<Composicao, "formatos" | "acabamento">,
): FormatoSecao["eixo"] | undefined {
  const eixo = formatoDe(decl, ABERTURA, composicao.formatos[ABERTURA])?.eixo;
  if (eixo !== "esquerda") return eixo;
  for (const chave of EIXOS_ACABAMENTO) {
    const valor = decl.acabamento[chave]?.find((v) => v.id === composicao.acabamento[chave]);
    const lado = valor?.ladoDaAbertura?.[personalidade];
    if (lado) return lado;
  }
  return eixo;
}

/** A direção pedida, ou a mais próxima que a skin aceita. */
export function direcaoAceita(decl: ComposicaoDaSkin, direcao: Direcao | undefined): Direcao {
  const pedida = direcao ?? DIRECAO_PADRAO;
  if (decl.direcoes.includes(pedida)) return pedida;
  return decl.direcoes.includes(DIRECAO_PADRAO) ? DIRECAO_PADRAO : decl.direcoes[0];
}

/** A versão de hoje da personalidade, escrita como composição (ponto de partida da troca à mão). */
export function composicaoOriginal(
  decl: ComposicaoDaSkin,
  personalidade: string,
  direcao?: Direcao,
): Composicao {
  return {
    versao: VERSAO_COMPOSICAO,
    semente: "original",
    direcao: direcaoAceita(decl, direcao),
    formatos: { ...decl.original[personalidade] },
    acabamento: {},
    ordem: [...decl.ordens[decl.ordemOriginal[personalidade] ?? 0]],
  };
}

/** Chaves da combinação que os pares reprovados usam: seções e `acabamento.<eixo>`. */
export function chavesDaCombinacao(
  formatos: Record<string, string>,
  acabamento: Acabamento,
): Record<string, string> {
  const chaves: Record<string, string> = { ...formatos };
  for (const eixo of EIXOS_ACABAMENTO) {
    const valor = acabamento[eixo];
    if (valor) chaves[`acabamento.${eixo}`] = valor;
  }
  return chaves;
}

export function parReprovado(
  decl: ComposicaoDaSkin,
  personalidade: string,
  formatos: Record<string, string>,
  acabamento: Acabamento,
): string | undefined {
  if (!decl.reprovadas?.length) return undefined;
  const chaves = chavesDaCombinacao(formatos, acabamento);
  return decl.reprovadas.find(
    (par) =>
      (!par.em || par.em.includes(personalidade)) &&
      Object.entries(par.quando).every(([chave, valor]) => chaves[chave] === valor),
  )?.motivo;
}
