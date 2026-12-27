import { describe, expect, it } from "vitest";

import { pintarPaleta } from "../corSite";
import { SKINS } from "../registry";
import { aplicarTema } from "../tema";
import { validateLeadDemoInput } from "../validate";

const VERMELHO = "#c8102e";
const TODAS = SKINS.flatMap((skin) =>
  skin.themePresets.map((preset) => [`${skin.id}/${preset.id}`, preset] as const),
);

describe("cor do site no tema", () => {
  it.each(TODAS)("%s: sem a cor nada muda; com ela a paleta é a pintada", (_, preset) => {
    const sem = aplicarTema(preset, { raio: "12px" });
    expect(sem.corSite).toBeUndefined();
    // A calibrada monta a paleta a cada chamada, com ou sem cor (já era assim).
    if (preset.lancheria) expect(sem.paleta).toEqual(preset.paleta);
    else expect(sem.paleta).toBe(preset.paleta);

    const com = aplicarTema(preset, { corSite: VERMELHO });
    expect(com.corSite).toEqual({ cor: VERMELHO, origem: preset.paleta });
    expect(com.paleta).toEqual(pintarPaleta(preset.paleta, VERMELHO));
  });

  it("a cor dos botões entra por cima da cor do site", () => {
    const preset = SKINS[0].themeDefault;
    const tema = aplicarTema(preset, { corSite: VERMELHO, destaque: "#f7c600" });
    expect(tema.paleta.destaque).toBe("#f7c600");
    expect(tema.paleta.fundo).toBe(pintarPaleta(preset.paleta, VERMELHO).fundo);
  });

  it("na calibrada, quente e frio escolhidos à mão também ficam por cima", () => {
    const preset = TODAS.find(([, p]) => p.lancheria)![1];
    const tema = aplicarTema(preset, { corSite: VERMELHO, quente: "#f7c600" });
    expect(tema.paleta.destaque).toBe("#f7c600");
    expect(tema.paleta.destaqueInk).toBe("#111111");
    expect(tema.paleta.fundo).toBe(pintarPaleta(preset.paleta, VERMELHO).fundo);
  });

  it("cor que não é hex é ignorada na página", () => {
    const preset = SKINS[0].themeDefault;
    const tema = aplicarTema(preset, { corSite: "vermelho" });
    expect(tema.paleta).toBe(preset.paleta);
    expect(tema.corSite).toBeUndefined();
  });
});

/** Lead e avulsa passam pelo mesmo validador. */
describe("cor do site no que se salva", () => {
  it.each(SKINS.map((skin) => [skin.id, skin.themeDefault.id]))("%s aceita e guarda", (skinId, themeId) => {
    const { tema } = validateLeadDemoInput({ skinId, themeId, dados: {}, tema: { corSite: VERMELHO } });
    expect(tema).toEqual({ corSite: VERMELHO });
  });

  it.each(["vermelho", "#c8102", 12, null])("recusa %s com a mensagem das outras cores", (corSite) => {
    const skin = SKINS[0];
    expect(() =>
      validateLeadDemoInput({ skinId: skin.id, themeId: skin.themeDefault.id, dados: {}, tema: { corSite } }),
    ).toThrow(/tema\.corSite deve ser cor hex/);
  });
});
