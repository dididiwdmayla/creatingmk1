import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ARTES, caminhoArte, caminhoFoto, origemDaImagem, SLOTS_AUTOMOTIVA } from "@/components/demos/automotiva/artes";
import { AUTOMOTIVA_COMPOSICAO_CSS } from "@/components/demos/automotiva/composicao";
import type { Lead } from "@/lib/leads/types";
import { montarDemoDataAvulsa } from "../avulsas/identidade";
import { contrasteWcag } from "../contraste";
import { montarDemoData } from "../montar";
import { skinsDoNicho } from "../nicho";
import { getSkin } from "../registry";
import type { DemoDataPatch } from "../types";
import { exemploDaSkin } from "../variantes";

/** Contrato próprio da `automotiva-reflexo`: foto por variante, a do cliente no lugar e identidade. */
const skin = getSkin("automotiva-reflexo")!;
const TEMAS = skin.themePresets.map((t) => [t.id, t] as const);
const Skin = await skin.componente();
const lead = { placeId: "p", nome: "Garagem Norte", status: "novo" } as unknown as Lead;

function html(temaId: string, patch?: DemoDataPatch) {
  const theme = skin.themePresets.find((t) => t.id === temaId)!;
  return renderToStaticMarkup(
    <Skin data={montarDemoData(exemploDaSkin(skin, temaId), lead, patch, skin.id)} theme={theme} />,
  ).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "");
}

describe.each(TEMAS)("automotiva-reflexo / %s", (id, theme) => {
  const arte = theme.automotiva!.arte;

  it("mostra a foto da própria variante em todos os slots, com texto alternativo próprio", () => {
    const pagina = html(id);
    for (const slot of SLOTS_AUTOMOTIVA) expect(pagina).toContain(`src="${caminhoFoto(arte, slot)}"`);
    expect(pagina).not.toContain("data-ea-foto");
    expect(pagina).not.toContain(".svg");
    const alts = exemploDaSkin(skin, id).imagensAlt!;
    for (const slot of SLOTS_AUTOMOTIVA) expect(pagina).toContain(`alt="${alts[slot]}"`);
    for (const outra of skin.variantes!.filter((v) => v.id !== id)) {
      for (const slot of SLOTS_AUTOMOTIVA) expect(outra.exemplo.imagensAlt![slot]).not.toBe(alts[slot]);
    }
  });

  it('modo "gráfico" continua mostrando a arte da variante', () => {
    const pagina = html(id, { imagensModo: "grafico" });
    for (const slot of SLOTS_AUTOMOTIVA) expect(pagina).toContain(`src="${caminhoArte(arte, slot)}"`);
    expect(pagina).not.toContain("/foto/");
  });

  it("foto do cliente substitui a nossa e entra em moldura comum", () => {
    const foto = "https://exemplo.test/carro.webp";
    const pagina = html(id, { imagens: { hero: foto, pintura: foto, roda: foto, interior: foto } });
    expect(pagina.split(foto).length - 1).toBeGreaterThanOrEqual(4);
    expect(pagina).not.toContain("/demos/automotiva/");
    expect(pagina).not.toContain("data-ea-base");
    // Quatro molduras mais a seção de abertura, que troca de composição.
    expect(pagina.match(/data-ea-foto=""/g)).toHaveLength(5);
  });

  it("todo o conteúdo sai no HTML do servidor, visível", () => {
    const pagina = html(id);
    const exemplo = exemploDaSkin(skin, id);
    for (const secao of ["hero", "resultado", "processo", "duvidas"]) {
      for (const item of exemplo.secoes[secao].itens!) {
        expect(pagina).toContain(item.titulo);
        expect(pagina).toContain(item.texto!);
      }
    }
    expect(pagina).not.toMatch(/opacity:\s*0/);
  });

  it("depoimento só aparece quando o operador cadastra", () => {
    expect(html(id)).not.toContain("ea-provas");
    const pagina = html(id, { depoimentos: [{ autor: "Cliente Real", texto: "Ficou ótimo", nota: 5 }] });
    expect(pagina).toContain("Cliente Real");
    expect(pagina).toContain("Ficou ótimo");
  });

  it("botão: WhatsApp → telefone → nenhum; e nada fica órfão só com telefone", () => {
    expect(html(id)).not.toContain("ea-botao");
    const data = montarDemoDataAvulsa(exemploDaSkin(skin, id), { nome: "Lima", telefone: "(44) 3222-1111" }, skin.id);
    const pagina = renderToStaticMarkup(<Skin data={data} theme={theme} />).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "");
    expect(pagina).toContain('href="tel:4432221111"');
    expect(pagina).not.toContain("WhatsApp");
    expect([...pagina.matchAll(/data-ea-dado="([^"]+)"/g)].map((m) => m[1])).toEqual(["telefone"]);
  });

  it("a cópia de exemplo não promete prazo de duração, dureza nem garantia", () => {
    expect(JSON.stringify(exemploDaSkin(skin, id))).not.toMatch(/\b9H\b|garanti|\d+ (anos|meses)|melhor da (cidade|região)|especialista|leva e traz|parcel|\d+x\b/i);
  });

  it("texto, texto suave e destaque passam 4,5:1 nas três superfícies", () => {
    const p = theme.paleta;
    for (const fundo of [p.fundo, p.fundoAlt, p.fundoElevado]) {
      for (const cor of [p.texto, p.textoSuave, p.destaque]) {
        expect(contrasteWcag(cor, fundo), `${cor} sobre ${fundo}`).toBeGreaterThanOrEqual(4.5);
      }
    }
    expect(contrasteWcag(p.destaqueInk, p.destaque)).toBeGreaterThanOrEqual(4.5);
  });
});

describe("automotiva-reflexo: artes, movimento e nicho", () => {
  it("as 17 artes existem, são SVG sem texto embutido e cabem no orçamento", () => {
    const publico = path.join(process.cwd(), "public");
    const arquivos = [
      ...Object.keys(ARTES).flatMap((arte) =>
        SLOTS_AUTOMOTIVA.map((slot) => caminhoArte(arte as keyof typeof ARTES, slot)),
      ),
      caminhoArte("farol", "hero-luz"),
    ];
    expect(new Set(arquivos).size).toBe(17);
    for (const arquivo of arquivos) {
      expect(origemDaImagem(arquivo)).toBe("arte");
      const caminho = path.join(publico, arquivo);
      expect(existsSync(caminho), arquivo).toBe(true);
      expect(statSync(caminho).size, arquivo).toBeLessThan(130 * 1024);
      // Texto dentro do SVG não é editável nem traduzível.
      expect(readFileSync(caminho, "utf8"), arquivo).not.toMatch(/<text|<image|<script/);
    }
  });

  it("a única animação é a do farol, uma vez e só por opacity (na foto e na arte)", () => {
    const quadros = [...AUTOMOTIVA_COMPOSICAO_CSS.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1]);
    expect(quadros.sort()).toEqual(["ea-acende", "ea-clareia", "ea-pulso"]);
    const acende = AUTOMOTIVA_COMPOSICAO_CSS.match(/@keyframes ea-acende \{.*\}/)![0];
    expect(AUTOMOTIVA_COMPOSICAO_CSS).toContain("@keyframes ea-clareia { from { opacity: .45; } }");
    expect(acende).not.toMatch(/transform|filter/);
    expect(AUTOMOTIVA_COMPOSICAO_CSS).not.toContain("infinite");
  });

  it.each(["estética automotiva", "Estetica Automotiva", "lava-jato", "lava rápido", "car detailing", "polimento automotivo"])(
    "nicho %s encontra a skin",
    (nicho) => expect(skinsDoNicho(nicho).map((s) => s.id)).toEqual([skin.id]),
  );

  // Estética de pele e unhas é outra skin (`estetica-estudio-nove`).
  it.each(["estética", "clínica de estética", "esteticista"])("nicho %s NÃO encontra a skin", (nicho) =>
    expect(skinsDoNicho(nicho).map((s) => s.id)).not.toContain(skin.id),
  );
});
