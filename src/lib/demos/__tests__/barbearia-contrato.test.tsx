import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { validateLeadDemoInput } from "../validate";
import { getSkin, getTheme } from "../registry";
import { montarDemoData, aplicarPatch } from "../montar";
import { montarPatch } from "../patch";
import { exemploDaSkin } from "../variantes";
import { aplicarTema } from "../tema";
import { contrasteWcag } from "../contraste";
import type { Lead } from "@/lib/leads/types";

const skin = getSkin("barbearia-editorial")!;
// Carregado UMA VEZ (topo do módulo) — mesmo motivo de lancheria-contrato.
// test.tsx: o componente é sob demanda no registro (ver
// SkinDefinition.componente em ../types.ts), e este arquivo só testa a
// `barbearia-editorial`.
const Componente = await skin.componente();
const lead = { nome: "Barbearia Contrato Real", placeId: "qa", status: "novo" } as Lead;
const alvos = skin.variantes?.map(v => v.id) ?? skin.themePresets.map(t => t.id);
const normalizar = (s: string) => s.replace(/\s+/g, " ").trim();

describe.each(alvos)("barbearia SSR: %s", (id) => {
  const base = montarDemoData(exemploDaSkin(skin, id), lead, undefined, skin.id);
  it("tem um único h1 com o nome inteiro dentro da âncora hero, sem executar JS", () => {
    const html = renderToStaticMarkup(createElement(Componente, { data: base, theme: getTheme(skin, id) }));
    const doc = new JSDOM(html).window.document;
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(normalizar(doc.querySelector('[data-d-secao="hero"] h1')!.textContent!)).toBe(lead.nome);
    const ids = [...doc.querySelectorAll('[data-d-secao]')].map(e => e.getAttribute('data-d-secao'));
    expect(ids.toSorted()).toEqual(skin.secoes.map(s => s.id).toSorted());
    expect(base.endereco).toBeUndefined();
    expect(doc.querySelector('[data-demo-slot="endereco"]')).toBeNull();
    expect(doc.body.textContent).not.toContain('Av. Principal');
    for (const campo of ['telefone', 'whatsapp', 'horarios', 'instagram', 'cidade']) {
      expect(doc.querySelector(`[data-demo-slot="${campo}"]`), campo).toBeNull();
    }
    for (const slot of Object.keys(skin.demoDataExemplo.imagens)) {
      expect(doc.querySelector(`[data-demo-slot="imagens.${slot}"]`), slot).not.toBeNull();
    }
  });
  it("alt editado e alt vazio fazem round-trip sem apagar os demais slots", () => {
    const data = aplicarPatch(base, { imagensAlt: { hero: "Foto enviada", servicos: "" } });
    const patch = montarPatch(base, data, skin);
    expect(patch.imagensAlt).toEqual({ hero: "Foto enviada", servicos: "" });
    const remontado = montarDemoData(exemploDaSkin(skin, id), lead, patch, skin.id);
    expect(remontado.imagensAlt).toEqual(data.imagensAlt);
    const doc = new JSDOM(renderToStaticMarkup(createElement(Componente, { data: remontado, theme: getTheme(skin, id) }))).window.document;
    expect(doc.querySelector('[data-demo-slot="imagens.hero"]')!.getAttribute('alt')).toBe('Foto enviada');
    expect(doc.querySelector('[data-demo-slot="imagens.servicos"]')!.getAttribute('alt')).toBe('');
  });
});

it.each([false, true])("mesmo contrato de slots no HTML servido nas quatro variantes (identidade preenchida: %s)", (preenchida) => {
  const contratos = alvos.map(id => {
    const data = montarDemoData(exemploDaSkin(skin, id), lead, preenchida ? {
      endereco: 'Rua do Cliente, 42', cidade: 'Cidade do Cliente', telefone: '44999990000',
      whatsapp: '5544999990000', horarios: 'Seg–Sex: 9h–18h', instagram: '@cliente',
    } : undefined, skin.id);
    const doc = new JSDOM(renderToStaticMarkup(createElement(Componente, {
      data, theme: getTheme(skin, id),
    }))).window.document;
    // O multiconjunto captura também um slot duplicado/perdido em um arranjo.
    return [...doc.querySelectorAll('[data-demo-slot]')]
      .map(el => el.getAttribute('data-demo-slot')).sort();
  });
  for (const contrato of contratos) expect(contrato).toEqual(contratos[0]);
});

it("valida alts por slot declarado, incluindo vazio decorativo", () => {
  expect(validateLeadDemoInput({ skinId: skin.id, themeId: skin.themeDefault.id,
    dados: { imagensAlt: { hero: "", servicos: "Bancada" } } }).dados.imagensAlt).toEqual({ hero: "", servicos: "Bancada" });
  expect(() => validateLeadDemoInput({ skinId: skin.id, themeId: skin.themeDefault.id,
    dados: { imagensAlt: { desconhecido: "Foto" } } })).toThrow();
});

describe("demos salvas com os ids antigos", () => {
  const ANTIGOS = {
    norte: "cadeira",
    vinho: "cadeira",
    oliva: "cadeira",
    "meia-noite": "fachada",
    espelho: "fachada",
    creme: "tabela",
    espuma: "tabela",
  };

  it("todo apelido aponta direto para uma variante que existe", () => {
    expect(skin.themeAliases).toEqual(ANTIGOS);
    const ids = skin.themePresets.map((t) => t.id);
    for (const destino of Object.values(skin.themeAliases!)) expect(ids).toContain(destino);
  });

  it.each(Object.entries(ANTIGOS))("%s abre como %s, na leitura e na escrita", async (antigo, novo) => {
    const { getVariante } = await import("../variantes");
    expect(getTheme(skin, antigo)).toBe(getTheme(skin, novo));
    expect(getVariante(skin, antigo)?.id).toBe(novo);
    expect(exemploDaSkin(skin, antigo)).toBe(exemploDaSkin(skin, novo));
    expect(validateLeadDemoInput({ skinId: skin.id, themeId: antigo, dados: {} }).themeId).toBe(novo);
    expect(skin.themePresets.map((t) => t.id)).not.toContain(antigo);
  });

  it("o apelido é só desta skin", () => {
    expect(getTheme(getSkin("petshop-focinho-feliz")!, "oliva").id).not.toBe("cadeira");
  });

  /** O que o editor antigo gravava: cor, fonte, ordem, textos, numeração e depoimento. */
  const salva = {
    tema: { destaque: "#ffe600", fonteDisplay: "playfair", raio: "0px", intro: true, heroTitulo: { escala: 1.2 } },
    dados: {
      ordemSecoes: ["contato", "equipe", "servicos", "filosofia", "ritual", "depoimentos", "agendamento", "agendamentoRapido"],
      servicos: [{ nome: "Corte do Zé", preco: "R$ 45", descricao: "Do jeito dele." }],
      depoimentos: [{ autor: "Cliente real", texto: "Gostei muito.", nota: 5 }],
      secoes: {
        hero: { titulo: "O melhor da vila", cta: "CHAMA NO ZAP" },
        filosofia: { titulo: "NOSSO JEITO", itens: [{ titulo: "UM", subtitulo: "01", texto: "Texto um." }] },
        ritual: { texto: "Uma frase só", animacaoEntrada: "typewriter" as const },
        equipe: { itens: [1, 2, 3, 4].map((n) => ({ titulo: `Pessoa ${n}`, subtitulo: "x", detalhe: "Desde 2019", texto: "t" })) },
        contato: { texto: "Rodapé editado." },
      },
    },
  };

  it.each(["vinho", "espelho", "espuma"])("%s: cor, fonte, ordem e textos editados continuam na página", (themeId) => {
    const { dados } = validateLeadDemoInput({ skinId: skin.id, ...salva, themeId });
    const data = montarDemoData(exemploDaSkin(skin, themeId), { ...lead, telefone: "44999990000" }, dados, skin.id);
    const theme = aplicarTema(getTheme(skin, themeId), salva.tema);
    expect(theme.barbearia!.desenho).toBe(ANTIGOS[themeId as keyof typeof ANTIGOS]);
    const doc = new JSDOM(renderToStaticMarkup(createElement(Componente, { data, theme }))).window.document;
    const texto = normalizar(doc.body.textContent!);
    for (const t of [
      "O melhor da vila", "CHAMA NO ZAP", "Corte do Zé", "R$ 45", "Do jeito dele.", "Cliente real", "Gostei muito.",
      "NOSSO JEITO", "Texto um.", "Uma frase só", "Pessoa 4", "Desde 2019", "Rodapé editado.",
    ]) expect(texto, t).toContain(t);
    expect([...doc.querySelectorAll("[data-d-secao]")].map((e) => e.getAttribute("data-d-secao"))).toEqual(["hero", ...salva.dados.ordemSecoes]);
    const estilo = doc.querySelector(".be")!.getAttribute("style")!;
    expect(estilo).toContain("--d-accent:#ffe600");
    expect(estilo).toContain("--d-hero-escala:1.2");
    // Fonte trocada entra com a medida mais larga, para não passar da borda.
    expect(estilo).toContain("--be-letra:");
    // A numeração decorativa de antes não volta como texto solto.
    expect(doc.querySelector('[data-demo-slot="secoes.filosofia.itens.0.subtitulo"]')).toBeNull();
  });

  it("destaque escuro sobre fundo escuro não vira letra ilegível", () => {
    for (const { theme } of skin.variantes!) {
      const doc = new JSDOM(renderToStaticMarkup(createElement(Componente, {
        data: montarDemoData(exemploDaSkin(skin, theme.id), lead, undefined, skin.id),
        theme: aplicarTema(theme, { destaque: theme.paleta.fundo }),
      }))).window.document;
      const realce = /--be-realce:(#[0-9a-f]{6})/i.exec(doc.querySelector(".be")!.getAttribute("style")!)![1];
      for (const fundo of [theme.paleta.fundo, theme.paleta.fundoAlt, theme.paleta.fundoElevado])
        expect(contrasteWcag(realce, fundo), theme.id).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("conteúdo de exemplo", () => {
  const html = (id: string, patch?: Parameters<typeof montarDemoData>[2]) =>
    new JSDOM(renderToStaticMarkup(createElement(Componente, {
      data: montarDemoData(exemploDaSkin(skin, id), lead, patch, skin.id), theme: getTheme(skin, id),
    }))).window.document;

  it.each(alvos)("%s: depoimentos nasce vazio e só aparece quando alguém cadastra", (id) => {
    expect(exemploDaSkin(skin, id).depoimentos).toEqual([]);
    const vazio = html(id);
    expect(vazio.querySelector('[data-d-secao="depoimentos"]')!.textContent).toBe("");
    expect(vazio.querySelector('a[href="#depoimentos"]')).toBeNull();
    const cheio = html(id, { depoimentos: [{ autor: "Ana", texto: "Voltarei.", nota: 5 }] });
    expect(cheio.querySelector('[data-d-secao="depoimentos"]')!.textContent).toContain("Voltarei.");
    expect(cheio.querySelector('a[href="#depoimentos"]')).not.toBeNull();
  });

  it.each(alvos)("%s: não afirma o que o lead não disse e fica na escada de preços", (id) => {
    const exemplo = exemploDaSkin(skin, id);
    expect(JSON.stringify(exemplo)).not.toMatch(/\banos\b|\bavô\b|Alan|Rogério|João|premiad|melhor da|desde \d/i);
    for (const s of exemplo.servicos) expect([99, 199, 499, 999]).toContain(s.precoValor);
  });

  it.each(alvos)("%s: sem JavaScript, nada nasce escondido", (id) => {
    const doc = html(id, { telefone: "44999990000", depoimentos: [{ autor: "Ana", texto: "Voltarei.", nota: 5 }] });
    for (const el of doc.querySelectorAll<HTMLElement>("main *")) {
      expect(el.style.opacity, el.className).not.toBe("0");
      expect(el.style.visibility, el.className).not.toBe("hidden");
    }
  });

  it.each(alvos)("%s: sem canal de contato os botões somem e os textos ficam", (id) => {
    const doc = html(id);
    expect(doc.querySelector('[data-demo-slot="secoes.agendamentoRapido.cta"]')).toBeNull();
    expect(doc.querySelector('[data-demo-slot="secoes.agendamentoRapido.titulo"]')).not.toBeNull();
    expect(doc.querySelector('a[href=""], a[href="#"]')).toBeNull();
  });
});

it.each(alvos)("%s: texto, texto suave e botão passam 4,5:1 na paleta", (id) => {
  const { paleta: p } = getTheme(skin, id);
  for (const fundo of [p.fundo, p.fundoAlt, p.fundoElevado]) {
    expect(contrasteWcag(p.texto, fundo)).toBeGreaterThanOrEqual(4.5);
    expect(contrasteWcag(p.textoSuave, fundo)).toBeGreaterThanOrEqual(4.5);
  }
  expect(contrasteWcag(p.destaqueInk, p.destaque)).toBeGreaterThanOrEqual(4.5);
});

it("variantes preservam campos internos de conteúdo e alts, não só IDs de seção", () => {
  const shape = (d: typeof skin.demoDataExemplo) => Object.fromEntries(Object.entries(d.secoes).map(([id,s]) =>
    [id, Object.keys(s).filter(k=>!['oculta','alinhamento','animacao','animacaoEntrada'].includes(k)).sort()]));
  for(const v of skin.variantes ?? []) {
    expect(shape(v.exemplo)).toEqual(shape(skin.demoDataExemplo));
    expect(v.exemplo.imagensAlt).toEqual(skin.demoDataExemplo.imagensAlt);
    const base=montarDemoData(v.exemplo,lead,undefined,skin.id);
    const editado=montarDemoData(v.exemplo,lead,{ordemSecoes:['contato','servicos'],secoes:{ritual:{oculta:true}},imagens:{hero:'/foto-enviada.webp'}},skin.id);
    const doc=new JSDOM(renderToStaticMarkup(createElement(Componente,{data:editado,theme:v.theme}))).window.document;
    expect(doc.querySelector('[data-d-secao]')?.getAttribute('data-d-secao')).toBe('hero');
    expect(doc.querySelector('[data-d-secao="ritual"]')).toBeNull();
    expect(doc.querySelector('[data-demo-slot="imagens.hero"]')?.getAttribute('src')).toBe('/foto-enviada.webp');
    expect(montarPatch(base,base,skin).imagens).toBeUndefined();
    expect(montarPatch(base,base,skin).ordemSecoes).toBeUndefined();
  }
});
