import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SKINS } from "@/lib/demos/registry";
import { aplicarTema as resolverTema } from "@/lib/demos/tema";
import { validateLeadDemoInput } from "@/lib/demos/validate";

import { BotaoWhatsapp, mostraBotaoWhatsapp } from "../BotaoWhatsapp";

const html = (props: Partial<Parameters<typeof BotaoWhatsapp>[0]> = {}) =>
  renderToStaticMarkup(<BotaoWhatsapp skinId="barbearia-editorial" theme={{}} idioma="pt-BR" {...props} />);

describe("botão de WhatsApp da demo", () => {
  it("toda skin tem um, por padrão, com e sem número", () => {
    for (const { id } of SKINS) {
      const proprio = ["petshop-focinho-feliz", "multimarcas-vortice"].includes(id);
      expect(mostraBotaoWhatsapp(id, {}, "+55 44 99999-0000"), id).toBe(!proprio);
      expect(mostraBotaoWhatsapp(id, {}, undefined), id).toBe(id !== "petshop-focinho-feliz");
    }
  });

  it("leva ao número da demo, com a mensagem pronta", () => {
    expect(html({ whatsapp: "+55 44 99999-0000" })).toMatch(/href="https:\/\/wa\.me\/5544999990000\?text=\w/);
    expect(html()).toMatch(/href="https:\/\/wa\.me\/\?text=\w/);
  });

  it("em skin de pedido vai para a esquerda, só o ícone, longe do \"+\" dos itens", () => {
    const pedido = html({ skinId: "lancheria-2" });
    expect(pedido).toContain('class="d-zap d-zap-pedido"');
    expect(pedido).not.toContain("<b>");
    expect(pedido).toContain("aria-label=");
    expect(html()).toContain('class="d-zap"');
  });

  it("esconder no editor tira de verdade, e chega até o tema", () => {
    expect(html({ theme: { botaoWhatsapp: false } })).toBe("");
    const preset = SKINS[0].themeDefault;
    expect(resolverTema(preset, { botaoWhatsapp: false }).botaoWhatsapp).toBe(false);
    expect(resolverTema(preset, {}).botaoWhatsapp).toBeUndefined();
  });

  it("a rota aceita esconder, e mais nada", () => {
    const corpo = (botaoWhatsapp: unknown) => ({
      skinId: SKINS[0].id,
      themeId: SKINS[0].themeDefault.id,
      dados: {},
      tema: { botaoWhatsapp },
    });
    expect(validateLeadDemoInput(corpo(false)).tema).toEqual({ botaoWhatsapp: false });
    expect(() => validateLeadDemoInput(corpo(true))).toThrow(/botaoWhatsapp/);
  });
});
