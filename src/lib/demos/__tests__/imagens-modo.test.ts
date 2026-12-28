import { afterEach, describe, expect, it } from "vitest";

import { SLOTS_SEM_FOTO, baseImagemSlot, caminhoFotoDoSlot } from "../imagens-modo";
import { montarDemoData } from "../montar";

describe("caminhoFotoDoSlot", () => {
  it("deriva /demos/<pasta>/foto/<slot>.webp a partir do SVG do exemplo", () => {
    expect(caminhoFotoDoSlot("/demos/barbearia/hero.svg")).toBe(
      "/demos/barbearia/foto/hero.webp",
    );
    expect(caminhoFotoDoSlot("/demos/barbearia/agendamento-rapido.svg")).toBe(
      "/demos/barbearia/foto/agendamento-rapido.webp",
    );
  });

  it("undefined quando o caminho não segue a convenção /demos/<pasta>/<slot>.svg", () => {
    expect(caminhoFotoDoSlot("/demos/barbearia/hero.png")).toBeUndefined();
    expect(caminhoFotoDoSlot("hero.svg")).toBeUndefined();
    expect(caminhoFotoDoSlot("https://storage.example/lead/hero-123.jpg")).toBeUndefined();
  });
});

describe("baseImagemSlot", () => {
  afterEach(() => {
    delete SLOTS_SEM_FOTO["skin-teste-sem-foto"];
  });

  it('modo "grafico" sempre devolve o SVG, independente de foto existir', () => {
    expect(baseImagemSlot(undefined, "hero", "/demos/barbearia/hero.svg", "grafico", undefined)).toBe(
      "/demos/barbearia/hero.svg",
    );
  });

  it('modo "foto" devolve foto/<slot>.webp quando o slot não está em SLOTS_SEM_FOTO', () => {
    expect(baseImagemSlot("barbearia-editorial", "hero", "/demos/barbearia/hero.svg", "foto", undefined)).toBe(
      "/demos/barbearia/foto/hero.webp",
    );
  });

  it("slot listado em SLOTS_SEM_FOTO da skin cai no SVG mesmo em modo foto", () => {
    SLOTS_SEM_FOTO["skin-teste-sem-foto"] = ["hero"];
    expect(baseImagemSlot("skin-teste-sem-foto", "hero", "/demos/x/hero.svg", "foto", undefined)).toBe(
      "/demos/x/hero.svg",
    );
    // Outro slot da MESMA skin, fora da lista, continua resolvendo pra foto.
    expect(baseImagemSlot("skin-teste-sem-foto", "equipe", "/demos/x/equipe.svg", "foto", undefined)).toBe(
      "/demos/x/foto/equipe.webp",
    );
  });

  it("svgPath fora da convenção cai nele mesmo em modo foto (fallback seguro)", () => {
    expect(baseImagemSlot(undefined, "hero", "https://storage.example/lead/hero.jpg", "foto", undefined)).toBe(
      "https://storage.example/lead/hero.jpg",
    );
  });

  it("sem skinId (fixture avulsa) ainda resolve pela convenção do caminho", () => {
    expect(baseImagemSlot(undefined, "hero", "/demos/x/hero.svg", "foto", undefined)).toBe(
      "/demos/x/foto/hero.webp",
    );
  });

  it("a declaração da variante vence, por modo e por slot; o resto segue a regra geral", () => {
    const padrao = { foto: { hero: "/demos/x/foto/noite-hero.webp" } };
    const de = (slot: string, modo: "foto" | "grafico") =>
      baseImagemSlot("skin-x", slot, `/demos/x/${slot}.svg`, modo, padrao);
    expect(de("hero", "foto")).toBe("/demos/x/foto/noite-hero.webp");
    expect(de("hero", "grafico")).toBe("/demos/x/hero.svg");
    expect(de("equipe", "foto")).toBe("/demos/x/foto/equipe.webp");
  });
});

describe("imagensPadrao na montagem", () => {
  const exemplo = {
    nome: "x", servicos: [], depoimentos: [], secoes: {},
    imagens: { hero: "/demos/x/hero.svg" },
    imagensPadrao: { foto: { hero: "/demos/x/foto/noite-hero.webp" } },
  };

  it("a base usa a foto declarada e a enviada continua vencendo", () => {
    expect(montarDemoData(exemplo).imagens.hero).toBe("/demos/x/foto/noite-hero.webp");
    expect(montarDemoData(exemplo, undefined, { imagens: { hero: "/enviada.webp" } }).imagens.hero).toBe("/enviada.webp");
  });

  it("declaração vinda do patch não vale: ela é do template", () => {
    const patch = { imagensPadrao: { foto: { hero: "/outra.webp" } } };
    expect(montarDemoData(exemplo, undefined, patch).imagensPadrao).toEqual(exemplo.imagensPadrao);
  });
});
