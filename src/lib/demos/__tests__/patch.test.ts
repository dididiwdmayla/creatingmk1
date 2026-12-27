import { describe, expect, it } from "vitest";

import { aplicarPatch, montarDemoData } from "../montar";
import { montarPatch } from "../patch";
import { DEFAULT_SKIN, getSkin } from "../registry";
import type { DemoData } from "../types";
import { exemploDaSkin } from "../variantes";

/**
 * montarPatch é o inverso de aplicarPatch: o patch gerado, aplicado sobre
 * a base, tem que reproduzir o estado editado — e ser MÍNIMO (nada de
 * regravar o que é igual ao template).
 *
 * BASE passa por montarDemoData (não é o exemplo cru) porque é isso que o
 * editor de fato usa como `atual`/`base` — com `imagens` já resolvido pelo
 * `imagensModo` default ("foto"). Usar o exemplo cru aqui faria TODO slot
 * de imagem "diferir" da base computada por montarPatch (SVG vs. foto) e
 * entrar no patch por engano.
 */
const BASE = montarDemoData(DEFAULT_SKIN.demoDataExemplo);

function clone(data: DemoData): DemoData {
  return structuredClone(data);
}

describe("montarPatch", () => {
  it("sem edição, patch vazio", () => {
    expect(montarPatch(BASE, clone(BASE), DEFAULT_SKIN)).toEqual({});
  });

  it("campo de topo editado entra; igual à base ou esvaziado sai", () => {
    const atual = clone(BASE);
    atual.slogan = "Novo slogan";
    atual.endereco = ""; // esvaziado → volta ao padrão (fora do patch)
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch).toEqual({ slogan: "Novo slogan" });
  });

  it("listas (servicos/itens) entram inteiras quando mudam", () => {
    const atual = clone(BASE);
    atual.servicos[0] = { ...atual.servicos[0], preco: "R$ 999" };
    atual.secoes.filosofia = {
      ...atual.secoes.filosofia,
      itens: [{ titulo: "SÓ UM PILAR" }],
    };
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.servicos).toHaveLength(BASE.servicos.length);
    expect(patch.servicos?.[0].preco).toBe("R$ 999");
    expect(patch.secoes?.filosofia).toEqual({ itens: [{ titulo: "SÓ UM PILAR" }] });
    expect(patch.depoimentos).toBeUndefined();
  });

  it("campo de seção editado gera diff só daquele campo", () => {
    const atual = clone(BASE);
    atual.secoes.hero = { ...atual.secoes.hero, titulo: "OUTRO TÍTULO." };
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.secoes).toEqual({ hero: { titulo: "OUTRO TÍTULO." } });
  });

  it("animacaoEntrada entra no diff; ausente (padrão do template) fica fora", () => {
    const atual = clone(BASE);
    atual.secoes.filosofia = { ...atual.secoes.filosofia, animacaoEntrada: "deslizar-esquerda" };
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.secoes).toEqual({ filosofia: { animacaoEntrada: "deslizar-esquerda" } });

    // Aplicado sobre a base, reproduz o estado editado (inverso de aplicarPatch).
    const efetivo = montarDemoData(BASE, undefined, patch);
    expect(efetivo.secoes.filosofia.animacaoEntrada).toBe("deslizar-esquerda");
  });

  it("oculta entra quando difere da base, nos dois sentidos", () => {
    const skin = getSkin("lancheria-2")!;
    const baseDe = (id: string) => montarDemoData(exemploDaSkin(skin, id));
    const pratico = baseDe("lancheria-pratico");
    expect(pratico.secoes.sugestoes.oculta).toBe(true);
    expect(montarPatch(pratico, clone(pratico), skin)).toEqual({});

    // "Exibir" na aba Estrutura grava `undefined`; na base, a seção é oculta.
    for (const oculta of [undefined, false]) {
      const atual = clone(pratico);
      atual.secoes.sugestoes = { ...atual.secoes.sugestoes, oculta };
      const patch = montarPatch(pratico, atual, skin);
      expect(patch).toEqual({ secoes: { sugestoes: { oculta: false } } });
      expect(aplicarPatch(pratico, patch).secoes.sugestoes.oculta).toBe(false);
    }

    // Base que já mostra: exibir não é edição.
    const diner = baseDe("lancheria-diner");
    const atual = clone(diner);
    atual.secoes.sugestoes = { ...atual.secoes.sugestoes, oculta: false };
    expect(montarPatch(diner, atual, skin)).toEqual({});
  });

  it("oculta=true entra; alinhamento só quando difere do natural da skin", () => {
    const atual = clone(BASE);
    atual.secoes.ritual = { ...atual.secoes.ritual, oculta: true };
    atual.secoes.filosofia = { ...atual.secoes.filosofia, alinhamento: "centro" };
    // "esquerda" é o natural (primeira alignOption) → não entra.
    atual.secoes.agendamento = { ...atual.secoes.agendamento, alinhamento: "esquerda" };
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.secoes?.ritual).toEqual({ oculta: true });
    expect(patch.secoes?.filosofia).toEqual({ alinhamento: "centro" });
    expect(patch.secoes?.agendamento).toBeUndefined();
  });

  it("animacao=false entra no diff (inclusive em seção fixa); true/ausente fica fora", () => {
    const atual = clone(BASE);
    atual.secoes.ritual = { ...atual.secoes.ritual, animacao: false };
    atual.secoes.hero = { ...atual.secoes.hero, animacao: false };
    atual.secoes.filosofia = { ...atual.secoes.filosofia, animacao: true };
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.secoes?.ritual).toEqual({ animacao: false });
    expect(patch.secoes?.hero).toEqual({ animacao: false });
    // Ligada é o default — nada a persistir.
    expect(patch.secoes?.filosofia).toBeUndefined();

    const efetivo = montarDemoData(BASE, undefined, patch);
    expect(efetivo.secoes.ritual.animacao).toBe(false);
    expect(efetivo.secoes.hero.animacao).toBe(false);
    expect(efetivo.secoes.filosofia.animacao).toBeUndefined();
  });

  it("imagens: só os slots que apontam para longe do template", () => {
    const atual = clone(BASE);
    atual.imagens.hero = "https://storage.googleapis.com/b/demos/A/hero-1.webp";
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.imagens).toEqual({
      hero: "https://storage.googleapis.com/b/demos/A/hero-1.webp",
    });
  });

  it('imagensModo: "grafico" entra no patch; "foto" (default) fica fora', () => {
    const paraGrafico = clone(BASE);
    paraGrafico.imagensModo = "grafico";
    expect(montarPatch(BASE, paraGrafico, DEFAULT_SKIN).imagensModo).toBe("grafico");

    const emFoto = clone(BASE);
    emFoto.imagensModo = "foto";
    expect(montarPatch(BASE, emFoto, DEFAULT_SKIN).imagensModo).toBeUndefined();
  });

  it("trocar de modo sem subir foto nenhuma não gera diff de imagens (só imagensModo)", () => {
    const atual = clone(BASE);
    atual.imagensModo = "grafico";
    // Simula o que o EditorClient faz ao trocar de modo: reescreve os
    // slots que ainda seguiam a base antiga pra base do novo modo.
    for (const slot of Object.keys(atual.imagens)) {
      atual.imagens[slot] = DEFAULT_SKIN.demoDataExemplo.imagens[slot];
    }
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.imagensModo).toBe("grafico");
    expect(patch.imagens).toBeUndefined();
  });

  it("upload real de verdade continua no diff mesmo com o modo trocado", () => {
    const atual = clone(BASE);
    atual.imagensModo = "grafico";
    for (const slot of Object.keys(atual.imagens)) {
      atual.imagens[slot] = DEFAULT_SKIN.demoDataExemplo.imagens[slot];
    }
    atual.imagens.hero = "https://storage.googleapis.com/b/demos/A/hero-1.webp";
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.imagensModo).toBe("grafico");
    expect(patch.imagens).toEqual({
      hero: "https://storage.googleapis.com/b/demos/A/hero-1.webp",
    });
  });

  it("videos: só entram slots que apontam pra longe da base (ausente = sem vídeo)", () => {
    const atual = clone(BASE);
    atual.videos = { titulo: "https://storage.googleapis.com/b/demos/A/video-titulo-1.mp4" };
    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    expect(patch.videos).toEqual({
      titulo: "https://storage.googleapis.com/b/demos/A/video-titulo-1.mp4",
    });

    expect(montarPatch(BASE, clone(BASE), DEFAULT_SKIN).videos).toBeUndefined();
  });

  it("ordemSecoes entra só quando difere da ordem default", () => {
    const ordemDefault = DEFAULT_SKIN.secoes.filter((s) => !s.fixa).map((s) => s.id);
    const igual = clone(BASE);
    igual.ordemSecoes = [...ordemDefault];
    expect(montarPatch(BASE, igual, DEFAULT_SKIN).ordemSecoes).toBeUndefined();

    const trocada = clone(BASE);
    trocada.ordemSecoes = [...ordemDefault].reverse();
    expect(montarPatch(BASE, trocada, DEFAULT_SKIN).ordemSecoes).toEqual(
      [...ordemDefault].reverse(),
    );
  });

  it("round-trip: aplicar o patch sobre a base reproduz o estado editado", () => {
    const atual = clone(BASE);
    atual.nome = "BARBEARIA DO ZÉ";
    atual.servicos = atual.servicos.slice(0, 2);
    atual.secoes.equipe = { ...atual.secoes.equipe, oculta: true };
    atual.ordemSecoes = DEFAULT_SKIN.secoes
      .filter((s) => !s.fixa)
      .map((s) => s.id)
      .reverse();

    const patch = montarPatch(BASE, atual, DEFAULT_SKIN);
    const reaplicado = montarDemoData(BASE, undefined, patch);
    expect(reaplicado.nome).toBe("BARBEARIA DO ZÉ");
    expect(reaplicado.servicos).toEqual(atual.servicos);
    expect(reaplicado.secoes.equipe.oculta).toBe(true);
    expect(reaplicado.ordemSecoes).toEqual(atual.ordemSecoes);
  });
});
