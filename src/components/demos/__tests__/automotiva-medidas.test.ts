import { describe, expect, it } from "vitest";

import { larguraDaPalavra } from "@/components/demos/automotiva/medidas";
import { FAIXA, FAROL } from "@/components/demos/automotiva/themes";

describe("automotiva: largura do nome", () => {
  it("mede a letra, não a conta: na Anybody, Garagem passa de 1em por letra", () => {
    expect(larguraDaPalavra("Garagem Central", "faixa", FAIXA)).toBeGreaterThan("Garagem".length);
    expect(larguraDaPalavra("Lilili", "faixa", FAIXA)).toBeLessThan("Lilili".length);
  });

  it("vale a palavra mais larga, e acento não soma", () => {
    expect(larguraDaPalavra("WM Paraná", "faixa", FAIXA)).toBe(larguraDaPalavra("Parana", "faixa", FAIXA));
  });

  it("o farol mede em caixa alta, como o CSS escreve", () => {
    expect(larguraDaPalavra("garagem", "farol", FAROL)).toBe(larguraDaPalavra("GARAGEM", "farol", FAROL));
  });

  it("fonte trocada no editor usa o pior caso, e entreletra alarga", () => {
    const trocada = { ...FAIXA, heroTitulo: { ...FAIXA.heroTitulo, fonte: "var(--font-demo-montserrat)" } };
    const aberta = { ...trocada, heroTitulo: { ...trocada.heroTitulo, espacamento: 0.1 } };
    expect(larguraDaPalavra("Garagem", "faixa", aberta)).toBeGreaterThan(larguraDaPalavra("Garagem", "faixa", trocada));
  });
});
