import { describe, expect, it } from "vitest";

import {
  adaptarComposicao,
  alternativasDaSecao,
  compor,
  normalizarComposicao,
  pagina,
  porQueFicouAssim,
  secoesComFaixa,
  trocarSecao,
  versaoDeHoje,
} from "..";
import { DECL, comercio } from "./skinDeMentira";

describe("depois de gravada", () => {
  const fatos = comercio(4);
  const gravada = compor({ decl: DECL, personalidade: "dia", fatos, semente: "g" }).composicao;

  it("formato que saiu do registro cai no original daquela seção, e só daquela", () => {
    const velha = { ...gravada, formatos: { ...gravada.formatos, sobre: "sumiu" } };
    const lida = normalizarComposicao(DECL, "dia", velha);
    expect(lida.formatos).toEqual({ ...gravada.formatos, sobre: DECL.original.dia.sobre });
  });

  it("formato reprovado depois continua em quem já publicou com ele", () => {
    const publicada = { ...gravada, formatos: { ...gravada.formatos, servicos: "tabela" } };
    expect(normalizarComposicao(DECL, "noite", publicada).formatos.servicos).toBe("tabela");
  });

  it("trocar de personalidade troca só o reprovado e diz por quê", () => {
    const publicada = {
      ...gravada,
      formatos: { ...gravada.formatos, servicos: "tabela" },
      acabamento: { ...gravada.acabamento, moldura: "arco" },
    };
    const { composicao, trocados } = adaptarComposicao(DECL, "noite", publicada, fatos);
    expect(trocados).toHaveLength(1);
    expect(trocados[0]).toMatchObject({ secao: "servicos", de: "Tabela", motivo: "contraste 4,3" });
    expect({ ...composicao.formatos, servicos: "" }).toEqual({ ...publicada.formatos, servicos: "" });
    expect(composicao.acabamento.moldura).not.toBe("arco");
  });

  it("trocar só esta dá a volta nos formatos que servem", () => {
    let atual = gravada;
    const vistos = new Set<string>();
    for (let i = 0; i < 8; i++) {
      atual = trocarSecao(DECL, "dia", atual, "galeria", fatos);
      vistos.add(atual.formatos.galeria);
      expect({ ...atual.formatos, galeria: "" }).toEqual({ ...gravada.formatos, galeria: "" });
    }
    expect(vistos.size).toBe(4);
    expect(alternativasDaSecao(DECL, "noite", gravada, "servicos", fatos).map((f) => f.id)).not.toContain("tabela");
  });

  it("de duas a quatro frases, sempre em português inteiro", () => {
    for (let n = 0; n < 300; n++) {
      const f = comercio(n);
      const { composicao } = compor({ decl: DECL, personalidade: "dia", fatos: f, semente: `q${n}` });
      const frases = porQueFicouAssim(DECL, composicao, f, { servicos: "Serviços", galeria: "Trabalhos", sobre: "Sobre", processo: "Processo" });
      expect(frases.length).toBeGreaterThanOrEqual(2);
      expect(frases.length).toBeLessThanOrEqual(4);
      for (const frase of frases) expect(frase).toMatch(/^[A-ZÀ-Ú].+\.$/);
    }
  });

  it("a faixa alternada nunca encosta em outra faixa nem em fundo alto", () => {
    const visiveis = pagina(gravada.ordem, fatos);
    const faixas = secoesComFaixa(
      DECL,
      { formatos: gravada.formatos, acabamento: { divisoria: "faixa" } },
      visiveis,
    );
    const posicoes = faixas.map((id) => visiveis.indexOf(id));
    posicoes.forEach((p, i) => i > 0 && expect(p - posicoes[i - 1]).toBeGreaterThan(1));
    expect(secoesComFaixa(DECL, undefined, visiveis)).toEqual([]);
  });

  it("a declaração do código acompanha as listas", () => {
    expect(DECL.codigo.versoes.at(-1)).toEqual(versaoDeHoje(DECL));
  });
});
