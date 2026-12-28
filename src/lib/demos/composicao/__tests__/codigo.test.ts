import { describe, expect, it } from "vitest";

import {
  codigoDaComposicao,
  compor,
  composicaoOriginal,
  lerCodigo,
  versaoDeHoje,
} from "..";
import { DECL, PERSONAS, comercio } from "./skinDeMentira";

describe("código da combinação", () => {
  it("vai e volta, e é curto", () => {
    for (let n = 0; n < 1500; n++) {
      const personalidade = PERSONAS[n % 2];
      const { composicao } = compor({
        decl: DECL,
        personalidade,
        fatos: comercio(n),
        semente: `c${n}`,
      });
      const codigo = codigoDaComposicao(DECL, composicao);
      expect(codigo).toMatch(/^SM-[0-9A-HJKMNP-TV-Z]{6,9}$/);
      const lido = lerCodigo(DECL, codigo);
      expect(lido).toEqual({
        ok: true,
        formatos: composicao.formatos,
        acabamento: composicao.acabamento,
        ordem: composicao.ordem,
      });
    }
  }, 60_000);

  it("aceita minúscula, espaço e letra parecida; recusa letra trocada e outro template", () => {
    const codigo = codigoDaComposicao(DECL, composicaoOriginal(DECL, "dia"));
    expect(lerCodigo(DECL, ` ${codigo.toLowerCase()} `).ok).toBe(true);
    expect(lerCodigo(DECL, codigo.replace(/0/g, "O").replace(/1/g, "l")).ok).toBe(true);
    const trocada = codigo.slice(0, -2) + (codigo.at(-2) === "Z" ? "Y" : "Z") + codigo.at(-1);
    expect(lerCodigo(DECL, trocada).ok).toBe(false);
    expect(lerCodigo(DECL, codigo.replace("SM", "AD"))).toMatchObject({
      ok: false,
      erro: expect.stringContaining("outro template"),
    });
    expect(lerCodigo(DECL, "qualquer coisa").ok).toBe(false);
  });

  it("código antigo continua valendo quando a skin ganha um formato", () => {
    const antigo = codigoDaComposicao(DECL, compor({ decl: DECL, personalidade: "dia", fatos: comercio(5), semente: "v" }).composicao);
    const novaSecao = {
      ...DECL.secoes.galeria,
      formatos: [...DECL.secoes.galeria.formatos, { ...DECL.secoes.galeria.formatos[0], id: "novo" }],
    };
    const crescida = { ...DECL, secoes: { ...DECL.secoes, galeria: novaSecao } };
    const v2 = { ...crescida, codigo: { prefixo: "SM", versoes: [...DECL.codigo.versoes, versaoDeHoje(crescida)] } };
    expect(lerCodigo(v2, antigo)).toEqual(lerCodigo(DECL, antigo));
    const comNovo = { ...composicaoOriginal(v2, "dia") };
    comNovo.formatos.galeria = "novo";
    const codigo = codigoDaComposicao(v2, comNovo);
    expect(codigo.startsWith("SM2-")).toBe(true);
    expect(lerCodigo(v2, codigo)).toMatchObject({ ok: true, formatos: { galeria: "novo" } });
    expect(lerCodigo(DECL, codigo)).toMatchObject({ ok: false });
  });
});
