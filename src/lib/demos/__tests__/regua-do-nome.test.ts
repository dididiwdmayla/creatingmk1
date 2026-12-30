import { describe, expect, it } from "vitest";

import letras from "@/components/demos/barbearia3/letras.json";
import { larguraDe, medirNome } from "@/components/demos/barbearia3/nome";
import { larguraReal, letrasQueCabem, type FonteMedida } from "@/components/demos/barbearia3/regua";

const NOMES = [
  "Corte Certo", "WM Barber", "Mr. Beard", "Dom Ramon Barbershop", "Zé", "Oito", "MAMMA", "Moura", "Seu Antônio", "Navalha 12",
  "Barba & Prosa", "Gentlemen's Cut", "BARBEARIA WMW", "Willmar Emmanuel Wommack", "Oficina e Escritório Bartolomeu Vasconce",
];

describe("régua do nome", () => {
  it("toda fonte tem todas as letras, com largura plausível", () => {
    const quantas = Object.keys(letras.degrade).length;
    for (const [fonte, tabela] of Object.entries(letras)) {
      expect(Object.keys(tabela), fonte).toHaveLength(quantas);
      for (const [letra, largura] of Object.entries(tabela)) expect(largura, `${fonte} ${letra}`).toBeGreaterThan(0.1);
      expect(tabela.W, fonte).toBeGreaterThan(tabela.i * 1.8);
    }
  });

  it("acento não alarga e sinal desconhecido conta como o mais largo", () => {
    expect(larguraReal("degrade", "ção")).toBeCloseTo(larguraReal("degrade", "cao"));
    expect(larguraReal("degrade", "€")).toBe(letras.degrade.W);
  });

  // A folha divide a largura por `letras × média`: a conta nunca pode dar menos do que a linha ocupa.
  it.each([["degrade", 0.52], ["couro", 0.6], ["folhinha", 0.665], ["pente", 0.335]] as [FonteMedida, number][])("%s: a linha cabe com folga em todo nome", (fonte, media) => {
    for (const nome of NOMES) {
      const { linhas, maior } = medirNome(nome, undefined, (l) => letrasQueCabem(fonte, l, media, larguraDe(l)));
      expect(linhas.join(" ")).toBe(nome);
      for (const linha of linhas) expect(maior * media, `${fonte} ${linha}`).toBeGreaterThanOrEqual(larguraReal(fonte, linha));
    }
  });

  it("onde a estimativa já sobrava, nada muda", () => {
    expect(letrasQueCabem("degrade", "Barbearia", 0.52, larguraDe("Barbearia"), -0.025)).toBe(larguraDe("Barbearia"));
    expect(letrasQueCabem("degrade", "Certo", 0.52, larguraDe("Certo"), -0.025)).toBeGreaterThan(larguraDe("Certo"));
  });
});
