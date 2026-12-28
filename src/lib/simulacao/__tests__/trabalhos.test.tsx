import { JSDOM } from "jsdom";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { montarDemoData } from "@/lib/demos/montar";
import { getTheme, SKINS } from "@/lib/demos/registry";
import type { DemoData, SkinDefinition } from "@/lib/demos/types";
import { exemploDaSkin } from "@/lib/demos/variantes";

import PROPORCOES from "../proporcoes.json";
import { ramoDoNicho } from "../ramos";
import { trabalhoDaDemo, TRABALHOS } from "../trabalhos";

/**
 * O contrato das skins com a área do dono: toda skin declara o que é trabalho
 * dele, todo espaço declarado existe, e foto e texto do mesmo número moram no
 * mesmo cartão. Skin nova sem declaração não passa daqui.
 */
type Medidas = Record<string, Record<string, Record<string, number>>>;

const lista = (data: DemoData, em: string) =>
  em === "servicos" ? data.servicos : em === "extras" ? data.lancheria?.extras : data.secoes[em.slice(7)]?.itens;

async function montar(skin: SkinDefinition, themeId: string): Promise<Document> {
  const data = exemploDaSkin(skin, themeId);
  const Componente = await skin.componente();
  const html = renderToStaticMarkup(<Componente data={data} theme={getTheme(skin, themeId)} />);
  return new JSDOM(html).window.document;
}

it("toda skin do registro declara, e nada sobra declarado", () => {
  expect(Object.keys(TRABALHOS).sort()).toEqual(SKINS.map((s) => s.id).sort());
});

describe.each(SKINS.map((s) => [s.id, s] as const))("%s", (id, skin) => {
  const { fotos, novo, capa } = TRABALHOS[id];
  const declarados = [...fotos.flatMap((g) => g.slots), ...novo.flatMap((l) => l.fotos ?? []), ...(capa ? [capa] : [])];

  it("todo espaço e toda lista existem no exemplo", () => {
    const data = exemploDaSkin(skin, skin.themeDefault.id);
    for (const slot of declarados) expect(data.imagens[slot], slot).toBeTruthy();
    for (const { secao } of fotos) expect(Object.keys(data.secoes), secao).toContain(secao);
    for (const em of [...fotos.flatMap((g) => g.texto ?? []), ...novo.map((l) => l.lista)]) {
      if (id === "petshop-focinho-feliz" && em === "secoes.galeria") continue; // legendas em branco no exemplo
      expect(lista(data, em)?.length, em).toBeGreaterThan(0);
    }
  });

  it("todo espaço foi medido em alguma variante, e toda variante tem medida", () => {
    const medidas = (PROPORCOES as Medidas)[id];
    expect(Object.keys(medidas ?? {}).sort()).toEqual(skin.themePresets.map((t) => t.id).sort());
    for (const slot of declarados) {
      expect(Object.values(medidas).some((m) => m[slot] > 0), slot).toBe(true);
    }
  });

  it("foto e texto do mesmo número estão no mesmo cartão", async () => {
    let conferidos = 0;
    for (const theme of skin.themePresets) {
      const doc = await montar(skin, theme.id);
      const itens = (texto: string) => lista(exemploDaSkin(skin, theme.id), texto) ?? [];
      for (const { slots, texto } of fotos) {
        if (!texto) continue;
        const nomes = itens(texto).map((x) => ("nome" in x ? x.nome : x.titulo));
        const doGrupo = slots.map((slot) => `img[data-demo-slot="imagens.${slot}"]`).join();
        slots.forEach((slot, i) => {
          const nome = nomes[i];
          const imagens = [...doc.querySelectorAll(`img[data-demo-slot="imagens.${slot}"]`)];
          if (!nome || imagens.length === 0) return;
          // O cartão é o maior bloco em volta da foto sem nenhuma outra do grupo.
          const cartoes = imagens.map((img) => {
            let cartao: Element = img;
            while (cartao.parentElement && cartao.parentElement.querySelectorAll(doGrupo).length === 1) cartao = cartao.parentElement;
            return cartao.textContent ?? "";
          });
          expect(cartoes.some((escrito) => escrito.includes(nome)), `${theme.id}: ${slot} com "${nome}"`).toBe(true);
          conferidos += 1;
        });
      }
    }
    expect(conferidos > 0).toBe(fotos.some((g) => g.texto));
  });
});

describe("o que cada demo mostra", () => {
  const de = (id: string, themeId?: string, mudar: (d: DemoData) => DemoData = (d) => d) => {
    const skin = SKINS.find((s) => s.id === id)!;
    const variante = themeId ?? skin.themeDefault.id;
    return trabalhoDaDemo({ skinId: id, variante, data: mudar(exemploDaSkin(skin, variante)) }, ramoDoNicho(skin.nicho), {
      temPreco: !skin.semPreco,
    });
  };

  it("lancheria-2 não oferece foto, e o item novo entra nos acompanhamentos", () => {
    expect(de("lancheria-2").fotos).toEqual([]);
    expect(de("lancheria-2").novo).toEqual({ listas: [{ em: "extras" }], preco: "sempre" });
  });

  it("seção escondida leva as fotos dela embora", () => {
    const sem = de("barbearia-editorial", undefined, (d) => ({ ...d, secoes: { ...d.secoes, equipe: { ...d.secoes.equipe, oculta: true } } }));
    expect(sem.fotos.map((f) => f.slot)).not.toContain("equipe-1");
    expect(de("barbearia-editorial").fotos.map((f) => f.slot)).toContain("equipe-1");
  });

  it("automotiva: a abertura é trocável nas quatro, e a grade mostra a foto da personalidade", () => {
    for (const id of ["farol", "prancha", "faixa", "gota"]) {
      const { fotos } = de("automotiva-reflexo", id, (d) => montarDemoData(d, undefined, {}, "automotiva-reflexo"));
      expect(Object.fromEntries(fotos.map((f) => [f.slot, f.url]))).toEqual(
        Object.fromEntries(["pintura", "roda", "interior", "hero"].map((s) => [s, `/demos/automotiva/foto/480/${id}-${s}.webp`])),
      );
    }
  });

  it("ramo por assunto nunca pergunta preço", () => {
    expect(de("advocacia-acervo").novo?.preco).toBeUndefined();
  });

  it("skin que não existe não tem área de fotos", () => {
    expect(trabalhoDaDemo({ skinId: "toString", variante: "", data: exemploDaSkin(SKINS[0], SKINS[0].themeDefault.id) }, ramoDoNicho("x"), { temPreco: true })).toEqual({ fotos: [] });
  });
});
