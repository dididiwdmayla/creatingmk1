import { existsSync, statSync } from "node:fs";
import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ESTETICA_REGRAS_TEXTO } from "@/components/demos/estetica/regras";
import { montarPromptSugestao } from "@/lib/ai/sugestao";
import { extrairConteudoTraduzivel, montarPromptTraducaoDemo } from "@/lib/ai/traducaoDemo";
import type { Lead } from "@/lib/leads/types";
import { montarDemoDataAvulsa } from "../avulsas/identidade";
import { contrasteWcag } from "../contraste";
import { montarDemoData } from "../montar";
import { skinsDoNicho } from "../nicho";
import { getSkin } from "../registry";
import type { DemoDataPatch } from "../types";
import { exemploDaSkin } from "../variantes";

/** Contrato próprio da `estetica-estudio-nove`: identidade, cuidado e quatro desenhos. */
const skin = getSkin("estetica-estudio-nove")!;
const TEMAS = skin.themePresets.map((t) => [t.id, t] as const);
const Skin = await skin.componente();

const leadVazio = { placeId: "p", nome: "Lima", status: "novo" } as unknown as Lead;

function html(temaId: string, lead?: Lead, patch?: DemoDataPatch) {
  const theme = skin.themePresets.find((t) => t.id === temaId)!;
  return renderToStaticMarkup(
    <Skin data={montarDemoData(exemploDaSkin(skin, temaId), lead, patch, skin.id)} theme={theme} />,
  );
}
const semEstilo = (s: string) => s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "");

describe.each(TEMAS)("estetica-estudio-nove / %s", (id, theme) => {
  it("lead sem identidade: nenhum literal fictício do material bruto", () => {
    const pagina = semEstilo(html(id, leadVazio));
    for (const literal of ["Estúdio Nove", "Maringá", "Acácias", "98888", "Lívia Nascimento", "Marina Kato", "Lívia", "Kato", "CEP", "@"]) {
      expect(pagina, literal).not.toContain(literal);
    }
  });

  it("o nome do negócio é o único h1, dentro do hero", () => {
    const pagina = semEstilo(html(id, { ...leadVazio, nome: "Lima" } as Lead));
    const titulos = [...pagina.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
    expect(titulos).toHaveLength(1);
    expect(titulos[0][1].replace(/<[^>]+>/g, "")).toBe("Lima");
  });

  it("todo serviço mostra contraindicação e cuidado posterior", () => {
    const exemplo = exemploDaSkin(skin, id);
    const pagina = semEstilo(html(id, leadVazio)).replace(/<[^>]+>/g, "");
    expect(exemplo.servicos).toHaveLength(9);
    for (const servico of exemplo.servicos) {
      const linhas = servico.descricao!.split("\n");
      expect(linhas.some((l) => l.startsWith("Contraindicação: ")), servico.nome).toBe(true);
      expect(linhas.some((l) => l.startsWith("Depois: ")), servico.nome).toBe(true);
      for (const linha of linhas) expect(pagina).toContain(linha);
    }
  });

  it("sem depoimentos, mesmo com o dado preenchido", () => {
    expect(exemploDaSkin(skin, id).depoimentos).toEqual([]);
    const pagina = html(id, leadVazio, { depoimentos: [{ autor: "Fulana", texto: "Resultado incrível", nota: 5 }] });
    expect(pagina).not.toMatch(/Fulana|Resultado incrível/);
  });

  it("registroProfissional aparece só quando existe", () => {
    expect(html(id, leadVazio, { registroProfissional: "Registro 123" })).toContain("Registro 123");
    expect(semEstilo(html(id, leadVazio))).not.toContain('data-demo-slot="registroProfissional"');
  });

  it("só com nome e telefone, nenhum rótulo de dado fica órfão", () => {
    const data = montarDemoDataAvulsa(exemploDaSkin(skin, id), { nome: "Lima", telefone: "(44) 3222-1111" }, skin.id);
    const pagina = semEstilo(renderToStaticMarkup(<Skin data={data} theme={theme} />));
    expect(pagina).not.toMatch(/<dd[^>]*>\s*<\/dd>/);
    expect(pagina).toContain('href="tel:4432221111"');
    expect(pagina).not.toContain("wa.me");
  });

  it("a cópia não promete resultado e serve para quem atende só ou com equipe", () => {
    // Nas duas versões: a de sempre e a de quem agenda pelo site.
    const texto = JSON.stringify([exemploDaSkin(skin, id), exemploDaSkin(skin, id, undefined, "ambos")]);
    expect(texto).not.toMatch(/garant|milagr|rejuvenesc|\b[oa]s? melhor(es)?\b|resultado (certo|imediato)|gratuit|desconto/i);
    expect(texto).not.toMatch(/nossa equipe|nossos profissionais|\beu\b|\bminhas? /i);
  });

  it("leva só o próprio desenho no HTML, sem nascer invisível", () => {
    const pagina = html(id, leadVazio);
    expect(pagina).toContain(`data-es-desenho="${theme.estetica!.desenho}"`);
    const marcas = { pauta: "canvas", leque: "@keyframes es-abre", azulejo: "@keyframes es-assenta", toalha: "@keyframes es-desenrola" };
    for (const [desenho, marca] of Object.entries(marcas)) {
      if (desenho === "pauta") continue;
      expect(pagina.includes(marca), marca).toBe(desenho === theme.estetica!.desenho);
    }
    expect(pagina).not.toMatch(/opacity:\s*0\s*[;}]/);
  });

  it("todo par de cor usado como texto passa 4,5:1", () => {
    const p = theme.paleta;
    const [a2, a3] = [p.acentoSecundario!, p.acentoTerciario!];
    const pares: [string, string][] = [[p.destaqueInk, p.destaque]];
    for (const fundo of [p.fundo, p.fundoAlt, p.fundoElevado]) {
      for (const cor of [p.texto, p.textoSuave, p.destaque]) pares.push([cor, fundo]);
    }
    // Cores que cada desenho usa como superfície de texto.
    const proprios: Record<string, [string, string][]> = {
      pauta: [],
      leque: [[p.texto, a2], [p.fundoElevado, a3], [p.fundoElevado, p.texto], [p.fundo, p.texto], [p.fundoAlt, p.texto]],
      azulejo: [[p.texto, a2], [p.texto, a3], [p.fundoElevado, p.texto], [p.fundoElevado, p.destaque]],
      toalha: [[p.fundo, p.texto], [p.fundo, a2], [p.fundo, a3], [p.fundo, p.destaque]],
    };
    pares.push(...proprios[theme.estetica!.desenho]);
    for (const [cor, fundo] of pares) {
      expect(contrasteWcag(cor, fundo), `${cor} sobre ${fundo}`).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("estetica-estudio-nove: conjunto e registro", () => {
  it("quatro desenhos, quatro fontes de título, quatro ordens, claro e escuro", () => {
    const temas = skin.themePresets;
    expect(temas.map((t) => t.id)).toEqual(["dia", "leque", "azulejo", "toalha"]);
    for (const de of [
      (t: (typeof temas)[number]) => t.estetica!.desenho,
      (t: (typeof temas)[number]) => t.fontes.display,
      (t: (typeof temas)[number]) => t.paleta.fundo,
    ]) {
      expect(new Set(temas.map(de)).size).toBe(4);
    }
    const ordens = skin.variantes!.map((v) => JSON.stringify(v.arranjo.ordem));
    expect(new Set(ordens).size).toBe(4);
    expect(new Set(skin.variantes!.map((v) => v.fundo))).toEqual(new Set(["claro", "escuro"]));
  });

  it("as regras entram nos três níveis da sugestão e na tradução", () => {
    const conteudo = extrairConteudoTraduzivel(skin.demoDataExemplo, skin);
    const prompts = [
      ...(["toque-leve", "equilibrado", "completo"] as const).map((n) => montarPromptSugestao(skin, leadVazio, n)),
      montarPromptTraducaoDemo(conteudo, "es-AR", skin),
    ];
    for (const prompt of prompts) {
      expect(prompt).toContain("RESTRIÇÕES OBRIGATÓRIAS");
      for (const regra of ESTETICA_REGRAS_TEXTO) expect(prompt).toContain(regra);
    }
  });

  it.each([
    "estetica", "Estética", "esteticista", "clínica de estética", "centro de estética", "nail designer",
    "manicure", "design de unhas", "design de sobrancelhas", "sobrancelha",
  ])("nicho %s encontra a skin", (nicho) => expect(skinsDoNicho(nicho).map((s) => s.id)).toContain(skin.id));

  it.each(["salao de beleza", "Salão de Beleza", "cabeleireiro", "estetica automotiva", "Estética Automotiva"])(
    "nicho %s NÃO encontra a skin",
    (nicho) => expect(skinsDoNicho(nicho).map((s) => s.id)).not.toContain(skin.id),
  );

  it("miniatura própria por variante e fotos dentro do orçamento", () => {
    const dir = path.join(process.cwd(), "public/demos/estetica");
    for (const [id] of TEMAS) expect(statSync(path.join(dir, `${id}.jpg`)).size).toBeLessThan(80 * 1024);
    for (const slot of skin.demoDataExemplo.secoes.galeria.itens!.keys()) {
      expect(existsSync(path.join(dir, `foto/galeria-${slot + 1}.webp`))).toBe(true);
    }
  });
});
