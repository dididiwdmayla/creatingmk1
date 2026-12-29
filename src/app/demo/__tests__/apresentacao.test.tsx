import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SESSION_COOKIE } from "@/lib/auth";
import { criarDemoAvulsa } from "@/lib/demos/avulsas/repo";
import { CAPTURA_HEADER } from "@/lib/demos/capturas/seguranca.mjs";
import { SKINS } from "@/lib/demos/registry";
import { saveDemo } from "@/lib/leads/repo";
import { SCRIPT_INTERCEPTACAO } from "@/components/simulacao/interceptacao";
import { novoIdEvento } from "@/lib/simulacao/nucleo";
import {
  abrirApresentacao,
  encerrarApresentacao,
  registrarEvento,
  type Apresentacao,
} from "@/lib/simulacao/servidor/repo";
import { configDaDemo } from "@/lib/simulacao/servidor/sessao";
import { cookieDoSite } from "@/lib/simulacao/site";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";

/**
 * `?ap=` nas duas rotas públicas: quando a camada entra, quando NÃO entra, e
 * a prova de que sem ela a página é a de sempre.
 */

let db: FakeFirestore;
let jar: Record<string, string>;
let cabecalhos: Record<string, string>;

vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (nome: string) => (jar[nome] !== undefined ? { value: jar[nome] } : undefined),
  }),
  headers: async () => new Headers(cabecalhos),
}));
vi.mock("next/font/local", () => ({ default: () => ({ variable: "local-stub" }) }));
vi.mock("../fonts", () => ({
  demoCoreFontsClassName: "fonts-stub",
  resolveExtraFontClassNames: async () => "",
}));

const { default: DemoLead } = await import("../[leadId]/page");
const { default: DemoAvulsa } = await import("../avulsa/[id]/page");
const { PaginaDemo } = await import("../comum");

const barbearia = SKINS.find((s) => s.nicho === "barbearia")!;
const CONFIG = { skinId: barbearia.id, themeId: barbearia.themeDefault.id };

/** O que só existe na apresentação. Nada disto pode vazar para a demo comum. */
const MARCAS_DA_CAMADA = ["apx", "__radarAp", "Demonstração", "Cliente teste"];

let token: string;
let avulsaId: string;

beforeEach(async () => {
  db = new FakeFirestore();
  jar = {};
  cabecalhos = {};
  vi.unstubAllEnvs();
  vi.stubEnv("APP_PASSWORD", "segredo123");
  db.seed("leads/A", {
    placeId: "A",
    nome: "Barbearia do Zé",
    status: "novo",
    telefoneIntl: "+55 44 98457-0105",
    enriquecido: false,
    criadoEm: "2026-01-01T00:00:00.000Z",
    atualizadoEm: "2026-01-01T00:00:00.000Z",
  });
  token = (await saveDemo(db, "A", { ...CONFIG, dados: {} })).demo!.envios![0].token;
  avulsaId = (await criarDemoAvulsa(db, { nome: "Studio X" }, CONFIG, new Date(), "u1")).id;
});

async function abrir(demoId: string, avulsa: boolean): Promise<Apresentacao> {
  const config = await configDaDemo(db, { demoId, avulsa, offsetAparelho: -180 });
  return (await abrirApresentacao(db, { demoId, avulsa, config, nova: true })).apresentacao;
}

type Query = Record<string, string>;
const lead = (query: Query = {}) =>
  DemoLead({ params: Promise.resolve({ leadId: "A" }), searchParams: Promise.resolve(query) });
const avulsa = (query: Query = {}) =>
  DemoAvulsa({ params: Promise.resolve({ id: avulsaId }), searchParams: Promise.resolve(query) });
const html = async (pagina: Promise<ReactElement>) => renderToStaticMarkup(await pagina);

describe("sem segredo válido, a demo é a de sempre", () => {
  it.each([
    ["lead", lead, "A", false],
    ["avulsa", avulsa, undefined, true],
  ] as const)("%s: a árvore continua sendo só a da demo, com o mesmo HTML", async (_n, rota, id, ehAvulsa) => {
    const comum = await html(rota());
    for (const marca of MARCAS_DA_CAMADA) expect(comum).not.toContain(marca);
    // PaginaDemo devolve a própria raiz da skin, sem invólucro nenhum.
    const elemento = await rota();
    expect(elemento.type).toBe(PaginaDemo);
    expect(elemento.props).toMatchObject({ visitante: { interna: false } });
    expect(elemento.props).not.toHaveProperty("apresentacao");
    expect((PaginaDemo as (p: unknown) => ReactElement)(elemento.props).type).toBe("div");

    const demoId = id ?? avulsaId;
    const ap = await abrir(demoId, ehAvulsa);
    const outra = await abrir(ehAvulsa ? "A" : avulsaId, !ehAvulsa);
    const invalidos: Query[] = [
      { ap: "" },
      { ap: "qualquer-coisa" },
      { ap: "f".repeat(56) },
      // O segredo do painel não abre o lado do cliente.
      { ap: ap.segredoPainel },
      // Nem o de outra demo.
      { ap: outra.segredoCliente },
      { um: "1" },
    ];
    for (const query of invalidos) expect(await html(rota(query))).toBe(comum);

    await encerrarApresentacao(db, demoId, ehAvulsa);
    expect(await html(rota({ ap: ap.segredoCliente }))).toBe(comum);
  });

  it("vencida: abre a demo comum", async () => {
    const ap = await abrir("A", false);
    const doc = db.getDoc(`apresentacoes/${ap.id}`)!;
    db.seed(`apresentacoes/${ap.id}`, { ...doc, estado: { ...ap.estado, expiraEm: Date.now() - 1 } });
    expect(await html(lead({ ap: ap.segredoCliente }))).toBe(await html(lead()));
  });

  it("banco fora do ar na hora de conferir o segredo: a demo abre mesmo assim", async () => {
    const ap = await abrir("A", false);
    vi.spyOn(console, "error").mockImplementation(() => {});
    db.aoLer(`apresentacoes/${ap.id}`, () => {
      throw new Error("fora do ar");
    });
    expect(await html(lead({ ap: ap.segredoCliente }))).toBe(await html(lead()));
  });

  it("o motor de captura nunca recebe a camada, nem com o segredo na mão", async () => {
    vi.stubEnv("CAPTURA_SECRET", "segredo-do-motor");
    const ap = await abrir("A", false);
    cabecalhos = { [CAPTURA_HEADER]: "segredo-do-motor" };
    const capturada = await html(lead({ ap: ap.segredoCliente }));
    expect(capturada).toBe(await html(lead()));
    for (const marca of MARCAS_DA_CAMADA) expect(capturada).not.toContain(marca);
  });
});

describe("com o segredo do cliente", () => {
  it("a página inteira da demo continua lá, igual, e a camada vem depois", async () => {
    // "Pelo WhatsApp" não troca texto nenhum: sobra a marca de cada botão.
    await saveDemo(db, "A", { ...CONFIG, dados: {}, agendaPor: "whatsapp" });
    const comum = await html(lead());
    const ap = await abrir("A", false);
    const aberta = await html(lead({ ap: ap.segredoCliente }));
    expect(aberta).toContain('data-ag="agendar"');
    expect(aberta.replace(/ data-ag(-\w+)?="[^"]*"/g, "").startsWith(comum)).toBe(true);
    expect(aberta).toContain(SCRIPT_INTERCEPTACAO);
    // O outro segredo não sai daqui para lugar nenhum.
    const elemento = await lead({ ap: ap.segredoCliente });
    expect(JSON.stringify(elemento.props.apresentacao)).not.toContain(ap.segredoPainel);
  });

  it("não é visita: nada se grava, nem com o token de envio na mesma URL", async () => {
    const ap = await abrir("A", false);
    const antes = structuredClone(db.getDoc("leads/A"));
    await lead({ ap: ap.segredoCliente, t: token });
    expect(db.getDoc("leads/A")).toEqual(antes);
    // O mesmo token sem a apresentação registra — a prova de que ele valia.
    await lead({ t: token });
    expect(db.getDoc("leads/A")).not.toEqual(antes);
  });

  it("não mostra o selo de membro para quem está logado no Radar", async () => {
    const cookie = await cookieDeSessao(db, { id: "u1", nome: "Ana", papel: "admin" });
    jar = { [SESSION_COOKIE]: decodeURIComponent(cookie.split("=").slice(1).join("=")) };
    expect(await html(lead())).toContain("Vendo como membro");
    const ap = await abrir("A", false);
    expect(await html(lead({ ap: ap.segredoCliente }))).not.toContain("Vendo como membro");
  });

  it("um celular só: agenda própria e limpa, que não herda a da sessão", async () => {
    const ap = await abrir("A", false);
    const usado = { ...ap.estado, seq: 7, vistos: ["aaaaaaaaaaaa"] };
    db.seed(`apresentacoes/${ap.id}`, { ...db.getDoc(`apresentacoes/${ap.id}`)!, estado: usado });
    const dois = (await lead({ ap: ap.segredoCliente })).props.apresentacao;
    const um = (await lead({ ap: ap.segredoCliente, um: "1" })).props.apresentacao;
    expect(dois).toMatchObject({ um: false, estado: { seq: 7, vistos: [] } });
    expect(um).toMatchObject({ um: true, estado: { seq: 0, expiraEm: ap.estado.expiraEm } });
  });
});

/**
 * Lead sem WhatsApp: em TODA skin, em toda variante, os botões existem na
 * apresentação e nenhum número inventado aparece na página.
 */
describe("sem WhatsApp no lead", () => {
  const CASOS = SKINS.flatMap((skin) => skin.themePresets.map((t) => [skin.id, t.id] as const));

  it.each(CASOS)("%s / %s", async (skinId, themeId) => {
    db.seed("leads/A", { placeId: "A", nome: "Negócio sem Número", status: "novo", endereco: "Rua Um" });
    await saveDemo(db, "A", { skinId, themeId, dados: {} });
    const comum = await html(lead());
    expect(comum).not.toMatch(/wa\.me\/\d/);

    const ap = await abrir("A", false);
    const aberta = await html(lead({ ap: ap.segredoCliente }));
    // Só os links da página: o script da camada também cita o endereço.
    const links = [...aberta.replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/https:\/\/wa\.me\/(\d*)/g)];
    expect(links.length, "nenhum botão de WhatsApp na página").toBeGreaterThan(0);
    for (const [, digitos] of links) expect(digitos).toHaveLength(1);

    // Texto à vista que só existe aqui: nada que pareça telefone. A agenda à vista mostra horas ("13:30").
    const visivel = (pagina: string) =>
      pagina.replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, "\n");
    const antes = new Set(visivel(comum).split("\n"));
    const novos = visivel(aberta).split("\n").filter((linha) => !antes.has(linha) && !/^\d{1,2}:\d{2}$/.test(linha));
    for (const linha of novos) expect(linha.replace(/\D/g, "").length, linha).toBeLessThan(4);
    // E nada foi gravado no lead.
    expect(JSON.stringify(db.getDoc("leads/A"))).not.toContain("Agende em 1 minuto");
  });
});

describe("o dono olhando o próprio site (`&ver=1`)", () => {
  it("abre com o segredo do painel, e só com ele", async () => {
    const ap = await abrir("A", false);
    const comum = await html(lead());
    expect(await html(lead({ ap: ap.segredoPainel, ver: "1" }))).not.toBe(comum);
    expect(await html(lead({ ap: ap.segredoCliente, ver: "1" }))).toBe(comum);
    expect(await html(lead({ ap: ap.segredoPainel }))).toBe(comum);
  });
});

describe("Meu site: mudar ao vivo", () => {
  const mudar = async (ap: Apresentacao, tipo: string, dados: Record<string, unknown>) => {
    const evento = { id: novoIdEvento(), modulo: "site", tipo, dados };
    expect(await registrarEvento(db, ap.segredoPainel, evento)).toMatchObject({ resultado: { ok: true } });
  };

  it.each([
    ["lead", lead, "leads/A", false],
    ["avulsa", avulsa, undefined, true],
  ] as const)("%s: muda para quem está na sessão, e a demo não é tocada", async (_n, rota, doc, ehAvulsa) => {
    const demoId = ehAvulsa ? avulsaId : "A";
    const caminho = doc ?? `demosAvulsas/${avulsaId}`;
    const documento = structuredClone(db.getDoc(caminho));
    const comum = await html(rota());
    const ap = await abrir(demoId, ehAvulsa);
    const original = ap.estado.config.site!.itens[0];
    await mudar(ap, "editar", { item: 0, nome: "Corte da Casa Nova", valorCent: 98_700 });
    await mudar(ap, "aviso", { texto: "Hoje fechamos às 16h" });

    const naSessao = await html(rota({ ap: ap.segredoCliente }));
    expect(naSessao).toContain("Corte da Casa Nova");
    expect(naSessao).toMatch(/987/);
    // O link comum continua no original, e o banco também.
    expect(await html(rota())).toBe(comum);
    expect(comum).toContain(original.nome);
    expect(db.getDoc(caminho)).toEqual(documento);

    await mudar(ap, "desfazer", {});
    expect(await html(rota({ ap: ap.segredoCliente }))).not.toContain("Corte da Casa Nova");
  });

  it("um celular: a mudança vem do cookie do aparelho, e só com o segredo certo", async () => {
    const ap = await abrir("A", false);
    jar[cookieDoSite(ap.segredoCliente)] = '[[0,"Corte da Casa Nova",0]]';
    expect(await html(lead({ ap: ap.segredoCliente, um: "1" }))).toContain("Corte da Casa Nova");
    expect(await html(lead({ ap: ap.segredoCliente }))).not.toContain("Corte da Casa Nova");
    expect(await html(lead())).not.toContain("Corte da Casa Nova");
  });
});
