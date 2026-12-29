// @vitest-environment jsdom
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { padraoDoNicho } from "@/lib/simulacao/nichos";

import { agendaParaSkin } from "../agendaNaPagina";
import { falaEmWhatsapp, type ModoAgenda } from "../agendaPor";
import { SELETOR_ZAP } from "../marcaAgenda";
import { montarDemoData } from "../montar";
import { getTheme, SKINS } from "../registry";
import { aplicarTema } from "../tema";
import type { SkinDefinition } from "../types";
import { agendaDaVariante, exemploDaSkin } from "../variantes";

// A animação de entrada de algumas skins pergunta pela preferência de movimento.
window.matchMedia ??= ((media: string) => ({
  media,
  matches: false,
  addEventListener: () => {},
  removeEventListener: () => {},
})) as unknown as typeof window.matchMedia;

const TODAS = SKINS.flatMap((skin) => skin.themePresets.map((p) => [`${skin.id}/${p.id}`, skin, p.id] as const));
const CONTATO = 'a[href*="wa.me/"],a[href*="whatsapp.com/"],a[href^="whatsapp:"],form[action*="wa.me/"]';

async function pagina(skin: SkinDefinition, id: string, modo?: ModoAgenda) {
  const data = montarDemoData(exemploDaSkin(skin, id, undefined, modo), undefined, { whatsapp: "51999990000" }, skin.id);
  const theme = aplicarTema(getTheme(skin, id), undefined, skin.heroEscalaLimites);
  const agenda = agendaParaSkin(skin, id, modo);
  document.body.innerHTML = renderToStaticMarkup(createElement(await skin.componente(), { data, theme, agenda }));
  return document.body;
}

const classeDe = (el: Element) =>
  el.closest(SELETOR_ZAP) ? "zap" : (el.closest("[data-ag]")?.getAttribute("data-ag") ?? undefined);

describe("cada botão que leva ao WhatsApp tem classe", () => {
  it.each(TODAS)("%s", async (_, skin, id) => {
    const corpo = await pagina(skin, id, "ambos");
    const botoes = [...corpo.querySelectorAll(CONTATO)];
    // A lancheria-2 traz o carrinho dela; o que sobra de link é a linha do rodapé.
    expect(botoes.length).toBeGreaterThan(0);
    const semClasse = botoes.filter((el) => !classeDe(el)).map((el) => el.outerHTML.slice(0, 200));
    expect(semClasse).toEqual([]);
  });

  it.each(TODAS)("%s: sem modo escolhido, nenhuma marca na página", async (_, skin, id) => {
    const corpo = await pagina(skin, id);
    expect(corpo.querySelector("[data-ag],[data-ag-abre],[data-ag-min]")).toBeNull();
  });
});

describe("a declaração de cada personalidade", () => {
  const COM_AGENDA = TODAS.filter(([, skin, id]) => agendaDaVariante(skin, id));

  it("toda skin nova traz a sua, uma por personalidade com texto de mensagem", () => {
    // A lancheria-2 já pede pelo site e não fala em WhatsApp fora do carrinho.
    expect(SKINS.filter((s) => !s.agenda).map((s) => s.id)).toEqual(["lancheria-2"]);
    for (const skin of SKINS) {
      const ids = skin.themePresets.map((p) => p.id);
      expect(Object.keys(skin.agenda ?? {}).filter((id) => !ids.includes(id))).toEqual([]);
    }
  });

  it.each(COM_AGENDA)("%s: é do WhatsApp o botão que continua dizendo WhatsApp", (_, skin, id) => {
    const exemplo = exemploDaSkin(skin, id, undefined, "ambos");
    const dizem = Object.entries(exemplo.secoes).flatMap(([secao, s]) =>
      (["cta", "ctaSecundaria"] as const).filter((b) => falaEmWhatsapp(s[b])).map((b) => `${secao}.${b}`),
    );
    expect([...(agendaDaVariante(skin, id)?.botoesZap ?? [])].sort()).toEqual(dizem.sort());
  });

  it.each(COM_AGENDA)("%s: o que um botão abre existe no ramo", (_, skin, id) => {
    const { abre = {}, secoes = {} } = agendaDaVariante(skin, id)!;
    const { modulos } = padraoDoNicho(skin.nicho);
    expect(Object.values(abre).filter((m) => !modulos.includes(m))).toEqual([]);
    const exemplo = exemploDaSkin(skin, id);
    for (const [secao, textos] of Object.entries(secoes)) {
      const antes = exemplo.secoes[secao];
      expect(antes, secao).toBeDefined();
      // Só troca o que a personalidade já escreve: nenhum texto nasce do modo.
      for (const campo of ["rotulo", "titulo", "texto", "cta", "ctaSecundaria"] as const) {
        if (textos[campo] !== undefined) expect(antes[campo], `${secao}.${campo}`).toBeTruthy();
      }
      for (const i of Object.keys(textos.itens ?? {})) expect(antes.itens?.[Number(i)], `${secao}.${i}`).toBeDefined();
    }
  });
});
