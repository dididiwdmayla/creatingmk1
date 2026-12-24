import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { describe, expect, it, vi } from "vitest";
import { aplicarPatch, montarDemoData } from "../montar";
import { montarPatch } from "../patch";
import { getSkin, getTheme } from "../registry";
import { aplicarTema } from "../tema";
import type { DemoData, Theme } from "../types";
import { validateLeadDemoInput } from "../validate";
import { exemploDaSkin, idThemeAtual } from "../variantes";
import type { Lead } from "@/lib/leads/types";

// Fora do Next não há `next/font`: basta saber QUAL arquivo cada identidade pede.
vi.mock("next/font/local", () => ({ default: ({ src }: { src: unknown }) => ({ variable: JSON.stringify(src) }) }));

const skin = getSkin("barbearia2-sul")!;
// Uma vez só, no topo: o componente é sob demanda no registro.
const Componente = await skin.componente();
const lead = { nome: "Barbearia Contrato Real", placeId: "qa", status: "novo" } as Lead;
const ids = skin.variantes!.map((v) => v.id);
const antigos = { musgo: "lateral", ardosia: "lateral", "ouro-da-meia-noite": "lateral", marfim: "parede" };

const luminancia = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)];
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
};
const normalizar = (s: string) => s.replace(/\s+/g, " ").trim();
const abrir = (data: DemoData, theme: Theme) =>
  new JSDOM(renderToStaticMarkup(createElement(Componente, { data, theme }))).window.document;
const slots = (doc: Document) => [...new Set([...doc.querySelectorAll("[data-demo-slot]")].map((e) => e.getAttribute("data-demo-slot")!))].sort();
const secoes = (doc: Document) => [...doc.querySelectorAll("[data-d-secao]")].map((e) => e.getAttribute("data-d-secao"));

it("mantém os ids de seção e os slots antigos; o contrato só cresceu em hero e casa", () => {
  expect(skin.secoes.map((s) => s.id)).toEqual(["hero", "manifesto", "servicos", "ritual", "galeria", "barbeiros", "agendamento", "contato"]);
  expect(Object.keys(skin.demoDataExemplo.imagens).sort()).toEqual(
    ["casa", "equipe-1", "equipe-2", "galeria-1", "galeria-2", "galeria-3", "galeria-4", "galeria-5", "hero"],
  );
});

describe.each(ids)("barbearia2-sul no HTML servido: %s", (id) => {
  const theme = getTheme(skin, id);
  const base = montarDemoData(exemploDaSkin(skin, id), lead, undefined, skin.id);

  it("lead só com nome: um h1 com o nome inteiro, todas as seções e nenhum dado inventado", () => {
    const doc = abrir(base, theme);
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(normalizar(doc.querySelector('[data-d-secao="hero"] h1')!.textContent!)).toBe(lead.nome);
    expect(secoes(doc).toSorted()).toEqual(skin.secoes.map((s) => s.id).toSorted());
    for (const campo of ["endereco", "telefone", "whatsapp", "horarios", "instagram", "cidade"]) {
      expect(doc.querySelector(`[data-demo-slot="${campo}"]`), campo).toBeNull();
    }
  });

  it("a abertura tem nome, o que a casa faz, foto e botão de agendar mesmo sem telefone", () => {
    const hero = abrir(base, theme).querySelector('[data-d-secao="hero"]')!;
    expect(hero.querySelector('[data-demo-slot="slogan"]')!.textContent).toMatch(/degradê/i);
    expect(hero.querySelector('img[data-demo-slot="imagens.hero"]')!.getAttribute("src")).toContain("/foto/");
    expect(hero.querySelector('a[data-demo-slot="secoes.hero.cta"]')!.getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
  });

  it("cada foto da galeria encontra o preço do serviço que ela mostra; serviço trocado não inventa preço", () => {
    const precos = (data: DemoData) => [...abrir(data, theme).querySelectorAll('[data-d-secao="galeria"] li')].map((li) => /R\$/.test(li.textContent!));
    expect(precos(base)).toEqual([true, true, true, true, true]);
    expect(precos({ ...base, servicos: [{ nome: "Outro", preco: "R$ 10", descricao: "" }] })).toEqual([false, false, false, false, false]);
  });

  it("alt editado e alt vazio sobrevivem ao salvar", () => {
    const data = aplicarPatch(base, { imagensAlt: { hero: "Foto enviada", casa: "" } });
    const patch = montarPatch(base, data, skin);
    expect(patch.imagensAlt).toEqual({ hero: "Foto enviada", casa: "" });
    const doc = abrir(montarDemoData(exemploDaSkin(skin, id), lead, patch, skin.id), theme);
    expect(doc.querySelector('[data-demo-slot="imagens.hero"]')!.getAttribute("alt")).toBe("Foto enviada");
    expect(doc.querySelector('[data-demo-slot="imagens.casa"]')!.getAttribute("alt")).toBe("");
  });

  it("contraste de 4,5:1 em todas as superfícies", () => {
    const p = theme.paleta;
    for (const fundo of [p.fundo, p.fundoAlt, p.fundoElevado]) {
      expect(contraste(p.texto, fundo), `texto em ${fundo}`).toBeGreaterThanOrEqual(4.5);
      expect(contraste(p.textoSuave, fundo), `suave em ${fundo}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contraste(p.destaque, p.destaqueInk)).toBeGreaterThanOrEqual(4.5);
  });
});

it.each([false, true])("mesmos slots nas quatro (dados do negócio preenchidos: %s)", (cheia) => {
  // Conjunto, e não multiconjunto: um arranjo pode mostrar a mesma foto ou o mesmo serviço duas vezes.
  const contratos = ids.map((id) =>
    slots(
      abrir(
        montarDemoData(
          exemploDaSkin(skin, id),
          lead,
          cheia
            ? { endereco: "Rua do Cliente, 42", cidade: "Cidade do Cliente", telefone: "44999990000", whatsapp: "5544999990000", horarios: "Seg a sex, 9h às 18h", instagram: "@cliente" }
            : undefined,
          skin.id,
        ),
        getTheme(skin, id),
      ),
    ),
  );
  for (const c of contratos) expect(c).toEqual(contratos[0]);
});

describe.each(Object.entries(antigos))("demo antiga salva em %s", (antigo, destino) => {
  const ordemSecoes = ["galeria", "contato", "servicos", "barbeiros", "manifesto", "agendamento", "ritual"];
  const e = (campo: string) => `Editado ${campo}`;
  const salvo = validateLeadDemoInput({
    skinId: skin.id,
    themeId: antigo,
    tema: { destaque: "#ffff00", fonteDisplay: "playfair", heroTitulo: { fonte: "bebas", escala: 1.2, alinhamento: "direita" } },
    dados: {
      whatsapp: "5544999990000",
      slogan: e("slogan"),
      ordemSecoes,
      servicos: [{ nome: e("serviço"), preco: "R$ 77", descricao: e("descrição") }],
      secoes: {
        hero: { titulo: e("linha do hero"), texto: e("hero"), cta: e("cta") },
        manifesto: { titulo: e("manifesto"), texto: e("texto do manifesto"), alinhamento: "centro", animacaoEntrada: "deslizar-esquerda" },
        ritual: { titulo: e("ritual"), itens: [{ titulo: e("passo"), texto: e("texto do passo") }] },
        galeria: { itens: [{ titulo: e("corte"), subtitulo: e("legenda") }] },
        barbeiros: { titulo: e("equipe"), itens: [{ titulo: "Zeca", subtitulo: e("função"), texto: e("bio") }] },
        agendamento: { titulo: e("agendar"), cta: e("botão") },
        contato: { titulo: e("contato"), cta: e("rota"), ctaSecundaria: e("falar") },
      },
    },
  });

  it(`abre na ${destino}, na mesma luminância, com cor, fonte, ordem e textos`, () => {
    const base = getTheme(skin, salvo.themeId);
    expect(base.id).toBe(destino);
    expect(luminancia(base.paleta.fundo) > 0.3).toBe(antigo === "marfim");
    const theme = aplicarTema(base, salvo.tema);
    const doc = abrir(montarDemoData(exemploDaSkin(skin, salvo.themeId), lead, salvo.dados, skin.id), theme);
    const texto = normalizar(doc.querySelector(".bs")!.textContent!);
    const editados: string[] = [];
    JSON.stringify(salvo.dados, (_, v) => (typeof v === "string" && v.startsWith("Editado") && editados.push(v), v));
    expect(editados.length).toBeGreaterThan(18);
    // O parágrafo da abertura não aparece na `pedido`, que não recebe demo antiga.
    for (const s of [...editados, "Zeca", "R$ 77"].filter((x) => x !== e("rota"))) expect(texto, s).toContain(s);
    expect(secoes(doc)).toEqual(["hero", ...ordemSecoes]);
    const estilo = doc.querySelector(".bs")!.getAttribute("style")!;
    expect(estilo).toContain("--d-accent:#ffff00");
    expect(estilo).toContain("--font-demo-playfair");
    expect(estilo).toContain("--font-demo-bebas");
    expect(contraste(theme.paleta.destaque, theme.paleta.destaqueInk)).toBeGreaterThanOrEqual(4.5);
  });

  it("carrega a fonte da identidade nova", async () => {
    const pedida = await skin.fontesVariante!(idThemeAtual(skin, antigo));
    expect(pedida).toContain("woff2");
    expect(pedida).toBe(await skin.fontesVariante!(destino));
  });
});

it("o exemplo não conta história nem nomeia ninguém", () => {
  for (const v of skin.variantes!) {
    expect(JSON.stringify(v.exemplo)).not.toMatch(/\b(Vicente|Bruno|avô|fundador|gera(ção|ções)|desde \d|\w+ anos|café|cerveja|prêmio|sem fila)\b/i);
    expect(v.exemplo.depoimentos).toEqual([]);
    expect(v.exemplo.servicos).toHaveLength(8);
    for (const s of v.exemplo.servicos) {
      expect([99, 199, 499, 999]).toContain(s.precoValor);
      expect(s.descricao).toBeTruthy();
    }
  }
});

it("pedido: as caixas têm rótulo e funcionam no HTML servido", () => {
  const doc = abrir(montarDemoData(exemploDaSkin(skin, "pedido"), lead, undefined, skin.id), getTheme(skin, "pedido"));
  const caixas = [...doc.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
  expect(caixas).toHaveLength(8 + 4);
  for (const c of caixas) expect(doc.querySelector(`label[for="${c.id}"]`), c.id).not.toBeNull();
  expect(doc.querySelector(".bs-barra")).toBeNull();
});
