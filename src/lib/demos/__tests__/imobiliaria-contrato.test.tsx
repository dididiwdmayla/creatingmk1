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

const skin = getSkin("imobiliaria-curada")!;
const Componente = await skin.componente();
const lead = { nome: "Imobiliária Contrato Real", placeId: "qa", status: "novo" } as Lead;
const ids = skin.variantes!.map((v) => v.id);
const antigos = { terracota: "preco", salvia: "lados", argila: "busca", noturno: "catalogo" };
const SECOES = ["hero", "imoveis", "bairros", "como", "anunciar", "depoimento", "contato"];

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
const mensagem = (a: Element) => new URL(a.getAttribute("href")!).searchParams.get("text");
const imoveis = (doc: Document) => [...doc.querySelectorAll(".im-imovel")];

it("mantém os ids de seção e os slots antigos; o contrato só cresceu em `anunciar`", () => {
  expect(skin.secoes.map((s) => s.id)).toEqual(SECOES);
  expect(Object.keys(skin.demoDataExemplo.imagens).sort()).toEqual(
    ["anunciar", ...[1, 2, 3, 4, 5].flatMap((n) => [`bairro-${n}`, `imovel-${n}`]), "depoimento-1", "hero"].sort(),
  );
});

describe.each(ids)("imobiliaria-curada no HTML servido: %s", (id) => {
  const theme = getTheme(skin, id);
  const base = montarDemoData(exemploDaSkin(skin, id), lead, undefined, skin.id);

  it("lead só com nome: um h1 inteiro, todas as seções, nenhum dado inventado e nenhum campo de formulário", () => {
    const doc = abrir(base, theme);
    expect(doc.querySelectorAll("h1")).toHaveLength(1);
    expect(normalizar(doc.querySelector('[data-d-secao="hero"] h1')!.textContent!)).toBe(lead.nome);
    expect(secoes(doc).toSorted()).toEqual(SECOES.toSorted());
    for (const campo of ["endereco", "telefone", "whatsapp", "horarios", "instagram", "cidade", "registroProfissional"]) {
      expect(doc.querySelector(`[data-demo-slot="${campo}"]`), campo).toBeNull();
    }
    expect(doc.querySelector(".im main")!.textContent).not.toMatch(/creci/i);
    expect(doc.querySelector("input, textarea, form")).toBeNull();
    expect(doc.querySelector('[data-d-secao="depoimento"]')!.textContent).toBe("");
  });

  it("a abertura tem nome, o que a casa faz, foto e caminho direto para os imóveis", () => {
    const hero = abrir(base, theme).querySelector('[data-d-secao="hero"]')!;
    expect(hero.textContent).toMatch(/comprar|venda/i);
    expect(hero.querySelector('img[data-demo-slot="imagens.hero"]')!.getAttribute("src")).toContain("/foto/");
    expect(hero.querySelector('a[data-demo-slot="secoes.hero.cta"]')!.getAttribute("href")).toBe("#imoveis");
    expect(hero.querySelector('a[data-demo-slot="secoes.hero.ctaSecundaria"]')!.getAttribute("href")).toBe("#anunciar");
  });

  it("toda âncora da página existe", () => {
    const doc = abrir(base, theme);
    for (const a of doc.querySelectorAll('.im a[href^="#"]')) expect(doc.querySelector(a.getAttribute("href")!), a.outerHTML.slice(0, 80)).not.toBeNull();
  });

  it("cada imóvel aparece uma vez, com foto, números, preço sem centavos e botão que diz qual é", () => {
    const doc = abrir({ ...base, whatsapp: "5544999990000" }, theme);
    const cartoes = imoveis(doc);
    expect(cartoes).toHaveLength(5);
    expect(cartoes.every((c) => c.querySelector("img") && !c.hasAttribute("hidden"))).toBe(true);
    expect(doc.querySelector(".im main")!.textContent).not.toMatch(/,00/);
    const casa = cartoes.find((c) => c.querySelector("h3")!.textContent === "Casa com piscina")!;
    expect(normalizar(casa.textContent!)).toMatch(/R\$ 499\.000/);
    expect([...casa.querySelectorAll(".im-fatos b")].map((b) => b.textContent)).toEqual(["3", "2", "180"]);
    const botao = casa.querySelector("a.im-botao")!;
    expect(botao.getAttribute("href")).toMatch(/^https:\/\/wa\.me\/5544999990000\?/);
    expect(normalizar(mensagem(botao)!)).toBe(
      "Oi! Vi no site a casa de 3 quartos, R$ 499.000. Ainda está disponível? Queria marcar uma visita.",
    );
    const aluguel = cartoes.find((c) => c.querySelector("h3")!.textContent === "Apartamento com sacada")!;
    expect(normalizar(aluguel.textContent!)).toMatch(/R\$ 1\.999\/mês/);
    expect(normalizar(mensagem(aluguel.querySelector("a.im-botao")!)!)).toContain("o apartamento de 2 quartos, R$ 1.999/mês");
  });

  it("quem anuncia tem mensagem própria", () => {
    const a = abrir(base, theme).querySelector('a[data-demo-slot="secoes.anunciar.cta"]')!;
    expect(mensagem(a)).toMatch(/quero anunciar um imóvel/);
  });

  it("CRECI preenchido aparece na abertura e no contato", () => {
    const doc = abrir({ ...base, registroProfissional: "12.345-F" }, theme);
    expect(normalizar(doc.querySelector(".im-creci")!.textContent!)).toBe("CRECI 12.345-F");
    expect(doc.querySelector('[data-im-dado="registroProfissional"]')!.textContent).toBe("CRECI12.345-F");
  });

  it("sem foto, com dois imóveis e com depoimento: nada quebra nem sobra", () => {
    const data = {
      ...base,
      servicos: base.servicos.slice(0, 2),
      imagens: { ...base.imagens, "imovel-2": "" },
      depoimentos: [{ autor: "Pessoa Real", texto: "Deu tudo certo." }],
    };
    const doc = abrir(data, theme);
    expect(imoveis(doc)).toHaveLength(2);
    expect(doc.querySelectorAll("[data-im-sem-foto]")).toHaveLength(1);
    expect(doc.querySelector('[data-d-secao="depoimento"]')!.textContent).toContain("Pessoa Real");
  });

  it("filtro só com mais de um valor", () => {
    const so = abrir({ ...base, servicos: [base.servicos[0], base.servicos[4]] }, theme);
    expect(so.querySelector('[data-eixo="negocio"], [data-eixo="tipo"]')).toBeNull();
  });

  it("alt editado e alt vazio sobrevivem ao salvar", () => {
    const data = aplicarPatch(base, { imagensAlt: { hero: "Foto enviada", anunciar: "" } });
    const patch = montarPatch(base, data, skin);
    expect(patch.imagensAlt).toEqual({ hero: "Foto enviada", anunciar: "" });
    const doc = abrir(montarDemoData(exemploDaSkin(skin, id), lead, patch, skin.id), theme);
    expect(doc.querySelector('[data-demo-slot="imagens.hero"]')!.getAttribute("alt")).toBe("Foto enviada");
    expect(doc.querySelector('[data-demo-slot="imagens.anunciar"]')!.getAttribute("alt")).toBe("");
  });

  it("contraste de 4,5:1 em todas as superfícies", () => {
    const p = theme.paleta;
    for (const fundo of [p.fundo, p.fundoAlt, p.fundoElevado]) {
      expect(contraste(p.texto, fundo), `texto em ${fundo}`).toBeGreaterThanOrEqual(4.5);
      expect(contraste(p.textoSuave, fundo), `suave em ${fundo}`).toBeGreaterThanOrEqual(4.5);
    }
    expect(contraste(p.destaque, p.destaqueInk)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(p.acentoSecundario, p.acentoTerciario)).toBeGreaterThanOrEqual(4.5);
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
            ? { endereco: "Rua do Cliente, 42", cidade: "Cidade do Cliente", telefone: "44999990000", whatsapp: "5544999990000", horarios: "Seg a sex, 9h às 18h", instagram: "@cliente", registroProfissional: "1.234-J" }
            : undefined,
          skin.id,
        ),
        getTheme(skin, id),
      ),
    ).filter((s) => !/^servicos\.\d+\.descricao$/.test(s)),
  );
  for (const c of contratos) expect(c).toEqual(contratos[0]);
});

it("preco: aluguel e venda separados, do menor para o maior", () => {
  const doc = abrir(montarDemoData(exemploDaSkin(skin, "preco"), lead, undefined, skin.id), getTheme(skin, "preco"));
  const valores = [...doc.querySelectorAll(".im-grupo")].map((g) => [...g.querySelectorAll(".im-preco strong")].map((s) => Number(s.textContent!.replace(/\D/g, ""))));
  expect(valores).toEqual([[999, 1999], [299000, 499000, 999000]]);
});

it("lados: ficha que não diz se é venda ou aluguel não ganha lado", () => {
  const base = montarDemoData(exemploDaSkin(skin, "lados"), lead, undefined, skin.id);
  const theme = getTheme(skin, "lados");
  expect(abrir(base, theme).querySelectorAll(".im-coluna .im-grupo-titulo")).toHaveLength(2);
  const antiga = { ...base, servicos: base.servicos.map((s) => ({ ...s, descricao: "Casa • 4 suítes · 420 m² · piscina" })) };
  const doc = abrir(antiga, theme);
  expect(doc.querySelectorAll(".im-grupo-titulo, .im-porta")).toHaveLength(0);
  expect([...doc.querySelectorAll(".im-coluna")].map((c) => imoveis(c as unknown as Document).length)).toEqual([3, 2]);
});

describe.each(Object.entries(antigos))("demo antiga salva em %s", (antigo, destino) => {
  // Sem `anunciar`, que não existia: a seção nova entra sozinha, no lugar dela.
  const ordemSecoes = ["bairros", "contato", "imoveis", "depoimento", "como"];
  const e = (campo: string) => `Editado ${campo}`;
  const salvo = validateLeadDemoInput({
    skinId: skin.id,
    themeId: antigo,
    tema: { destaque: "#ffff00", fonteDisplay: "playfair", heroTitulo: { fonte: "bebas", escala: 1.2, alinhamento: "direita" } },
    dados: {
      whatsapp: "5544999990000",
      slogan: e("slogan"),
      ordemSecoes,
      servicos: [{ nome: e("casa"), preco: "R$ 750.000", descricao: "Casa • 4 suítes · 420 m² · Editado extra" }],
      depoimentos: [{ autor: e("autor"), texto: e("depoimento") }],
      secoes: {
        hero: { titulo: e("linha do hero"), texto: e("hero"), cta: e("cta"), ctaSecundaria: e("cta dois") },
        imoveis: { titulo: e("imóveis"), texto: e("texto dos imóveis"), cta: e("ver tudo"), itens: [{ titulo: e("nota"), texto: e("texto da nota") }] },
        bairros: { titulo: e("bairros"), texto: e("texto dos bairros"), animacaoEntrada: "deslizar-esquerda", itens: [{ titulo: e("bairro"), subtitulo: e("sub"), texto: e("texto do bairro") }] },
        como: { titulo: e("como"), itens: [{ titulo: e("passo"), texto: e("texto do passo") }] },
        depoimento: { titulo: e("quem já comprou") },
        contato: { alinhamento: "centro", titulo: e("contato"), texto: e("texto do contato"), cta: e("falar"), ctaSecundaria: e("rodapé") },
      },
    },
  });

  it(`abre na ${destino}, na mesma luminância, com cor, fonte, ordem e textos`, () => {
    const base = getTheme(skin, salvo.themeId);
    expect(base.id).toBe(destino);
    expect(luminancia(base.paleta.fundo) > 0.3).toBe(antigo !== "noturno");
    const theme = aplicarTema(base, salvo.tema);
    const doc = abrir(montarDemoData(exemploDaSkin(skin, salvo.themeId), lead, salvo.dados, skin.id), theme);
    const texto = normalizar(doc.querySelector(".im")!.textContent!);
    const editados: string[] = [];
    JSON.stringify(salvo.dados, (_, v) => (typeof v === "string" && v.startsWith("Editado") && editados.push(v), v));
    expect(editados.length).toBeGreaterThan(22);
    for (const s of [...editados, "Editado extra", "R$ 750.000"]) expect(texto, s).toContain(s);
    expect([...doc.querySelectorAll(".im-fatos b")].map((b) => b.textContent)).toEqual(["4", "420"]);
    expect(secoes(doc).filter((s) => s !== "anunciar")).toEqual(["hero", ...ordemSecoes]);
    const estilo = doc.querySelector(".im")!.getAttribute("style")!;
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

it("o exemplo não conta história, não nomeia ninguém e mistura venda e aluguel", () => {
  for (const v of skin.variantes!) {
    expect(JSON.stringify(v.exemplo)).not.toMatch(/\b(Marina|Caio|famílias|desde \d|\w+ anos|prêmio|curadoria|Jardins|Pinheiros|São Paulo)\b/i);
    expect(v.exemplo.depoimentos).toEqual([]);
    expect(v.exemplo.servicos).toEqual(skin.demoDataExemplo.servicos);
  }
  const fichas = skin.demoDataExemplo.servicos.map((s) => s.descricao).join("\n");
  expect(fichas).toMatch(/à venda/);
  expect(fichas).toMatch(/para alugar/);
});
