import { oQueFalta } from "./atende";
import { ABERTURA, FECHO, formatoDe, motivoReprovado, existeNa, parReprovado } from "./declaracao";
import type { Acabamento, ComposicaoDaSkin, Fatos, FormatoSecao } from "./types";

/**
 * As regras que descartam uma composição. Cada uma tem nome, para o teste,
 * o portão e a tela dizerem QUAL quebrou.
 */

export const REGRAS = [
  "pede",
  "vizinhas",
  "centro",
  "pontoAlto",
  "respiro",
  "ordem",
  "altura",
  "reprovada",
] as const;
export type Regra = (typeof REGRAS)[number];

/** O que a pessoa travou pode brigar entre si; estas cedem, as outras nunca. */
export const REGRAS_QUE_CEDEM: readonly Regra[] = [
  "altura",
  "respiro",
  "centro",
  "vizinhas",
  "ordem",
  "pontoAlto",
];

export const ALTURA_MIN = 0.75;
export const ALTURA_MAX = 1.2;

export interface Candidata {
  formatos: Record<string, string>;
  acabamento: Acabamento;
  ordem: readonly string[];
}

/** Abertura, seções à vista na ordem, contato por último se for o caso. */
export function pagina(ordem: readonly string[], fatos: Fatos): string[] {
  return [ABERTURA, ...ordem.filter((id) => fatos.visiveis.includes(id))];
}

export function alturaDaPagina(
  decl: ComposicaoDaSkin,
  personalidade: string,
  formatos: Record<string, string>,
  fatos: Fatos,
): number | undefined {
  const tabela = decl.alturas?.[personalidade];
  if (!tabela) return undefined;
  let total = 0;
  for (const secao of [ABERTURA, ...fatos.visiveis]) {
    const altura = tabela[secao]?.[formatos[secao]];
    if (!altura) return undefined;
    total += altura[0] + altura[1] * (fatos.secoes[secao]?.itens ?? 0);
  }
  return total;
}

/** Duas seções coladas brigam? (regras 2 e 5) */
export function brigamPorTipo(a: FormatoSecao, b: FormatoSecao): boolean {
  return a.tipo === b.tipo || (a.fundo !== "pagina" && a.fundo === b.fundo);
}

/** A posição (0 = abertura) cai na primeira metade da página? */
export function antesDaMetade(posicao: number, total: number): boolean {
  return posicao <= total / 2;
}

export function ordemServe(
  decl: ComposicaoDaSkin,
  ordem: readonly string[],
  fatos: Fatos,
): boolean {
  const secoes = pagina(ordem, fatos);
  if (secoes.includes(FECHO) && secoes[secoes.length - 1] !== FECHO) return false;
  const cedo = [...(decl.papeis?.prova ?? []), ...(decl.papeis?.preco ?? [])];
  return cedo.every((id) => {
    const posicao = secoes.indexOf(id);
    return posicao < 0 || antesDaMetade(posicao, secoes.length);
  });
}

/** Todas as regras que a candidata fere. Vazio = pode sair. */
export function regrasFeridas(
  decl: ComposicaoDaSkin,
  personalidade: string,
  candidata: Candidata,
  fatos: Fatos,
  travadas: readonly string[] = [],
): Regra[] {
  const feridas = new Set<Regra>();
  const secoes = pagina(candidata.ordem, fatos);
  const formatos = secoes.map((id) => formatoDe(decl, id, candidata.formatos[id]));

  secoes.forEach((id, i) => {
    const formato = formatos[i];
    if (!formato) {
      feridas.add("reprovada");
      return;
    }
    if (!travadas.includes(id)) {
      if (oQueFalta(id, formato, fatos)) feridas.add("pede");
      if (!existeNa(formato, personalidade) || motivoReprovado(formato, personalidade))
        feridas.add("reprovada");
    }
    const antes = formatos[i - 1];
    if (!antes) return;
    if (brigamPorTipo(antes, formato)) feridas.add("vizinhas");
    if (antes.densa && formato.densa) feridas.add("respiro");
    const anteontem = formatos[i - 2];
    if (anteontem?.eixo === "centro" && antes.eixo === "centro" && formato.eixo === "centro")
      feridas.add("centro");
  });

  if (parReprovado(decl, personalidade, candidata.formatos, candidata.acabamento))
    feridas.add("reprovada");

  // Abertura e contato são moldura da página: o ponto alto mora entre eles,
  // e nunca colado em nenhum dos dois.
  const altos = formatos.flatMap((f, i) =>
    f?.peso === 3 && secoes[i] !== ABERTURA && secoes[i] !== FECHO ? [i] : [],
  );
  const fim = secoes.includes(FECHO) ? secoes.length - 1 : secoes.length;
  if (altos.length !== 1 || altos[0] <= 1 || altos[0] >= fim - 1) feridas.add("pontoAlto");

  if (!fatos.ordemDaPessoa && !ordemServe(decl, candidata.ordem, fatos)) feridas.add("ordem");

  const original = decl.original[personalidade];
  const altura = alturaDaPagina(decl, personalidade, candidata.formatos, fatos);
  const alturaOriginal = original && alturaDaPagina(decl, personalidade, original, fatos);
  if (altura !== undefined && alturaOriginal) {
    const razao = altura / alturaOriginal;
    if (razao < ALTURA_MIN || razao > ALTURA_MAX) feridas.add("altura");
  }
  return REGRAS.filter((r) => feridas.has(r));
}
