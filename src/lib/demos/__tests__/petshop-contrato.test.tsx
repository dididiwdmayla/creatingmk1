import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";
import { describe, expect, it, vi } from "vitest";
import { PETSHOP_DESENHOS } from "@/components/demos/petshop/desenhos";
import { frasesDoPet } from "@/components/demos/petshop/frases";
import { montarDemoData } from "../montar";
import { getSkin, getTheme } from "../registry";
import { aplicarTema } from "../tema";
import type { DemoData, Theme } from "../types";
import { validateLeadDemoInput } from "../validate";
import { exemploDaSkin, idThemeAtual } from "../variantes";
import type { Lead } from "@/lib/leads/types";

// Fora do Next não há `next/font`: basta saber QUAL arquivo cada identidade pede.
vi.mock("next/font/local", () => ({ default: ({ src }: { src: unknown }) => ({ variable: JSON.stringify(src) }) }));

const skin = getSkin("petshop-focinho-feliz")!;
const Componente = await skin.componente();
const lead = { nome: "Pet Shop Contrato Real", placeId: "qa", status: "novo" } as Lead;
const ids = skin.variantes!.map((v) => v.id);
/** Id antigo → [identidade, fundo antigo]: a luminância tem de continuar a mesma. */
const antigos = {
  pastel: ["escolha", "#FFF6EA"],
  menta: ["visita", "#F5FBF4"],
  blush: ["tabela", "#FBF2FA"],
  "meia-noite": ["olhar", "#120B24"],
} as const;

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

it("mantém os ids de seção e os slots antigos; o contrato só cresceu em `pedido`", () => {
  expect(skin.secoes.map((s) => s.id)).toEqual([
    "hero", "faixa", "numeros", "servicos", "pedido", "comoFunciona",
    "depoimentos", "equipe", "diferenciais", "galeria", "ctaFinal", "contato",
  ]);
  expect(Object.keys(skin.demoDataExemplo.imagens).sort()).toEqual([
    "equipe-1", "equipe-2", "equipe-3", "equipe-4",
    "galeria-1", "galeria-2", "galeria-3", "galeria-4", "galeria-5", "galeria-6",
    "hero", "servico-1", "servico-2", "servico-3", "servico-4",
  ]);
});

it("as quatro têm a mesma quantidade de itens em cada seção e o mesmo arquivo por slot", () => {
  const medidas = skin.variantes!.map(({ exemplo }) => ({
    servicos: exemplo.servicos.length,
    itens: Object.fromEntries(Object.entries(exemplo.secoes).map(([id, s]) => [id, s.itens?.length])),
    imagens: exemplo.imagens,
  }));
  for (const m of medidas) expect(m).toEqual(medidas[0]);
});

describe.each(ids)("petshop no HTML servido: %s", (id) => {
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
    // As vazias guardam só a âncora.
    for (const vazia of ["numeros", "depoimentos"]) {
      expect(doc.querySelector(`[data-d-secao="${vazia}"]`)!.textContent).toBe("");
      expect(doc.querySelector(`a[href="#${vazia}"]`)).toBeNull();
    }
  });

  it("a abertura tem nome, o que a casa faz, foto e botão de agendar com texto, mesmo sem número", () => {
    const hero = abrir(base, theme).querySelector('[data-d-secao="hero"]')!;
    expect(hero.querySelector('[data-demo-slot="slogan"]')!.textContent).toMatch(/banho e tosa/i);
    expect(hero.querySelector('img[data-demo-slot="imagens.hero"]')).not.toBeNull();
    const botao = hero.querySelector('a[data-demo-slot="secoes.hero.cta"]')!;
    expect(botao.textContent).toMatch(/marcar/i);
    expect(botao.getAttribute("href")).toMatch(/^https:\/\/wa\.me\//);
  });

  it("todo serviço tem descrição, preço 'a partir de' e um jeito de agendar dali", () => {
    const linhas = [...abrir(base, theme).querySelectorAll('[data-d-secao="servicos"] li')];
    expect(linhas).toHaveLength(6);
    for (const li of linhas) {
      expect(normalizar(li.textContent!)).toMatch(/a partir de R\$/);
      expect(li.querySelector('input[type="checkbox"], a[href^="https://wa.me/"]')).not.toBeNull();
    }
    expect(abrir(base, theme).querySelector('[data-d-secao="servicos"]')!.textContent).toContain("depende do porte e da pelagem");
  });

  it("toda caixa e todo botão de opção têm rótulo", () => {
    const doc = abrir(base, theme);
    const entradas = [...doc.querySelectorAll<HTMLInputElement>("input")];
    expect(new Set(entradas.map((e) => e.id)).size).toBe(entradas.length);
    for (const e of entradas) expect(doc.querySelector(`label[for="${e.id}"]`), e.id).not.toBeNull();
  });

  it("numeros e depoimentos aparecem quando o operador preenche", () => {
    const texto = abrir(
      { ...base, depoimentos: [{ autor: "Cliente", texto: "Voltei." }], secoes: { ...base.secoes, numeros: { itens: [{ titulo: "8", subtitulo: "vagas por dia" }] } } },
      theme,
    ).body.textContent!;
    for (const s of ["Voltei.", "Cliente", "vagas por dia"]) expect(texto).toContain(s);
  });

  it("contraste de 4,5:1 em todas as superfícies", () => {
    const p = theme.paleta;
    for (const fundo of [p.fundo, p.fundoAlt, p.fundoElevado]) {
      expect(contraste(p.texto, fundo), `texto em ${fundo}`).toBeGreaterThanOrEqual(4.5);
      expect(contraste(p.textoSuave, fundo), `suave em ${fundo}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contraste(p.destaque, p.destaqueInk)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(p.acentoSecundario!, p.acentoTerciario!)).toBeGreaterThanOrEqual(4.5);
  });
});

it.each([false, true])("mesmos slots nas quatro (dados do negócio preenchidos: %s)", (cheia) => {
  const contratos = ids.map((id) =>
    slots(
      abrir(
        montarDemoData(
          exemploDaSkin(skin, id),
          lead,
          cheia
            ? { endereco: "Rua do Cliente, 42", telefone: "44999990000", whatsapp: "5544999990001", horarios: "Seg a sex, 9h às 18h", instagram: "@cliente" }
            : undefined,
          skin.id,
        ),
        getTheme(skin, id),
      ),
    ),
  );
  for (const c of contratos) expect(c).toEqual(contratos[0]);
});

describe.each(Object.entries(antigos))("demo antiga salva em %s", (antigo, [destino, fundoAntigo]) => {
  const ordemSecoes = ["galeria", "servicos", "faixa", "depoimentos", "numeros", "equipe", "comoFunciona", "ctaFinal", "diferenciais", "contato"];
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
      depoimentos: [{ autor: e("autora"), texto: e("depoimento"), nota: 5 }],
      secoes: {
        hero: { titulo: e("linha do hero"), rotulo: e("rótulo"), texto: e("hero"), cta: e("cta"), itens: [{ titulo: e("nota"), subtitulo: e("fonte da nota") }] },
        faixa: { itens: [{ titulo: e("faixa") }] },
        numeros: { itens: [{ titulo: e("número"), subtitulo: e("unidade") }] },
        servicos: { titulo: e("serviços"), cta: e("ver serviços") },
        comoFunciona: { titulo: e("etapas"), itens: [{ titulo: e("etapa"), texto: e("texto da etapa") }], alinhamento: "centro" },
        depoimentos: { titulo: e("quem fala") },
        equipe: { titulo: e("equipe"), texto: e("texto da equipe"), itens: [{ titulo: "Zeca", subtitulo: e("função"), texto: e("bio") }] },
        diferenciais: { titulo: e("diferenciais"), itens: [{ titulo: e("diferencial"), texto: e("texto do diferencial") }] },
        galeria: { titulo: e("galeria"), texto: e("texto da galeria"), itens: [{ titulo: "Bidu", subtitulo: e("raça") }] },
        ctaFinal: { titulo: e("chamada"), texto: e("texto da chamada"), cta: e("botão final") },
        contato: { cta: e("falar"), texto: e("rodapé") },
      },
    },
  });

  it(`abre na ${destino}, na mesma luminância, com cor, fonte, ordem e textos`, () => {
    const base = getTheme(skin, salvo.themeId);
    expect(base.id).toBe(destino);
    expect(luminancia(base.paleta.fundo) > 0.3).toBe(luminancia(fundoAntigo) > 0.3);
    const theme = aplicarTema(base, salvo.tema);
    const doc = abrir(montarDemoData(exemploDaSkin(skin, salvo.themeId), lead, salvo.dados, skin.id), theme);
    const texto = normalizar(doc.querySelector(".pf")!.textContent!);
    const editados: string[] = [];
    JSON.stringify(salvo.dados, (_, v) => (typeof v === "string" && v.startsWith("Editado") && editados.push(v), v));
    expect(editados.length).toBeGreaterThan(30);
    for (const s of [...editados, "Zeca", "Bidu", "R$ 77"]) expect(texto, s).toContain(s);
    // A seção nova entra logo depois da que a antecede no contrato; o resto fica como foi salvo.
    expect(secoes(doc).filter((s) => s !== "pedido")).toEqual(["hero", ...ordemSecoes]);
    expect(secoes(doc).at(-1)).toBe("contato");
    expect(secoes(doc)).toContain("pedido");
    const estilo = doc.querySelector(".pf")!.getAttribute("style")!;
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

it("a mensagem diz só o que foi tocado, e nunca um preço", () => {
  const f = frasesDoPet("pt-BR");
  expect(f.mensagem({ servicos: [] })).toBe("Oi! Queria marcar um horário.");
  expect(f.mensagem({ bicho: "cachorro", porte: "medio", servicos: ["Banho e tosa"] })).toBe(
    "Oi! Queria marcar banho e tosa para um cachorro de porte médio.",
  );
  expect(f.mensagem({ bicho: "gato", servicos: ["Banho", "Escovação"] })).toBe("Oi! Queria marcar banho e escovação para um gato.");
  expect(f.mensagem({ servicos: ["Banho", "Patas e unhas"] })).toContain("banho + patas e unhas");
});

it("o exemplo não inventa número, pessoa nem serviço que ninguém disse que existe", () => {
  for (const v of skin.variantes!) {
    expect(JSON.stringify(v.exemplo)).not.toMatch(/veterin|câmera ao vivo|aplicativo|\bapp\b|táxi|day ?care|\d+ (anos|pets|avalia)|gaiola|★|4,9|Marina|Beto|Fernanda|Kaique|Pipoca/i);
    expect(v.exemplo.depoimentos).toEqual([]);
    expect(v.exemplo.secoes.numeros.itens).toEqual([]);
    for (const s of v.exemplo.servicos) {
      expect([99, 199, 499, 999]).toContain(s.precoValor);
      expect(s.precoPrefixo).toBe("a partir de");
      expect(s.descricao).toBeTruthy();
    }
  }
});

it("cor escolhida no editor só entra como fundo com a tinta dela, nunca como letra sobre fundo fixo", () => {
  for (const [nome, folha] of Object.entries(PETSHOP_DESENHOS)) {
    for (const regra of folha.split("\n").filter((l) => l.includes("var(--d-accent)"))) {
      expect(regra, nome).toMatch(/background: var\(--d-accent\); color: var\(--d-accent-ink\)|background: var\(--d-accent-ink\); color: var\(--d-accent\)/);
    }
  }
});

it("fonte larga escolhida no editor entra menor na `tabela`, e só nela", () => {
  const base = montarDemoData(exemploDaSkin(skin, "tabela"), lead, undefined, skin.id);
  const letra = (id: string, display?: string) => {
    const theme = getTheme(skin, id);
    const doc = abrir(base, display ? { ...theme, fontes: { ...theme.fontes, display } } : theme);
    return doc.querySelector(".pf")!.getAttribute("style")!.match(/--letra:([\d.]+)/)![1];
  };
  expect(letra("tabela")).toBe("1");
  expect(Number(letra("tabela", "var(--font-demo-playfair), serif"))).toBeLessThan(0.7);
  expect(letra("escolha", "var(--font-demo-playfair), serif")).toBe("1");
});
