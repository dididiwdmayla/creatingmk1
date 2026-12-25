import { expect, it } from "vitest";

import { desenhoGrandeReprova } from "../desenho.mjs";
import { ALVOS_QA } from "../temas.mjs";

it("desenho grande reprova na barbearia-editorial, menos na rolo, no pet shop refeito e em skin nova", () => {
  const reprovadas = ALVOS_QA.filter((a) => desenhoGrandeReprova(a.skinId, a.preset)).map((a) => a.id);
  expect(reprovadas).toEqual([
    ...["cadeira", "fachada", "tabela"].map((v) => `barbearia-editorial--${v}`),
    ...["escolha", "olhar", "visita", "tabela"].map((v) => `petshop-focinho-feliz--${v}`),
  ]);
  expect(desenhoGrandeReprova("skin-que-ainda-nao-existe", "qualquer")).toBe(true);
});
