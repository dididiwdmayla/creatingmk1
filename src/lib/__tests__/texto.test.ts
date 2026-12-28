import { describe, expect, it } from "vitest";

import { textoDeBusca } from "../texto";

describe("textoDeBusca", () => {
  it("ignora acento, caixa, pontuação e espaço sobrando", () => {
    expect(textoDeBusca("  Barbearia do  ZÉ — Centro! ")).toBe("barbearia do ze centro");
    expect(textoDeBusca("D'Água & Cia.")).toBe("d agua cia");
  });

  it("só pontuação vira vazio", () => {
    expect(textoDeBusca(" - ")).toBe("");
  });
});
