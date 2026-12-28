import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { PAINEIS_CONFIG } from "@/components/config/registro";
import { DEFAULT_CAPS, SKUS, type UsoUsuario } from "@/lib/costs";
import { ABAS_EDITOR } from "@/lib/demos/abasEditor";
import { SKINS } from "@/lib/demos/registry";
import { MENU } from "@/lib/menu";
import { SKU_LABELS } from "@/lib/sku-labels";

import { montarManual } from "../montar";
import { novidadesDesde } from "../novidades";
import { comCombinados, manualEmTexto } from "../texto";
import { ABAS, EDITOR_GERAL } from "../textos/editor";
import { ERROS } from "../textos/erros";
import { MUDANCAS } from "../textos/mudancas";
import { JANELAS, PAINEIS_DA_CONFIG, TELAS } from "../textos/telas";

const RAIZ = process.cwd();
const ler = (arquivo: string) => readFileSync(join(RAIZ, arquivo), "utf8");
const arquivos = (pasta: string): string[] =>
  readdirSync(join(RAIZ, pasta), { recursive: true, encoding: "utf8" }).map((a) => a.replaceAll("\\", "/"));

const uso = (dia: number, limite?: number): UsoUsuario => ({
  dia: { usado: dia, limite, resetaEm: "2026-12-29T03:00:00Z" },
  semana: { usado: dia, resetaEm: "2027-01-04T03:00:00Z" },
  mes: { usado: dia, resetaEm: "2027-01-01T03:00:00Z" },
});
const montar = (vistoAte?: string) =>
  montarManual({
    vistoAte,
    uso: { buscas: uso(3, 10), enriquecimentos: uso(12, 10), geracoesIA: uso(0) },
    tetos: DEFAULT_CAPS,
  });
const capitulos = montar();
const texto = manualEmTexto(capitulos);

describe("nada do que existe na tela fica sem verbete", () => {
  // As demos públicas, o painel do dono e o login não são telas de trabalho.
  const rotas = [
    ...arquivos("src/app/(app)").map((a) => `/${a}`),
    ...arquivos("src/app/leads").map((a) => `/leads/${a}`),
    ...arquivos("src/app/demos-avulsas").map((a) => `/demos-avulsas/${a}`),
  ]
    .filter((a) => /(^|\/)page\.tsx$/.test(a))
    .map((a) => a.replace(/\/page\.tsx$/, "") || "/");

  it("toda tela tem verbete, e todo verbete tem tela", () => {
    expect(rotas.length).toBeGreaterThan(8);
    expect(Object.keys(TELAS).sort()).toEqual([...rotas].sort());
  });

  it("todo item do menu tem verbete com o mesmo nome", () => {
    for (const { href, label } of MENU) {
      expect(TELAS[href], `item do menu sem verbete: ${label}`).toBeDefined();
      expect(texto).toContain(`## ${label} (No menu, endereço ${href}`);
    }
  });

  it("tela fora do menu tem nome próprio", () => {
    for (const [rota, tela] of Object.entries(TELAS)) {
      if (!MENU.some(({ href }) => href === rota)) expect(tela.nome, rota).toBeTruthy();
    }
  });

  it("toda aba do editor tem verbete", () => {
    expect(Object.keys(ABAS).sort()).toEqual(ABAS_EDITOR.map(({ id }) => id).sort());
    for (const { rotulo } of ABAS_EDITOR) expect(texto).toContain(`## Editor, aba ${rotulo}`);
  });

  it("todo painel da Config tem verbete com o título da tela", () => {
    expect(Object.keys(PAINEIS_DA_CONFIG).sort()).toEqual(PAINEIS_CONFIG.map(({ id }) => id).sort());
    const telas = arquivos("src/components/config/paineis")
      .filter((a) => a.endsWith(".tsx") && !a.includes("__tests__"))
      .map((a) => ler(`src/components/config/paineis/${a}`))
      .join("\n");
    for (const { titulo } of Object.values(PAINEIS_DA_CONFIG)) expect(telas).toContain(titulo);
  });

  it.each(SKINS.map((skin) => [skin.id, skin] as const))("template %s aparece inteiro", (_, skin) => {
    expect(texto).toContain(`## ${skin.nome} (Ramo: ${skin.nicho})`);
    for (const v of skin.variantes ?? []) {
      expect(texto).toContain(`- ${v.nome} (fundo ${v.fundo})`);
      expect(v.thumbnail).toBeTruthy();
    }
    for (const secao of skin.secoes) expect(texto).toContain(secao.nome);
  });

  it("todo formato de seção aparece no capítulo Combinações, com o nome da tela", () => {
    const com = SKINS.filter((s) => s.composicao);
    expect(com.length).toBeGreaterThan(3);
    for (const skin of com) {
      expect(texto).toContain(`## ${skin.nome}: os formatos`);
      for (const { formatos } of Object.values(skin.composicao!.secoes)) {
        for (const f of formatos) expect(texto).toContain(f.nome);
      }
    }
  });

  it("todo tipo de consulta paga aparece com o teto do código", () => {
    for (const sku of SKUS) expect(texto).toContain(`${SKU_LABELS[sku]}: ${DEFAULT_CAPS[sku]}.`);
  });

  it("todo código de erro tem o que fazer", () => {
    const codigos = [...new Set(
      arquivos("src/lib")
        .filter((a) => a.endsWith(".ts") && !a.includes("__tests__"))
        .flatMap((a) => [...ler(`src/lib/${a}`).matchAll(/readonly code = "([a-z_]+)"/g)].map((m) => m[1])),
    )];
    expect(codigos.length).toBeGreaterThan(10);
    const cobertos = ERROS.flatMap(({ codigos: c = [] }) => c);
    expect(codigos.filter((c) => !cobertos.includes(c))).toEqual([]);
  });
});

describe("os nomes do manual são os da tela", () => {
  const verbetes = [
    ...Object.entries(TELAS),
    ...JANELAS.map((j) => [j.nome, j] as const),
    ["editor", EDITOR_GERAL] as const,
    ...Object.entries(ABAS),
  ];

  it.each(verbetes)("%s", (_, { acoes, fontes }) => {
    // A tela quebra a linha no meio do texto do botão: compara com um espaço só.
    const codigo = fontes.map((f) => ler(f).replace(/\s+/g, " ")).join("\n");
    expect(acoes.map(({ nome }) => nome).filter((nome) => !codigo.includes(nome))).toEqual([]);
  });

  it("as mensagens de erro existem no código", () => {
    const codigo = arquivos("src")
      .filter((a) => /\.tsx?$/.test(a) && !a.includes("__tests__") && !a.includes("lib/manual/"))
      .map((a) => ler(`src/${a}`))
      .join("\n");
    expect(ERROS.map(({ mensagem }) => mensagem).filter((m) => !codigo.includes(m))).toEqual([]);
  });
});

describe("a página se sustenta", () => {
  const ancoras = capitulos.flatMap(({ id, blocos }) => [
    id,
    ...blocos.flatMap((b) => (b.tipo === "titulo" ? [b.id] : [])),
  ]);

  it("nenhuma âncora se repete", () => {
    expect(ancoras.filter((a, i) => ancoras.indexOf(a) !== i)).toEqual([]);
  });

  it("toda entrada de O que mudou leva a um capítulo que existe", () => {
    expect(MUDANCAS.map(({ capitulo }) => capitulo).filter((c) => !ancoras.includes(c))).toEqual([]);
  });

  it("O que mudou vem do mais novo para o mais antigo, sem repetir id", () => {
    const datas = MUDANCAS.map(({ data }) => data);
    expect(datas.every((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))).toBe(true);
    expect(datas).toEqual([...datas].sort().reverse());
    expect(new Set(MUDANCAS.map(({ id }) => id)).size).toBe(MUDANCAS.length);
  });

  it("não vaza nome de variável de ambiente nem telefone", () => {
    expect(texto).not.toMatch(/\b[A-Z]{2,}_[A-Z_]{2,}\b/);
    expect(texto).not.toMatch(/\d{4,5}-\d{4}/);
  });

  it("mostra quanto o usuário usou e quanto resta", () => {
    expect(texto).toContain("Hoje: você usou 3 de 10. Restam 7. Volta a zero em 29/12 às 00:00.");
    expect(texto).toContain("Hoje: você usou 12 de 10. Restam 0.");
    expect(texto).toContain("Hoje: você usou 0. Sem limite para você.");
  });
});

describe("novidades", () => {
  it("quem nunca abriu tem tudo novo; quem leu a última, nada", () => {
    expect(novidadesDesde(undefined).size).toBe(MUDANCAS.length);
    expect(novidadesDesde(MUDANCAS[0].id).size).toBe(0);
  });

  it("só o que entrou acima da última lida é novo, mesmo no mesmo dia", () => {
    expect([...novidadesDesde(MUDANCAS[2].id)]).toEqual([MUDANCAS[0].id, MUDANCAS[1].id]);
    expect(manualEmTexto(montar(MUDANCAS[1].id)).match(/\(novo\)/g)).toHaveLength(1);
  });
});

describe("combinados", () => {
  it("vazio, o capítulo não existe; escrito, é o segundo", () => {
    expect(comCombinados(capitulos, "").map(({ id }) => id)).not.toContain("combinados");
    const com = comCombinados(capitulos, "Avise antes de excluir.");
    expect(com[1].id).toBe("combinados");
    expect(manualEmTexto(com)).toContain("# 2. Combinados da equipe\n\nAvise antes de excluir.");
  });
});
