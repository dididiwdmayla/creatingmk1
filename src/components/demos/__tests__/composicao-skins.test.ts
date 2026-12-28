import { describe, expect, it } from "vitest";

import {
  ABERTURA,
  EIXOS_ACABAMENTO,
  FECHO,
  codigoDaComposicao,
  compor,
  composicaoOriginal,
  existeNa,
  fatosDoComercio,
  formatosAprovados,
  impressaoDe,
  lerCodigo,
  oQueFalta,
  regrasFeridas,
  type Direcao,
  type Impressao,
} from "@/lib/demos/composicao";
import { ordemEfetiva } from "@/lib/demos/estrutura";
import { SKINS } from "@/lib/demos/registry";
import { exemploDaSkin } from "@/lib/demos/variantes";
import { resolverVisual } from "@/lib/demos/visual";

/**
 * O contrato de toda skin que declara composição, lido do registro: skin nova
 * entra aqui sozinha.
 */
const COM_COMPOSICAO = SKINS.filter((s) => s.composicao);

describe.each(COM_COMPOSICAO.map((s) => [s.id, s] as const))("composição de %s", (_, skin) => {
  const decl = skin.composicao!;
  const personalidades = (skin.variantes ?? skin.themePresets).map((p) => p.id);
  const secoes = skin.secoes.map((s) => s.id);
  const fatos = (id: string) => fatosDoComercio({ decl, secoes: skin.secoes, data: exemploDaSkin(skin, id) });

  it("declara toda seção da skin, e só elas", () => {
    expect(Object.keys(decl.secoes).sort()).toEqual([...secoes].sort());
    expect(Object.keys(decl.original).sort()).toEqual([...personalidades].sort());
  });

  it("o original de cada personalidade existe nela e abre a ordem que o template já tinha", () => {
    for (const p of personalidades) {
      for (const [secao, { formatos }] of Object.entries(decl.secoes)) {
        const formato = formatos.find((f) => f.id === decl.original[p][secao]);
        expect(formato && existeNa(formato, p), `${p}/${secao}`).toBe(true);
      }
      const deHoje = ordemEfetiva(skin.secoes, exemploDaSkin(skin, p).ordemSecoes);
      expect([ABERTURA, ...decl.ordens[decl.ordemOriginal[p]]], p).toEqual(deHoje);
    }
  });

  it("composição original devolve o tema e os dados de hoje", () => {
    for (const p of personalidades) {
      const hoje = resolverVisual(skin, { themeId: p });
      const { theme, exemplo } = resolverVisual(skin, { themeId: p, composicao: composicaoOriginal(decl, p) });
      expect({ ...theme, composicao: undefined, heroTitulo: undefined }).toEqual({ ...hoje.theme, composicao: undefined, heroTitulo: undefined });
      expect(exemplo).toEqual(hoje.exemplo);
    }
  });

  it("as ordens têm toda seção, com o contato no fim", () => {
    for (const ordem of decl.ordens) {
      expect([...ordem].sort()).toEqual(secoes.filter((id) => id !== ABERTURA).sort());
      expect(ordem.at(-1)).toBe(FECHO);
    }
  });

  it("no máximo uma célula em dez reprovada, sempre com motivo", () => {
    let total = 0;
    const motivos: string[] = [];
    for (const { formatos } of Object.values(decl.secoes))
      for (const f of formatos)
        for (const p of personalidades.filter((p) => existeNa(f, p))) {
          total++;
          const motivo = f.reprovado?.[p];
          if (motivo !== undefined) motivos.push(motivo);
        }
    expect(motivos.every((m) => m.length > 10)).toBe(true);
    expect(motivos.length / total).toBeLessThanOrEqual(0.1);
  });

  it("a altura de toda célula está medida", () => {
    for (const p of personalidades)
      for (const [secao, { formatos }] of Object.entries(decl.secoes))
        for (const f of formatos.filter((f) => existeNa(f, p)))
          expect(decl.alturas?.[p]?.[secao]?.[f.id]?.[0], `${p}/${secao}/${f.id}`).toBeGreaterThan(0);
  });

  it("a última versão do código cobre todos os formatos, valores e ordens", () => {
    const versao = decl.codigo.versoes.at(-1)!;
    for (const [secao, { formatos }] of Object.entries(decl.secoes)) expect(versao.formatos[secao]).toBe(formatos.length);
    for (const eixo of EIXOS_ACABAMENTO) expect(versao.acabamento[eixo] ?? 0).toBe(decl.acabamento[eixo]?.length ?? 0);
    expect(versao.ordens).toBe(decl.ordens.length);
  });

  it.each(personalidades)("%s: o motor acha saída sem ferir regra, em toda direção", (p) => {
    const usados = new Map<string, Set<string>>();
    for (const direcao of decl.direcoes as readonly Direcao[]) {
      const historico: Impressao[] = [];
      for (let i = 0; i < 40; i++) {
        const { composicao, cedeu } = compor({ decl, personalidade: p, fatos: fatos(p), semente: `t${i}`, direcao, historico });
        expect(cedeu).toEqual([]);
        historico.push(impressaoDe(decl, p, composicao));
        expect(regrasFeridas(decl, p, { ...composicao, ordem: composicao.ordem }, fatos(p)), `${direcao} ${i}`).toEqual([]);
        const lido = lerCodigo(decl, codigoDaComposicao(decl, composicao));
        expect(lido).toMatchObject({ ok: true, formatos: composicao.formatos, acabamento: composicao.acabamento, ordem: composicao.ordem });
        for (const [secao, formato] of Object.entries(composicao.formatos)) usados.set(secao, (usados.get(secao) ?? new Set()).add(formato));
      }
    }
    // Variedade de verdade: ao menos três desenhos por seção, ou todos os que
    // servem. Um quarto pode ficar de fora só pela regra da altura.
    for (const secao of Object.keys(decl.secoes)) {
      const servem = formatosAprovados(decl, secao, p).filter((f) => !oQueFalta(secao, f, fatos(p)));
      expect(usados.get(secao)!.size, secao).toBeGreaterThanOrEqual(Math.min(3, servem.length));
    }
    // São 120 páginas montadas: com a máquina cheia, passa dos 5 s de praxe.
  }, 30_000);
});
