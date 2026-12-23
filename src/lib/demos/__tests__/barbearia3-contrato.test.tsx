import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { validateLeadDemoInput } from "../validate";
import { getSkin, getTheme } from "../registry";
import { montarDemoData, aplicarPatch } from "../montar";
import { montarPatch } from "../patch";
import { aplicarTema } from "../tema";
import { exemploDaSkin } from "../variantes";
import { larguraDe, medirNome } from "@/components/demos/barbearia3/nome";
import { diaCivil, folhaDoMes, luaDeHoje } from "@/components/demos/barbearia3/calendario";
import { mudancasDeLua } from "@/components/demos/barbearia3/lua";
import { linkDoWhatsapp } from "@/components/demos/barbearia3/mensagem";
import { niveisDoCorte } from "@/components/demos/barbearia3/niveis";
import type { Lead } from "@/lib/leads/types";

const skin = getSkin("barbearia-brasileira")!;
// Carregado UMA VEZ (topo do módulo) — mesmo motivo de lancheria-contrato.
// test.tsx: o componente é sob demanda no registro (ver
// SkinDefinition.componente em ../types.ts), e este arquivo só testa a
// `barbearia-brasileira`.
const Componente = await skin.componente();
const lead = { nome: "Barbearia Contrato Real", placeId: "qa", status: "novo" } as Lead;
const alvos = skin.variantes?.map(v => v.id) ?? skin.themePresets.map(t => t.id);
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

describe.each(alvos)("barbearia-brasileira SSR: %s", (id) => {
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

it.each(alvos)("demo salva em %s com cor, fonte, ordem e textos editados não perde nada", (id) => {
  const ordemSecoes = ["contato", "equipe", "servicos", "ritual", "agendamento", "filosofia", "depoimentos", "agendamentoRapido"];
  const editado = (campo: string) => `Editado ${campo}`;
  const salvo = validateLeadDemoInput({
    skinId: skin.id,
    themeId: id,
    tema: { destaque: "#ffff00", fonteDisplay: "playfair", heroTitulo: { fonte: "bebas", escala: 1.2, alinhamento: "direita" } },
    dados: {
      whatsapp: "5544999990000",
      endereco: "Rua do Cliente, 42",
      slogan: editado("slogan"),
      ordemSecoes,
      depoimentos: [{ autor: editado("autor"), texto: editado("depoimento"), nota: 5 }],
      servicos: [{ nome: editado("serviço"), preco: "R$ 77", descricao: editado("descrição") }],
      secoes: {
        hero: { titulo: editado("linha do hero"), texto: editado("hero"), cta: editado("cta"), ctaSecundaria: editado("cta 2") },
        equipe: {
          titulo: editado("equipe"),
          cta: editado("botão da equipe"),
          itens: [{ titulo: "Zeca", subtitulo: "Barbeiro", detalhe: "9 anos", texto: editado("bio") }],
        },
        filosofia: { titulo: editado("filosofia"), animacaoEntrada: "typewriter", itens: [{ titulo: "Pilar", subtitulo: "01", texto: editado("pilar") }] },
        ritual: { texto: editado("ritual"), ctaSecundaria: editado("ritual 2") },
        contato: { titulo: editado("contato"), cta: editado("rota"), ctaSecundaria: editado("falar"), texto: editado("direitos") },
      },
    },
  });
  const data = montarDemoData(exemploDaSkin(skin, salvo.themeId), lead, salvo.dados, skin.id);
  const tema = aplicarTema(getTheme(skin, salvo.themeId), salvo.tema);
  const doc = new JSDOM(renderToStaticMarkup(createElement(Componente, { data, theme: tema }))).window.document;
  const texto = normalizar(doc.querySelector("main")!.textContent!);
  const strings: string[] = [];
  JSON.stringify(salvo.dados, (_, v) => (typeof v === "string" && v.startsWith("Editado") && strings.push(v), v));
  expect(strings.length).toBeGreaterThan(18);
  for (const s of [...strings, "Zeca", "Barbeiro", "9 anos", "R$ 77", "Rua do Cliente, 42"]) expect(texto, s).toContain(s);
  expect([...doc.querySelectorAll("[data-d-secao]")].map((e) => e.getAttribute("data-d-secao"))).toEqual(["hero", ...ordemSecoes]);
  const estilo = doc.querySelector(".bb")!.getAttribute("style")!;
  expect(estilo).toContain("--d-accent:#ffff00");
  expect(contraste(tema.paleta.destaque, tema.paleta.destaqueInk)).toBeGreaterThanOrEqual(4.5);
  expect(estilo).toContain("--font-demo-bebas");
  expect(estilo).toContain("--font-demo-playfair");
});

it("fonte trocada pelo operador reserva folga na medida do nome", () => {
  const html = (id: string, tema = getTheme(skin, id)) =>
    renderToStaticMarkup(createElement(Componente, { data: montarDemoData(exemploDaSkin(skin, id), lead, undefined, skin.id), theme: tema }));
  expect(html("couro")).toContain("--folga:1;");
  expect(html("couro", aplicarTema(getTheme(skin, "couro"), { fonteDisplay: "playfair" }))).toContain("--folga:1.3;");
});

it.each(alvos)("contraste de texto de %s passa de 4,5:1 em todas as superfícies", (id) => {
  const { paleta: p } = getTheme(skin, id);
  for (const fundo of [p.fundo, p.fundoAlt, p.fundoElevado]) {
    expect(contraste(p.texto, fundo), `texto em ${fundo}`).toBeGreaterThanOrEqual(4.5);
    expect(contraste(p.textoSuave, fundo), `suave em ${fundo}`).toBeGreaterThanOrEqual(4.5);
  }
  expect(contraste(p.destaque, p.destaqueInk)).toBeGreaterThanOrEqual(4.5);
});

it("o exemplo não afirma o que o lead não disse", () => {
  for (const v of skin.variantes!) {
    const texto = JSON.stringify(v.exemplo);
    expect(texto).not.toMatch(/\b(Alan|Rogério|João|avô|avó|fundador|desde \d|\d+ anos|café|prêmio|sem fila)\b/i);
    expect(v.exemplo.depoimentos).toEqual([]);
    for (const servico of v.exemplo.servicos) expect([99, 199, 499, 999]).toContain(servico.precoValor);
  }
});

describe("medirNome", () => {
  it("quebra sem partir palavra e sem perder letra", () => {
    for (const nome of ["JB", "Barbearia Norte", "Barbearia do Seu Antônio e Filhos", "Navalhinha", "A B C D E F G H I J K L M N O P"]) {
      const { linhas, maior } = medirNome(nome);
      expect(linhas.join(" ")).toBe(nome);
      expect(maior).toBeGreaterThanOrEqual(Math.max(...linhas.map(larguraDe)) - 0.01);
    }
    expect(medirNome("Barbearia do Seu Antônio e Filhos").linhas).toHaveLength(3);
    expect(medirNome("Barbearia do Seu Antônio e Filhos", [16, 34]).linhas).toHaveLength(2);
    expect(medirNome("").linhas).toEqual([]);
  });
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

describe("a folhinha", () => {
  // Instantes publicados em almanaque (UTC); a folha só precisa do dia, o teste pede minutos.
  it.each([
    [0, "2000-01-06T18:14:00Z"],
    [0, "2024-04-08T18:21:00Z"],
    [2, "2026-12-24T01:28:00Z"],
  ])("fase %i em %s", (fase, quando) => {
    const alvo = Date.parse(quando);
    const achadas = mudancasDeLua(new Date(alvo - 2 * 86_400_000), new Date(alvo + 2 * 86_400_000));
    expect(achadas).toHaveLength(1);
    expect(achadas[0].fase).toBe(fase);
    expect(Math.abs(achadas[0].instante.getTime() - alvo)).toBeLessThan(15 * 60_000);
  });

  it("tem sempre 42 dias corridos, com um hoje, começando no dia certo da semana", () => {
    for (const hoje of ["2026-02-01", "2026-12-23", "2027-08-31", "2028-02-29"]) {
      for (const [idioma, primeiro] of [["pt-BR", 0], ["en", 0], ["de-CH", 1]] as const) {
        const folha = folhaDoMes(hoje, idioma, "America/Sao_Paulo");
        expect(folha).toHaveLength(42);
        expect(new Set(folha.map((c) => c.dia)).size).toBe(42);
        expect(new Date(`${folha[0].dia}T12:00:00Z`).getUTCDay()).toBe(primeiro);
        expect(folha.filter((c) => c.hoje).map((c) => c.dia)).toEqual([hoje]);
        expect(folha.filter((c) => c.doMes)[0].numero).toBe(1);
      }
    }
  });

  it("escreve o dia do fuso, e não o do servidor", () => {
    expect(diaCivil(new Date("2027-01-01T01:30:00Z"), "America/Sao_Paulo")).toBe("2026-12-31");
  });

  it("diz a lua que vale hoje e a próxima data de cada outra", () => {
    const { atual, datas } = luaDeHoje("2026-12-25", "America/Sao_Paulo");
    expect(atual).toBe(2);
    expect(datas[2]).toBe("2026-12-23");
    for (const fase of [0, 1, 3] as const) expect(datas[fase] > "2026-12-25").toBe(true);
  });

  it("serve sem JS o mês inteiro, e cada dia que falta já pede horário nele", () => {
    const data = montarDemoData(exemploDaSkin(skin, "folhinha"), lead, { whatsapp: "5544999990000" }, skin.id);
    const doc = new JSDOM(renderToStaticMarkup(createElement(Componente, { data, theme: getTheme(skin, "folhinha") }))).window.document;
    expect(doc.querySelectorAll(".bb-dias li")).toHaveLength(42);
    const dias = [...doc.querySelectorAll<HTMLAnchorElement>(".bb-dias a")];
    expect(dias.length).toBeGreaterThan(0);
    for (const a of dias) {
      const nome = a.getAttribute("aria-label")!;
      expect(decodeURIComponent(a.href).toLowerCase()).toContain(nome.toLowerCase());
    }
  });
});

it("a escolha entra no fim da mensagem, com maiúscula e um ponto só", () => {
  const texto = (escolha?: string) => new URL(linkDoWhatsapp("55", "Oi.", escolha)).searchParams.get("text");
  expect(texto()).toBe("Oi.");
  expect(texto("  ")).toBe("Oi.");
  expect(texto("degradê baixo.")).toBe("Oi. Degradê baixo.");
});

it("cada passada do degradê tem tinta legível, em qualquer número de seções", () => {
  const { paleta } = getTheme(skin, "degrade");
  for (let n = 1; n <= 9; n++) {
    const niveis = niveisDoCorte(paleta, n);
    expect(niveis).toHaveLength(n);
    for (const { fundo, tinta } of niveis) expect(contraste(fundo, tinta), `${n}: ${fundo}`).toBeGreaterThanOrEqual(4.5);
  }
  expect(niveisDoCorte(paleta, 9)[8].fundo).toBe(paleta.acentoTerciario);
});

it.each(alvos)("%s: o período é um grupo de rádios com nome, no HTML servido", (id) => {
  const data = montarDemoData(exemploDaSkin(skin, id), lead, { whatsapp: "5544999990000" }, skin.id);
  const doc = new JSDOM(renderToStaticMarkup(createElement(Componente, { data, theme: getTheme(skin, id) }))).window.document;
  const radios = [...doc.querySelectorAll<HTMLInputElement>('.bb-escolha input[type="radio"]')];
  expect(doc.querySelectorAll(".bb-escolha fieldset legend")).toHaveLength(1);
  expect(radios).toHaveLength(3);
  expect(new Set(radios.map((r) => r.name)).size).toBe(1);
});

it("sem depoimento, a seção não vai ao menu nem pula número no degradê; com um, entra nos dois", () => {
  const abrir = (depoimentos: { autor: string; texto: string; nota: number }[]) => {
    const data = montarDemoData(exemploDaSkin(skin, "degrade"), lead, { depoimentos }, skin.id);
    const doc = new JSDOM(renderToStaticMarkup(createElement(Componente, { data, theme: getTheme(skin, "degrade") }))).window.document;
    const numeros = [...doc.querySelectorAll(".bb-secao")].map((e) => Number(/--n-numero:"(\d)"/.exec(e.getAttribute("style") ?? "")?.[1]));
    return { numeros, menu: doc.querySelectorAll('.bb-menu a[href="#depoimentos"]').length };
  };
  expect(abrir([])).toEqual({ numeros: [6, 5, 4, 3, 2, 1, 0], menu: 0 });
  expect(abrir([{ autor: "Cliente", texto: "Bom corte.", nota: 5 }])).toEqual({ numeros: [7, 6, 5, 4, 3, 2, 1, 0], menu: 1 });
});
