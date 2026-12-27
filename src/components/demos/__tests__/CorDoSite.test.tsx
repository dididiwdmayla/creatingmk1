import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { PainelTema } from "@/app/leads/[id]/demo/editar/paineis";
import { patchCriacaoLote } from "@/lib/demos/lote";
import { SKINS } from "@/lib/demos/registry";
import type { TemaPatch } from "@/lib/demos/types";

import { configDemoInicial, ConfigDemoCampos, trocarSkin } from "../ConfigDemoCampos";

const nada = () => {};

function abaTema(skinIndex: number, tema: TemaPatch) {
  const skin = SKINS[skinIndex];
  return renderToStaticMarkup(
    <PainelTema
      skinId={skin.id}
      onSkinChange={nada}
      skin={skin}
      themeId={skin.themeDefault.id}
      setThemeId={nada}
      tema={tema}
      setTema={nada}
      idioma="pt-BR"
      idiomaPadrao="pt-BR"
      setIdioma={nada}
    />,
  );
}

describe("Cor do site na aba Tema", () => {
  it.each(SKINS.map((s, i) => [s.id, i] as const))("%s: o bloco vem antes da cor dos botões", (_, i) => {
    const html = abaTema(i, {});
    const bloco = html.indexOf("Cor do site");
    expect(bloco).toBeGreaterThan(-1);
    expect(html).not.toContain("Cor primária");
    const botoes = html.indexOf(SKINS[i].themeDefault.lancheria ? "Comida — preço e pedido" : "Cor dos botões");
    expect(botoes).toBeGreaterThan(bloco);
    expect(html).toContain(">Cores da personalidade<");
    expect(html).not.toContain("Voltar às cores");
    expect(html.match(/aria-label="(Vermelho|Vinho|Laranja|Amarelo|Verde|Verde-escuro|Azul|Azul-marinho|Roxo|Preto)"/g)).toHaveLength(10);
  });

  it("com a cor escolhida, oferece voltar e a cor dos botões parte da cor do site", () => {
    const html = abaTema(0, { corSite: "#1b6fd8" });
    expect(html).toContain("Voltar às cores da personalidade");
    expect(html).not.toContain(`>${SKINS[0].themeDefault.paleta.destaque}<`);
  });

  it("avisa em uma linha quando a cor precisou andar muito", () => {
    const avisos = SKINS.map((_, i) => abaTema(i, { corSite: "#14284f" })).filter((html) =>
      html.includes("Nesta personalidade a cor fica mais clara, para o texto continuar legível."),
    );
    expect(avisos.length).toBeGreaterThan(0);
  });
});

describe("Cor do site na demo avulsa", () => {
  it("o controle é opcional: sem cor, nada vai no patch", () => {
    const config = configDemoInicial();
    expect(patchCriacaoLote(config)).toEqual({ dados: {} });
    expect(patchCriacaoLote({ ...config, corSite: "#c8102e" })).toEqual({ dados: {}, tema: { corSite: "#c8102e" } });
  });

  it("trocar de skin mantém a cor escolhida", () => {
    expect(trocarSkin({ ...configDemoInicial(), corSite: "#c8102e" }, SKINS[1].id).corSite).toBe("#c8102e");
  });

  it("só o formulário da avulsa mostra o controle, logo depois do preset", () => {
    const campos = (comCorDoSite?: boolean) =>
      renderToStaticMarkup(
        <ConfigDemoCampos config={configDemoInicial()} onChange={nada} comCorDoSite={comCorDoSite} />,
      );
    expect(campos()).not.toContain("Cor do site");
    const html = campos(true);
    expect(html.indexOf("Cor do site")).toBeGreaterThan(html.indexOf("Preset de tema"));
    expect(html.indexOf("Cor do site")).toBeLessThan(html.indexOf("Efeito de fundo"));
  });
});
