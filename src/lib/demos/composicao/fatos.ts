import { ordemEfetiva, secoesVisiveis } from "../estrutura";
import type { DemoData, SkinSecaoDef } from "../types";
import { ABERTURA } from "./declaracao";
import type { ComposicaoDaSkin, Fatos, FatosSecao, OrientacaoFoto } from "./types";

/** As imagens de template moram todas sob `/demos/`; o resto foi enviado. */
export function ehFotoPropria(src: string | undefined): boolean {
  return Boolean(src) && !src!.startsWith("/demos/");
}

export function orientacaoDe(
  medida: { largura: number; altura: number } | undefined,
): OrientacaoFoto | undefined {
  if (!medida || !(medida.largura > 0) || !(medida.altura > 0)) return undefined;
  const razao = medida.largura / medida.altura;
  if (razao > 1.15) return "deitada";
  if (razao < 0.87) return "pe";
  return "quadrada";
}

interface ItemLido {
  nome?: string;
  preco: boolean;
  descricao: boolean;
}

function itensDaSecao(decl: ComposicaoDaSkin, id: string, data: DemoData): ItemLido[] {
  const lista = decl.secoes[id].lista ?? "itens";
  if (lista === "servicos")
    return data.servicos.map((s) => ({
      nome: s.nome,
      preco: s.precoValor !== undefined || Boolean(s.precoPrefixo ?? s.preco),
      descricao: Boolean(s.descricao),
    }));
  if (lista === "depoimentos")
    return data.depoimentos.map((d) => ({ nome: d.autor, preco: false, descricao: true }));
  return (data.secoes[id]?.itens ?? []).map((i) => ({
    nome: i.titulo,
    preco: false,
    descricao: Boolean(i.texto),
  }));
}

export interface EntradaFatos {
  decl: ComposicaoDaSkin;
  secoes: SkinSecaoDef[];
  /** O conteúdo MONTADO (exemplo ← lead ← patch), o mesmo que vai à página. */
  data: DemoData;
  /** A ordem de `data` foi arrumada à mão na aba Estrutura? Então ela vence a do motor. */
  ordemAMao?: boolean;
}

export function fatosDoComercio({ decl, secoes, data, ordemAMao }: EntradaFatos): Fatos {
  const porSecao: Record<string, FatosSecao> = {};
  for (const id of Object.keys(decl.secoes)) {
    const itens = itensDaSecao(decl, id, data);
    porSecao[id] = {
      itens: itens.length,
      nomeMax: itens.reduce((m, i) => Math.max(m, i.nome?.length ?? 0), 0),
      comPreco: itens.filter((i) => i.preco).length,
      comDescricao: itens.filter((i) => i.descricao).length,
    };
  }
  const visiveis = secoesVisiveis(secoes, data).filter(
    (id) =>
      id !== ABERTURA &&
      decl.secoes[id] &&
      !(decl.secoes[id].someVazia && porSecao[id].itens === 0),
  );
  const fotos: Fatos["fotos"] = {};
  for (const [espaco, src] of Object.entries(data.imagens)) {
    const orientacao = orientacaoDe(data.imagensFoco?.[espaco]);
    fotos[espaco] = { propria: ehFotoPropria(src), ...(orientacao && { orientacao }) };
  }
  return {
    nome: data.nome,
    secoes: porSecao,
    fotos,
    visiveis,
    ...(ordemAMao && {
      ordemDaPessoa: ordemEfetiva(secoes, data.ordemSecoes).filter((id) => id !== ABERTURA),
    }),
  };
}
