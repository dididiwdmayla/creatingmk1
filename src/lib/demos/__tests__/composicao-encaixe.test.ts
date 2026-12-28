import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PUT as PUT_AVULSA } from "@/app/api/demos-avulsas/[id]/demo/route";
import { POST as CRIAR_AVULSA } from "@/app/api/demos-avulsas/route";
import { GET as CONTEXTO } from "@/app/api/demos/composicao/route";
import { PUT as PUT_LEAD } from "@/app/api/leads/[id]/demo/route";
import { gerarSugestaoDemo } from "@/lib/ai";
import { DEFAULT_AUTOMACAO_CONFIG } from "@/lib/automacao/config";
import { execucaoRef } from "@/lib/automacao/execucao";
import { processarUnidadeDemo } from "@/lib/automacao/unidades";
import { DEFAULT_CONFIG } from "@/lib/config";
import type { Lead } from "@/lib/leads/types";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";

import {
  composicaoOriginal,
  type Composicao,
  type ComposicaoDaSkin,
  type FormatoSecao,
} from "../composicao";
import { carregarHistorico, composicaoNoSave } from "../composicaoServidor";
import { montarPatch } from "../patch";
import { getSkin } from "../registry";
import type { SkinDefinition } from "../types";
import { exemploDaSkin } from "../variantes";
import { fontesDaDemo, resolverVisual, seguirOrdem } from "../visual";

let db: FakeFirestore;
let cookie: string;

vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

/**
 * Uma skin real sem composição ganha aqui uma declaração de mentira: o que se
 * testa é o CAMINHO (quem grava, quem lê, o que se perde), não o arranjo.
 */
const skin = getSkin("petshop-focinho-feliz") as SkinDefinition;
const SEM_HERO = skin.secoes.filter((s) => s.id !== "hero").map((s) => s.id);
const TIPOS = ["foto", "lista", "texto", "grade"] as const;

function declaracao(): ComposicaoDaSkin {
  const formato = (secao: string, i: number): FormatoSecao => ({
    id: `f${i}`,
    nome: `Formato ${i}`,
    como: `do jeito ${i}`,
    tipo: TIPOS[(i + SEM_HERO.indexOf(secao) + 4) % 4],
    peso: 1,
    fundo: "pagina",
    eixo: secao === "hero" && i === 2 ? "centro" : "esquerda",
    ...(i === 1 && secao === "hero" && { semImagens: { hero: "nenhum" as const } }),
    ...(i === 3 && secao === "hero" && { fonte: "manuscrita" }),
  });
  const secoes = ["hero", ...SEM_HERO];
  const personas = (skin.variantes ?? skin.themePresets).map((p) => p.id);
  const invertida = [...SEM_HERO.slice(0, -1).reverse(), SEM_HERO[SEM_HERO.length - 1]];
  return {
    direcoes: ["sobria", "equilibrada"],
    secoes: Object.fromEntries(
      secoes.map((s) => [s, { formatos: [0, 1, 2, 3].map((i) => formato(s, i)) }]),
    ),
    original: Object.fromEntries(
      personas.map((p) => [p, Object.fromEntries(secoes.map((s) => [s, "f0"]))]),
    ),
    acabamento: { canto: [{ id: "reto", descricao: "reto" }, { id: "suave", descricao: "suave" }] },
    ordens: [SEM_HERO, invertida],
    ordemOriginal: Object.fromEntries(personas.map((p) => [p, 0])),
    codigo: {
      prefixo: "PT",
      versoes: [
        {
          formatos: Object.fromEntries(secoes.map((s) => [s, 4])),
          acabamento: { canto: 2 },
          ordens: 2,
        },
      ],
    },
  };
}

const PRESET = skin.themeDefault.id;
const CORPO = { skinId: skin.id, themeId: PRESET, dados: {} };

beforeEach(async () => {
  db = new FakeFirestore();
  skin.composicao = declaracao();
  vi.stubEnv("APP_PASSWORD", "segredo123");
  cookie = await cookieDeSessao(db, { id: "admin", papel: "admin" });
  for (const id of ["A", "B"])
    db.seed(`leads/${id}`, {
      placeId: id,
      nome: `Pet ${id}`,
      status: "novo",
      enriquecido: false,
      telefoneIntl: "+55 44 99154-3803",
      busca: { nicho: "pet shop", regiao: "Maringá", em: "2026-09-01T00:00:00.000Z" },
      horarios: { faixas: [], utcOffsetMinutes: -180, obtidoEm: "2026-09-01T00:00:00.000Z" },
      criadoEm: "2026-09-01T00:00:00.000Z",
      atualizadoEm: "2026-09-01T00:00:00.000Z",
    });
});

afterEach(() => {
  delete skin.composicao;
  vi.unstubAllEnvs();
});

const req = (metodo: string, corpo: unknown) =>
  new Request("http://localhost/api", {
    method: metodo,
    headers: { cookie },
    body: JSON.stringify(corpo),
  });

async function putLead(id: string, corpo: unknown): Promise<{ status: number; composicao?: Composicao | null }> {
  const res = await PUT_LEAD(req("PUT", corpo), { params: Promise.resolve({ id }) });
  return { status: res.status, composicao: (await res.json()).lead?.demo?.composicao };
}

async function criarAvulsa(extra: object = {}) {
  const res = await CRIAR_AVULSA(req("POST", { nome: "Pet do Zé", ...CORPO, ...extra }));
  expect(res.status).toBe(201);
  return (await res.json()).avulsa as { id: string; demo: { composicao?: Composicao | null } };
}

describe("demo nova nasce única", () => {
  it("lead: o primeiro PUT sem composição gera, e o seguinte mantém", async () => {
    const primeira = await putLead("A", CORPO);
    expect(primeira.composicao?.formatos).toHaveProperty("hero");
    const segunda = await putLead("A", { ...CORPO, dados: { slogan: "Outro" } });
    expect(segunda.composicao).toEqual(primeira.composicao);
  });

  it("lead: o que o editor mandou é o que fica", async () => {
    const original = composicaoOriginal(skin.composicao!, PRESET);
    const mandada = { ...original, formatos: { ...original.formatos, hero: "f2" }, travas: ["hero"] };
    expect((await putLead("A", { ...CORPO, composicao: mandada })).composicao).toEqual(mandada);
  });

  it("lead: `null` é original por escolha, e fica null", async () => {
    expect((await putLead("A", { ...CORPO, composicao: null })).composicao).toBeNull();
    expect((await putLead("A", CORPO)).composicao).toBeNull();
  });

  it("demo que já existia sem o campo continua sem ele", async () => {
    const lead = db.getDoc("leads/A")!;
    db.seed("leads/A", { ...lead, demo: { ...CORPO, criadoEm: "x", atualizadoEm: "x" } });
    const { composicao, status } = await putLead("A", { ...CORPO, dados: { slogan: "Novo" } });
    expect(status).toBe(200);
    expect(composicao).toBeUndefined();
  });

  it("avulsa: ausente gera, `null` é original, e o salvamento seguinte mantém", async () => {
    const propria = await criarAvulsa();
    expect(propria.demo.composicao?.formatos).toHaveProperty("hero");
    expect((await criarAvulsa({ composicao: null })).demo.composicao).toBeNull();

    const res = await PUT_AVULSA(req("PUT", CORPO), { params: Promise.resolve({ id: propria.id }) });
    expect((await res.json()).avulsa.demo.composicao).toEqual(propria.demo.composicao);
  });

  it("desligada no Config, ninguém ganha composição", async () => {
    db.seed("config/app", { composicao: { ligada: false } });
    expect((await putLead("A", CORPO)).composicao).toBeUndefined();
    expect((await criarAvulsa()).demo.composicao).toBeUndefined();
  });

  it("skin sem declaração não mexe em nada, e recusa composição", async () => {
    delete skin.composicao;
    expect((await putLead("A", CORPO)).composicao).toBeUndefined();
    const composicao = composicaoOriginal(declaracao(), PRESET);
    expect((await putLead("A", { ...CORPO, composicao })).status).toBe(400);
  });

  it("recusa formato que a skin não tem", async () => {
    const composicao = composicaoOriginal(skin.composicao!, PRESET);
    composicao.formatos.hero = "inventado";
    expect((await putLead("A", { ...CORPO, composicao })).status).toBe(400);
  });
});

vi.mock("@/lib/ai", async (original) => ({
  ...(await original<object>()),
  aiDisponivel: () => true,
  gerarSugestaoDemo: vi.fn(),
}));

describe("a automação salva duas vezes", () => {
  it("o texto por IA não apaga a composição", async () => {
    vi.mocked(gerarSugestaoDemo).mockImplementation(async (_db, _lead, s) => ({
      themeId: s.themeDefault.id,
      destaque: "",
      fonteDisplay: "",
      animacao: "sutil",
      descricao: "Texto que a IA escreveu",
    }) as never);
    const now = new Date("2026-09-20T06:30:00Z");
    const execucao = { id: "x1", orcamento: {}, unidades: [], demosCriadas: [] };
    await execucaoRef(db, "x1").set(execucao);
    const saida = await processarUnidadeDemo(
      { db, execucao, config: { ...DEFAULT_AUTOMACAO_CONFIG, textoIA: true }, caps: DEFAULT_CONFIG.caps, now } as never,
      { id: "u1", tipo: "demo", leadId: "A", estado: "pendente" } as never,
    );
    expect(saida.estado).toBe("feita");
    const { demo } = db.getDoc("leads/A") as unknown as Lead;
    expect(demo?.dados.secoes?.hero?.texto).toBe("Texto que a IA escreveu");
    expect(demo?.composicao?.formatos).toHaveProperty("hero");
  });
});

describe("memória das últimas demos", () => {
  it("guarda uma entrada por demo e entrega sem a própria", async () => {
    const { composicao } = await putLead("A", CORPO);
    await putLead("A", { ...CORPO, composicao });
    await putLead("B", CORPO);
    expect(await carregarHistorico(db, skin.id)).toHaveLength(2);
    expect(await carregarHistorico(db, skin.id, "A")).toHaveLength(1);

    const res = await CONTEXTO(
      new Request(`http://localhost/api/demos/composicao?skin=${skin.id}&demo=B`, { headers: { cookie } }),
    );
    const contexto = await res.json();
    expect(contexto).toMatchObject({ ligada: true, direcao: "equilibrada" });
    expect(contexto.historico).toHaveLength(1);
  });
});

describe("composicaoNoSave", () => {
  const composicao = composicaoOriginal(declaracao(), PRESET);
  it("mantém na mesma skin e larga quando o template muda", () => {
    expect(composicaoNoSave({ skinId: "x" }, { skinId: "x", composicao })).toEqual({ composicao });
    expect(composicaoNoSave({ skinId: "y" }, { skinId: "x", composicao })).toEqual({});
    expect(composicaoNoSave({ skinId: "x", composicao: null }, { skinId: "x", composicao })).toEqual({ composicao: null });
  });

  it("marca a hora só quando o site muda de cara", () => {
    const antes = { skinId: "x", composicao, composicaoEm: "2026-01-01" };
    const hora = (nova: Parameters<typeof composicaoNoSave>[0]) => composicaoNoSave(nova, antes, "2026-02-02").composicaoEm;
    expect(hora({ skinId: "x" })).toBe("2026-01-01");
    // Travar uma seção não muda a página; trocar um formato, voltar ao original ou mudar de template, sim.
    expect(hora({ skinId: "x", composicao: { ...composicao, travas: ["hero"], semente: "outra" } })).toBe("2026-01-01");
    expect(hora({ skinId: "x", composicao: { ...composicao, formatos: { ...composicao.formatos, hero: "novo" } } })).toBe("2026-02-02");
    expect(hora({ skinId: "x", composicao: null })).toBe("2026-02-02");
    expect(hora({ skinId: "y", composicao })).toBe("2026-02-02");
    // Demo que nasce não tem print de antes.
    expect(composicaoNoSave({ skinId: "x", composicao }, undefined, "2026-02-02").composicaoEm).toBeUndefined();
  });
});

describe("resolverVisual", () => {
  const com = (formatos: Record<string, string>, ordem?: string[]): Composicao => {
    const original = composicaoOriginal(skin.composicao!, PRESET);
    return { ...original, formatos: { ...original.formatos, ...formatos }, ...(ordem && { ordem }) };
  };

  it("sem composição, tema e exemplo são os de sempre", () => {
    const { theme, exemplo } = resolverVisual(skin, { themeId: PRESET });
    expect(theme.composicao).toBeUndefined();
    expect(exemplo).toBe(exemploDaSkin(skin, PRESET));
  });

  it("o alinhamento da abertura é do formato, e o da aba Tema vence", () => {
    const composicao = com({ hero: "f2" });
    expect(resolverVisual(skin, { themeId: PRESET, composicao }).theme.heroTitulo?.alinhamento).toBe("centro");
    const tema = { heroTitulo: { alinhamento: "direita" as const } };
    expect(resolverVisual(skin, { themeId: PRESET, composicao, tema }).theme.heroTitulo?.alinhamento).toBe("direita");
  });

  it("a ordem é base: não entra no patch; a arrumada à mão fica", () => {
    const composicao = com({}, skin.composicao!.ordens[1] as string[]);
    const { exemplo } = resolverVisual(skin, { themeId: PRESET, composicao });
    expect(exemplo.ordemSecoes).toEqual(skin.composicao!.ordens[1]);
    expect(montarPatch(exemplo, exemplo, skin).ordemSecoes).toBeUndefined();

    const antes = exemploDaSkin(skin, PRESET);
    expect(seguirOrdem(antes, antes, exemplo).ordemSecoes).toEqual(exemplo.ordemSecoes);
    const aMao = { ...antes, ordemSecoes: [SEM_HERO[1], SEM_HERO[0], ...SEM_HERO.slice(2)] };
    expect(seguirOrdem(aMao, antes, exemplo)).toBe(aMao);
  });

  it("formato que saiu do registro cai no original, sem derrubar", () => {
    const { theme } = resolverVisual(skin, { themeId: PRESET, composicao: com({ hero: "sumiu" }) });
    expect(theme.composicao?.formatos.hero).toBe("f0");
  });

  it("a fonte extra só é pedida quando o formato em uso precisa", async () => {
    const pedidas: unknown[][] = [];
    const comFontes = {
      ...skin,
      fontesVariante: async (...args: unknown[]) => {
        pedidas.push(args);
        return "";
      },
    } as SkinDefinition;
    for (const hero of ["f0", "f3"]) {
      const { fontesExtras } = resolverVisual(skin, { themeId: PRESET, composicao: com({ hero }) });
      await fontesDaDemo(comFontes, PRESET, fontesExtras);
    }
    expect(pedidas).toEqual([[PRESET], [PRESET, ["manuscrita"]]]);
  });
});
