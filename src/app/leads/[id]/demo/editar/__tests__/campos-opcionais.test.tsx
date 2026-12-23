import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { aplicarPatch, montarDemoData } from "@/lib/demos/montar";
import { montarPatch } from "@/lib/demos/patch";
import { SKINS } from "@/lib/demos/registry";
import type { SkinDefinition } from "@/lib/demos/types";
import { validateLeadDemoInput } from "@/lib/demos/validate";
import { PainelConteudo } from "../paineis";

const base = SKINS[0];
const painel = (skin: SkinDefinition) =>
  renderToStaticMarkup(
    <PainelConteudo
      dados={skin.demoDataExemplo}
      skin={skin}
      abertos={{ negocio: true, servicos: true, depoimentos: true }}
      setAberto={() => {}}
      atualizar={() => {}}
    />,
  );

describe("controles opcionais do editor", () => {
  it("registro profissional só aparece na skin que o declara", () => {
    expect(painel({ ...base, camposIdentidade: undefined })).not.toContain("Registro profissional");
    const html = painel({ ...base, camposIdentidade: ["registroProfissional"] });
    expect(html).toContain('id="campo-registroProfissional"');
    // E entra na frase dos campos que somem quando esvaziados.
    expect(html).toMatch(/Já [^<]*Registro profissional[^<]*esvaziados/);
  });

  it("semPreco tira o preço; sem depoimento no exemplo e sem a seção, o grupo sai", () => {
    expect(painel(base)).toContain('id="campo-servicos.0.preco"');
    // A barbearia nasce sem depoimento: a seção no contrato mantém o grupo.
    expect(base.demoDataExemplo.depoimentos).toEqual([]);
    expect(painel(base)).toContain("Adicionar depoimento");
    const html = painel({
      ...base,
      semPreco: true,
      secoes: base.secoes.filter((secao) => secao.id !== "depoimentos"),
      demoDataExemplo: { ...base.demoDataExemplo, depoimentos: [] },
    });
    expect(html).not.toContain("campo-servicos.0.preco");
    expect(html).toContain('id="campo-servicos.0.nome"');
    expect(html).not.toContain("Adicionar depoimento");
  });
});

describe("registroProfissional no patch e na validação", () => {
  it("vai e volta, e esvaziar grava vazio explícito", () => {
    const exemplo = montarDemoData(base.demoDataExemplo, undefined, undefined, base.id);
    const patch = montarPatch(exemplo, { ...exemplo, registroProfissional: "OAB/PR 0.000" }, base);
    expect(patch).toEqual({ registroProfissional: "OAB/PR 0.000" });
    const efetivo = aplicarPatch(exemplo, patch);
    expect(efetivo.registroProfissional).toBe("OAB/PR 0.000");
    expect(montarPatch(efetivo, { ...efetivo, registroProfissional: " " }, base)).toEqual({
      registroProfissional: "",
    });
  });

  it("o PUT aceita texto e recusa outro tipo", () => {
    const corpo = (registroProfissional: unknown) => ({
      skinId: base.id,
      themeId: base.themeDefault.id,
      dados: { registroProfissional },
    });
    expect(validateLeadDemoInput(corpo("CRC/PR 0")).dados.registroProfissional).toBe("CRC/PR 0");
    expect(() => validateLeadDemoInput(corpo(12))).toThrow();
  });
});
