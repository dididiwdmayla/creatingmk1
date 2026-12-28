import { existsSync, statSync } from "node:fs";
import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ADVOCACIA_REGRAS_TEXTO } from "@/components/demos/advocacia/regras";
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

/** Contrato próprio da `advocacia-acervo`: publicidade regulada e identidade. */
const skin = getSkin("advocacia-acervo")!;
const TEMAS = skin.themePresets.map((t) => [t.id, t] as const);
const Skin = await skin.componente();

const leadVazio = { placeId: "p", nome: "Lima", status: "novo" } as unknown as Lead;

function html(temaId: string, lead?: Lead, patch?: DemoDataPatch) {
  const theme = skin.themePresets.find((t) => t.id === temaId)!;
  return renderToStaticMarkup(
    <Skin data={montarDemoData(exemploDaSkin(skin, temaId), lead, patch, skin.id)} theme={theme} />,
  ).replace(/<style\b[^>]*>[\s\S]*?<\/style>/g, "");
}

/** Só o conteúdo de exemplo, em texto corrido. */
const copia = (temaId: string) => JSON.stringify([exemploDaSkin(skin, temaId), exemploDaSkin(skin, temaId, undefined, "ambos")]);

describe.each(TEMAS)("advocacia-acervo / %s", (id, theme) => {
  it("lead sem identidade: nenhum literal fictício do material bruto", () => {
    const pagina = html(id, leadVazio);
    for (const literal of ["Coutinho", "Sarmento", "Sarandi", "desde 2004", "OAB/PR", "Helena", "Rafael", "Acervo", "CEP", "@"]) {
      expect(pagina, literal).not.toContain(literal);
    }
  });

  it("registroProfissional aparece com o rótulo; vazio, somem os dois", () => {
    const cheio = html(id, leadVazio, { registroProfissional: "OAB/PR 12.345" });
    expect(cheio).toContain("OAB/PR 12.345");
    expect(cheio).toContain("Registro profissional");
    for (const patch of [undefined, { registroProfissional: "" }]) {
      const vazio = html(id, leadVazio, patch);
      expect(vazio).not.toContain("Registro profissional");
      expect(vazio).not.toContain('data-demo-slot="registroProfissional"');
    }
  });

  it("nunca desenha preço nem depoimento, mesmo com o dado preenchido", () => {
    const pagina = html(id, leadVazio, {
      servicos: [{ nome: "Direito Civil", preco: "R$ 987", precoPrefixo: "Sob consulta", precoValor: 987 }],
      depoimentos: [{ autor: "Fulana", texto: "Ganhei a causa", nota: 5 }],
    });
    expect(pagina).toContain("Direito Civil");
    expect(pagina).not.toMatch(/R\$|987|Sob consulta|Fulana|Ganhei/);
  });

  it("botão: WhatsApp com mensagem pronta → telefone → nenhum; nunca formulário", () => {
    const whats = html(id, { ...leadVazio, telefoneIntl: "+55 44 98888-7777" } as Lead);
    expect(whats).toMatch(/https:\/\/wa\.me\/5544988887777\?text=[^"]*Lima/);
    const telefone = html(id, leadVazio, { telefone: "(44) 3222-1111", whatsapp: "" });
    expect(telefone).toMatch(/<a href="tel:4432221111"[^>]*class="ad-botao"/);
    // Sem WhatsApp, nenhum botão promete WhatsApp.
    expect(telefone).not.toContain("WhatsApp");
    expect(html(id, leadVazio)).not.toContain("ad-botao");
    expect(whats).not.toMatch(/<form|<input/);
  });

  it("só com nome e telefone, nenhum rótulo de dado fica órfão", () => {
    const data = montarDemoDataAvulsa(
      exemploDaSkin(skin, id),
      { nome: "Lima", telefone: "(44) 3222-1111" },
      skin.id,
    );
    const pagina = renderToStaticMarkup(<Skin data={data} theme={theme} />);
    expect(pagina).not.toMatch(/<dd[^>]*>\s*<\/dd>/);
    const slots = [...pagina.matchAll(/data-ad-dado="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(slots)).toEqual(new Set(["telefone"]));
  });

  it("todo o conteúdo sai no HTML do servidor, visível", () => {
    const pagina = html(id, leadVazio);
    const exemplo = exemploDaSkin(skin, id);
    for (const secao of ["metodo", "duvidas", "artigos", "escritorio"]) {
      for (const item of exemplo.secoes[secao].itens!) {
        expect(pagina).toContain(item.titulo);
        expect(pagina).toContain(item.texto!);
      }
    }
    expect(pagina).not.toMatch(/opacity:\s*0/);
  });

  it("a cópia de exemplo obedece às próprias regras e serve para um ou vários", () => {
    const texto = copia(id);
    expect(texto).not.toMatch(/s[óo]ci[oa]s?\b|\bmelhor(es)? (escrit|advog|caminho)|gratuit|desconto|garant|especialista|R\$|Google/i);
    expect(texto).not.toMatch(/nossos advogados|nossa equipe|\bequipe\b|\bmeu escrit|\beu\b/i);
    // "OAB" só na resposta de honorários, e sem estado.
    expect(texto).not.toMatch(/OAB\//);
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

describe("advocacia-acervo: IA e registro", () => {
  it("as regras entram nos três níveis da sugestão e na tradução", () => {
    const conteudo = extrairConteudoTraduzivel(skin.demoDataExemplo, skin);
    const prompts = [
      ...(["toque-leve", "equilibrado", "completo"] as const).map((n) => montarPromptSugestao(skin, leadVazio, n)),
      montarPromptTraducaoDemo(conteudo, "es-AR", skin),
    ];
    for (const prompt of prompts) {
      expect(prompt).toContain("RESTRIÇÕES OBRIGATÓRIAS");
      for (const regra of ADVOCACIA_REGRAS_TEXTO) expect(prompt).toContain(regra);
    }
  });

  it.each(["advocacia", "advogado", "advogada", "advogados", "Escritório de Advocacia", "escritório jurídico"])(
    "nicho %s encontra a skin",
    (nicho) => expect(skinsDoNicho(nicho).map((s) => s.id)).toEqual([skin.id]),
  );

  it("gravuras: dois tons no disco, dentro do orçamento de peso", () => {
    const dir = path.join(process.cwd(), "public/demos/advocacia/acervo");
    for (const nome of ["themis", "colunas", "codigos", "lacre", "louros", "pena", "balanca"]) {
      for (const tom of ["escura", "clara"]) {
        const arquivo = path.join(dir, `${nome}-${tom}.webp`);
        expect(existsSync(arquivo), arquivo).toBe(true);
        expect(statSync(arquivo).size).toBeLessThan((nome === "themis" ? 150 : 50) * 1024);
      }
    }
  });
});
