import { describe, expect, it } from "vitest";

import { lerImovel, precoDoImovel } from "../propriedade";
import { descreverImovel } from "../textos";

describe("lerImovel", () => {
  it("lê o formato novo", () => {
    expect(lerImovel("Casa à venda • 3 quartos · 2 vagas · 180 m² · rua tranquila")).toEqual({
      selo: "Casa à venda",
      tipo: "Casa",
      negocios: ["venda"],
      quartos: { numero: "3", rotulo: "quartos" },
      vagas: { numero: "2", rotulo: "vagas" },
      area: { numero: "180", rotulo: "m²" },
      extras: ["rua tranquila"],
    });
  });

  it("lê o texto das demos já salvas, sem adivinhar venda ou aluguel", () => {
    const antigo = lerImovel("Cobertura • 4 suítes · 420 m² · piscina");
    expect(antigo).toMatchObject({ tipo: "Cobertura", negocios: [], quartos: { numero: "4", rotulo: "suítes" }, area: { numero: "420" }, extras: ["piscina"] });
    expect(lerImovel("só um texto solto").extras).toEqual(["só um texto solto"]);
    expect(lerImovel("").extras).toEqual([]);
  });

  it.each([
    ["Apartamento para alugar • 2 quartos", "aluguel"],
    ["Apartment for rent • 2 bedrooms", "aluguel"],
    ["Wohnung zur Miete • 2 Zimmer", "aluguel"],
    ["Appartement à louer • 2 chambres", "aluguel"],
    ["Casa en venta • 3 dormitorios", "venda"],
    ["Casa in vendita • 3 camere", "venda"],
    ["Huis te koop • 3 kamers", "venda"],
  ])("%s", (texto, negocio) => {
    const lido = lerImovel(texto);
    expect(lido.negocios).toEqual([negocio]);
    expect(lido.quartos).toBeDefined();
  });

  it("venda ou aluguel no mesmo imóvel vale para os dois", () => {
    expect(lerImovel("Sala para venda ou aluguel • 40 m²").negocios.toSorted()).toEqual(["aluguel", "venda"]);
  });
});

it("preço redondo sai sem centavos; quebrado, com", () => {
  const preco = (precoValor: number, porMes?: string) => {
    const p = precoDoImovel({ nome: "", preco: "", precoValor }, "pt-BR", "BRL", porMes);
    return `${p.valor}${p.sufixo ?? ""}`.replace(/\s/g, " ");
  };
  expect(preco(499000)).toBe("R$ 499.000");
  expect(preco(1999, "/mês")).toBe("R$ 1.999/mês");
  expect(preco(1999.5)).toBe("R$ 1.999,50");
});

it("a mensagem chama o imóvel do jeito que se fala", () => {
  const que = (d: string, idioma?: string) => descreverImovel(lerImovel(d), "Nome", idioma);
  expect(que("Casa à venda • 3 quartos")).toBe("a casa de 3 quartos");
  expect(que("Studio para alugar • 1 quarto")).toBe("o studio de 1 quarto");
  expect(que("3 quartos")).toBe('o imóvel "Nome"');
  expect(que("Casa à venda • 3 quartos", "en-US")).toBe('"Nome"');
});
