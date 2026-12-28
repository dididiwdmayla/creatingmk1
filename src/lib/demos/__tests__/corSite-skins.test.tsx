import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CORES_DA_FAIXA } from "@/components/demos/automotiva/artes";
import { CORES_DE_OBJETO as DA_BARBEARIA } from "@/components/demos/barbearia/desenhos";
import { CORES_DE_OBJETO as DA_BARBEARIA3 } from "@/components/demos/barbearia3/desenhos";

import { montarDemoData } from "../montar";
import { getTheme, SKINS } from "../registry";
import { aplicarTema } from "../tema";
import type { SkinDefinition, TemaPatch } from "../types";
import { exemploDaSkin } from "../variantes";

const TODAS = SKINS.flatMap((skin) => skin.themePresets.map((p) => [`${skin.id}/${p.id}`, skin, p.id] as const));

async function html(skin: SkinDefinition, id: string, patch?: TemaPatch): Promise<string> {
  const data = montarDemoData(exemploDaSkin(skin, id), undefined, undefined, skin.id);
  const theme = aplicarTema(getTheme(skin, id), patch, skin.heroEscalaLimites);
  return renderToStaticMarkup(createElement(await skin.componente(), { data, theme }));
}

/** O que tem cor própria no mundo e por isso não acompanha o letreiro. */
const DO_OBJETO = new Set([
  ...DA_BARBEARIA,
  ...DA_BARBEARIA3,
  // A faixa da página continua a do carro, que é foto.
  ...Object.values(CORES_DA_FAIXA),
  // Ferramentas da `rolo`: aço, madeira, cerda e plástico.
  ...["#dfe4e4", "#8d989b", "#1d2325", "#7a3b1a", "#a65a2c", "#f2ead8", "#b9a787", "#54402b", "#4d5a5e", "#b8402a"],
  // Cortiça e vidro do frasco da botica.
  ...["#b98a52", "#7d5527", "#0f2a1c", "#17492f", "#3f8a55", "#1d5a39", "#123524"],
]);

/** Diferença entre o maior e o menor canal: zero é cinza puro. */
function vivacidade(cor: string): number {
  const canais = cor.startsWith("#")
    ? (cor.length < 6 ? [...cor.slice(1, 4)].map((d) => d + d) : [1, 3, 5].map((i) => cor.slice(i, i + 2))).map((d) => parseInt(d, 16))
    : cor.match(/\d+/g)!.slice(0, 3).map(Number);
  return Math.max(...canais) - Math.min(...canais);
}

/** Até aqui o olho lê cinza (é o `#171110` escrito no pacote da lancheria-2). */
const QUASE_PRETO = 7;

describe("cor do site no HTML de cada personalidade", () => {
  // Letreiro preto dá site neutro: qualquer matiz que sobrar é cor escrita à
  // mão que não passou pela pintura.
  it.each(TODAS)("%s em preto: não sobra cor da personalidade", async (_, skin, id) => {
    // O verde do WhatsApp fica: sai só a variável dele, não a cor em geral.
    const pintado = (await html(skin, id, { corSite: "#000000" })).replace(/--ch-zap:#[0-9a-f]{6}/gi, "");
    const cores = pintado.match(/(?<=#|%23)[0-9a-f]{6}(?![\w-])|(?<=#|%23)[0-9a-f]{3,4}(?=[\s;,)"'])|rgba?\([^)v]*\)/gi) ?? [];
    const sobra = new Set(
      cores
        .map((c) => (c.startsWith("rgb") ? c : `#${c.toLowerCase()}`))
        .filter((c) => !DO_OBJETO.has(c) && vivacidade(c) > QUASE_PRETO),
    );
    expect([...sobra]).toEqual([]);
  });

  it("o botão de WhatsApp da chapa-burger continua no verde da skin", async () => {
    const skin = SKINS.find((s) => s.id === "lancheria-chapa-burger")!;
    for (const { id, paleta } of skin.themePresets) {
      expect(await html(skin, id, { corSite: "#c8102e" })).toContain(`--ch-zap:${paleta.acentoTerciario}`);
      expect(await html(skin, id)).not.toContain("--ch-zap:");
    }
  });

  it.each(TODAS)("%s sem a cor: o HTML não muda com o campo ausente", async (_, skin, id) => {
    const limpo = (s: string) => s.replace(/«[^»]*»|_[rR]_[\w]*_/g, "");
    expect(limpo(await html(skin, id, {}))).toBe(limpo(await html(skin, id, undefined)));
    expect(await html(skin, id, {})).not.toMatch(/--d-accent-texto:/);
  });
});
