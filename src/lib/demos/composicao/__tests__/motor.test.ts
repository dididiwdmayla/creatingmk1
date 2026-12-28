import { describe, expect, it } from "vitest";

import {
  ABERTURA,
  HISTORICO_MAX,
  codigoDaComposicao,
  compor,
  composicaoOriginal,
  distancia,
  ehNova,
  formatoDe,
  impressaoDe,
  oQueFalta,
  pagina,
  regrasFeridas,
  type Direcao,
  type Impressao,
} from "..";
import { DECL, PERSONAS, comercio } from "./skinDeMentira";

const DIRECOES: Direcao[] = ["sobria", "equilibrada", "marcante"];

describe("motor da composição", () => {
  it("nenhuma regra ferida em milhares de sementes", () => {
    for (let n = 0; n < 3000; n++) {
      const personalidade = PERSONAS[n % 2];
      const fatos = comercio(n);
      const { composicao, cedeu } = compor({
        decl: DECL,
        personalidade,
        fatos,
        semente: `s${n}`,
        direcao: DIRECOES[n % 3],
      });
      expect(cedeu, `semente s${n}`).toEqual([]);
      expect(regrasFeridas(DECL, personalidade, composicao, fatos), `semente s${n}`).toEqual([]);
    }
  }, 120_000);

  it("mesma entrada, mesma saída; semente diferente, arranjo diferente", () => {
    const pedido = { decl: DECL, personalidade: "dia", fatos: comercio(11), semente: "lead-1" };
    expect(compor(pedido)).toEqual(compor(pedido));
    const codigos = new Set(
      Array.from({ length: 30 }, (_, i) =>
        codigoDaComposicao(DECL, compor({ ...pedido, semente: `lead-${i}` }).composicao),
      ),
    );
    expect(codigos.size).toBeGreaterThan(27);
  });

  it("a semente é que decide: sem relógio nem Math.random", () => {
    const antes = Math.random;
    Math.random = () => {
      throw new Error("o motor chamou Math.random");
    };
    try {
      compor({ decl: DECL, personalidade: "dia", fatos: comercio(3), semente: "x" });
    } finally {
      Math.random = antes;
    }
  });

  it("respeita o que cada formato pede", () => {
    for (let n = 0; n < 400; n++) {
      const fatos = comercio(n);
      const { composicao } = compor({ decl: DECL, personalidade: "dia", fatos, semente: `p${n}` });
      for (const secao of pagina(composicao.ordem, fatos)) {
        const formato = formatoDe(DECL, secao, composicao.formatos[secao])!;
        expect(oQueFalta(secao, formato, fatos), `${secao}:${formato.id}`).toBeUndefined();
      }
    }
  });

  it("novidade respeitada em 100 demos seguidas do mesmo template", () => {
    const historico: Impressao[] = [];
    let novas = 0;
    for (let n = 0; n < 100; n++) {
      const visto = historico.slice(-HISTORICO_MAX);
      const r = compor({
        decl: DECL,
        personalidade: "dia",
        fatos: comercio(n),
        semente: `demo-${n}`,
        historico: visto,
      });
      const impressao = impressaoDe(DECL, "dia", r.composicao);
      for (const antiga of visto.slice(-2))
        expect(impressao.formatos[ABERTURA], `demo ${n}`).not.toBe(antiga.formatos[ABERTURA]);
      expect(r.nova).toBe(ehNova(DECL, impressao, visto));
      for (const antiga of visto) expect(distancia(DECL, impressao, antiga)).toBeGreaterThan(0.2);
      if (r.nova) novas++;
      historico.push(impressao);
    }
    expect(novas).toBeGreaterThanOrEqual(50);
  }, 60_000);

  it("sem candidata nova, fica a mais distante", () => {
    const fatos = comercio(1);
    const uma = compor({ decl: DECL, personalidade: "dia", fatos, semente: "a" });
    const cheio = Array.from({ length: 40 }, (_, i) =>
      impressaoDe(DECL, "dia", compor({ decl: DECL, personalidade: "dia", fatos, semente: `h${i}` }).composicao),
    );
    const r = compor({ decl: DECL, personalidade: "dia", fatos, semente: "a", historico: cheio });
    if (!r.nova) expect(r.distancia).toBeGreaterThanOrEqual(0);
    expect(r.composicao).not.toEqual(uma.composicao);
  });

  it("a próxima combinação respeita o que está travado, mesmo brigando", () => {
    for (let n = 0; n < 200; n++) {
      const fatos = comercio(n);
      const atual = {
        ...compor({ decl: DECL, personalidade: "dia", fatos, semente: `t${n}` }).composicao,
        travas: ["servicos", "sobre"],
      };
      const nova = compor({ decl: DECL, personalidade: "dia", fatos, semente: `u${n}`, atual }).composicao;
      expect(nova.formatos.servicos).toBe(atual.formatos.servicos);
      expect(nova.formatos.sobre).toBe(atual.formatos.sobre);
      expect(nova.travas).toEqual(["servicos", "sobre"]);
    }
    // Duas de peso 3 travadas: o ponto alto cede, e a página sai mesmo assim.
    const fatos = comercio(1);
    const atual = {
      ...composicaoOriginal(DECL, "dia"),
      formatos: { ...composicaoOriginal(DECL, "dia").formatos, sobre: "frase", processo: "numeros" },
      travas: ["sobre", "processo"],
    };
    const r = compor({ decl: DECL, personalidade: "dia", fatos, semente: "z", atual });
    expect(r.cedeu).toContain("pontoAlto");
    expect(r.composicao.formatos).toMatchObject({ sobre: "frase", processo: "numeros" });
  });

  it("a ordem arrumada à mão vence a do motor", () => {
    const ordemDaPessoa = ["duvidas", "sobre", "servicos", "galeria", "processo", "depoimentos", "contato"];
    const fatos = { ...comercio(1), ordemDaPessoa };
    const { composicao, cedeu } = compor({ decl: DECL, personalidade: "dia", fatos, semente: "o" });
    expect(cedeu).toEqual([]);
    expect(regrasFeridas(DECL, "dia", { ...composicao, ordem: ordemDaPessoa }, fatos)).toEqual([]);
  });
});
