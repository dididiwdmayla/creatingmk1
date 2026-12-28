import { expect, it } from "vitest";

import { desenhoGrandeReprova } from "../desenho.mjs";
import { ALVOS_QA } from "../temas.mjs";
import { VARIANTES_POR_SKIN } from "../variantes.mjs";

it("desenho grande reprova na barbearia-editorial, menos na rolo, e em skin nova", () => {
  const reprovadas = ALVOS_QA.filter((a) => desenhoGrandeReprova(a.skinId, a.preset)).map((a) => a.id);
  expect(reprovadas).toEqual([
    ...VARIANTES_POR_SKIN["automotiva-reflexo"].map((v) => `automotiva-reflexo--${v}`),
    ...["cadeira", "fachada", "tabela"].map((v) => `barbearia-editorial--${v}`),
    ...VARIANTES_POR_SKIN["imobiliaria-curada"].map((v) => `imobiliaria-curada--${v}`),
    ...VARIANTES_POR_SKIN["petshop-focinho-feliz"].map((v) => `petshop-focinho-feliz--${v}`),
  ]);
  expect(desenhoGrandeReprova("skin-que-ainda-nao-existe", "qualquer")).toBe(true);
});
