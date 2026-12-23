import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { SKINS } from "@/lib/demos/registry";
import { excluirLeadDefinitivo } from "@/lib/leads/exclusao";
import { saveDemo } from "@/lib/leads/repo";
import { novoIdEvento } from "@/lib/simulacao/nucleo";
import { MAX_HISTORICO } from "@/lib/simulacao/servidor/historico";
import {
  abrirApresentacao,
  encerrarApresentacao,
  limparApresentacoes,
  registrarEvento,
} from "@/lib/simulacao/servidor/repo";
import { idDaApresentacao } from "@/lib/simulacao/servidor/segredo";
import { configDaDemo } from "@/lib/simulacao/servidor/sessao";
import { DURACAO_SESSAO_MS } from "@/lib/simulacao/tipos";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";
import { GET } from "../apresentacoes/route";
import { GET as LER_ROTULOS, PUT as SALVAR_ROTULOS } from "../config/apresentacao/route";
import { POST as USO } from "../demo-apresentacao/uso/route";

/** O que a ficha do lead sabe das apresentações, e os rótulos do resumo. */

let db: FakeFirestore;
let cookie: string;
vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

const barbearia = SKINS.find((s) => s.nicho === "barbearia")!;
const T0 = Date.UTC(2026, 0, 6, 12);

beforeEach(async () => {
  vi.useFakeTimers({ now: T0, toFake: ["Date"] });
  vi.stubEnv("APP_PASSWORD", "segredo123");
  db = new FakeFirestore();
  cookie = await cookieDeSessao(db, { id: "u1", nome: "Ana", papel: "admin" });
  db.seed("leads/A", {
    placeId: "A",
    nome: "Barbearia do Zé",
    status: "novo",
    enriquecido: false,
    criadoEm: "2026-01-01T00:00:00.000Z",
    atualizadoEm: "2026-01-01T00:00:00.000Z",
  });
  await saveDemo(db, "A", { skinId: barbearia.id, themeId: barbearia.themeDefault.id, dados: {} }, new Date(T0), "u1");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

async function abrir(agora: number, avulsa = false) {
  const config = await configDaDemo(db, { demoId: "A", avulsa: false, offsetAparelho: -180 });
  return (await abrirApresentacao(db, { demoId: "A", avulsa, config, nova: true, criadoPor: "u1" }, agora)).apresentacao;
}
const avisar = (segredo: string, agora: number) =>
  registrarEvento(db, segredo, { id: novoIdEvento(), modulo: "site", tipo: "aviso", dados: { texto: "Oi" } }, agora);
async function ficha() {
  const res = await GET(new Request("http://localhost/api/apresentacoes?demoId=A", { headers: { cookie } }));
  expect(res.status).toBe(200);
  return (await res.json()).apresentacoes;
}

describe("a ficha do lead", () => {
  it("mostra a apresentação em curso, e a mesma depois de encerrada, sem tocar no lead", async () => {
    const lead = structuredClone(db.getDoc("leads/A"));
    const ap = await abrir(T0);
    expect(await ficha()).toEqual([]);
    await avisar(ap.segredoPainel, T0 + 1_000);
    await avisar(ap.segredoPainel, T0 + 61_000);
    const esperado = [{ sessao: ap.criadoEm, de: T0 + 1_000, ate: T0 + 61_000, por: "u1", toques: { site: 2 } }];
    expect(await ficha()).toEqual(esperado);

    await encerrarApresentacao(db, "A", false, T0 + 70_000);
    await encerrarApresentacao(db, "A", false, T0 + 71_000);
    expect(await ficha()).toEqual(esperado);
    expect(await limparApresentacoes(db, T0 + 80_000)).toBe(1);
    expect(db.getDoc(`apresentacoes/${idDaApresentacao("A", false)}`)).toBeUndefined();
    expect(await ficha()).toEqual(esperado);
    expect(db.getDoc("leads/A")).toEqual(lead);
  });

  it("recomeçar e vencer também guardam; aberta sem ninguém tocar, não", async () => {
    await avisar((await abrir(T0)).segredoPainel, T0 + 1_000);
    await avisar((await abrir(T0 + 10_000)).segredoPainel, T0 + 11_000);
    await abrir(T0 + 20_000);
    await limparApresentacoes(db, T0 + 20_000 + DURACAO_SESSAO_MS);
    expect((await ficha()).map((r: { de: number }) => r.de)).toEqual([T0 + 11_000, T0 + 1_000]);
  });

  it("não cresce para sempre, a avulsa não entra, e excluir o lead leva junto", async () => {
    for (let i = 0; i < MAX_HISTORICO + 3; i++) await avisar((await abrir(T0 + i * 1_000)).segredoPainel, T0 + i * 1_000 + 1);
    await encerrarApresentacao(db, "A", false, T0 + 60_000);
    expect(await ficha()).toHaveLength(MAX_HISTORICO);

    await avisar((await abrir(T0, true)).segredoPainel, T0 + 1);
    await encerrarApresentacao(db, "A", true, T0 + 2);
    expect(db.getDoc(`apresentacoesHistorico/${idDaApresentacao("A", true)}`)).toBeUndefined();

    await excluirLeadDefinitivo(db, { save: async () => {}, deleteByPrefix: async () => {}, publicUrl: String }, "A");
    expect(db.getDoc(`apresentacoesHistorico/${idDaApresentacao("A", false)}`)).toBeUndefined();
  });

  it("exige login", async () => {
    expect((await GET(new Request("http://localhost/api/apresentacoes?demoId=A"))).status).toBe(401);
  });
});

describe("um celular só conta de si", () => {
  const contar = (corpo: unknown) =>
    USO(new Request("http://localhost/x", { method: "POST", body: typeof corpo === "string" ? corpo : JSON.stringify(corpo) }));

  it("entra na ficha com a hora do servidor, e nunca anda para trás", async () => {
    const { segredoCliente: segredo } = await abrir(T0);
    expect((await contar({ segredo, duracaoMs: 60_000, toques: { conversa: 5, site: 2, invasor: 9 } })).status).toBe(204);
    expect((await contar({ segredo, duracaoMs: 10, toques: { conversa: 1 } })).status).toBe(204);
    expect(await ficha()).toMatchObject([{ de: T0 - 60_000, ate: T0, toques: { conversa: 5, site: 2 } }]);
  });

  it("recusa segredo errado, do painel, conta sem sentido e corpo grande", async () => {
    const { segredoCliente: segredo, segredoPainel } = await abrir(T0);
    const bom = { duracaoMs: 1, toques: { site: 1 } };
    expect((await contar({ segredo: "f".repeat(56), ...bom })).status).toBe(404);
    expect((await contar({ segredo: segredoPainel, ...bom })).status).toBe(404);
    expect((await contar("{")).status).toBe(404);
    expect((await contar({ segredo, duracaoMs: -1, toques: { site: 1 } })).status).toBe(400);
    expect((await contar({ segredo, duracaoMs: 1, toques: { site: 1e9 } })).status).toBe(400);
    expect((await contar({ segredo, ...bom, lixo: "x".repeat(2_000) })).status).toBe(413);
    expect(await ficha()).toEqual([]);
  });
});

describe("/api/config/apresentacao", () => {
  const salvar = (corpo: unknown, c = cookie) =>
    SALVAR_ROTULOS(new Request("http://localhost/x", { method: "PUT", body: JSON.stringify(corpo), headers: { cookie: c } }));
  const ler = async () => (await (await LER_ROTULOS()).json()).rotulos;

  it("começa sem nada definido, salva por recurso e volta atrás com null", async () => {
    expect(await ler()).toEqual({});
    expect((await salvar({ rotulos: { conversa: "incluido", zap: "proxima" } })).status).toBe(200);
    expect((await salvar({ rotulos: { conversa: null } })).status).toBe(200);
    expect(await ler()).toEqual({ zap: "proxima" });
  });

  it("só o admin, e só rótulo e recurso que existem", async () => {
    const membro = await cookieDeSessao(db, { id: "m1", papel: "membro" });
    expect((await salvar({ rotulos: { conversa: "incluido" } }, membro)).status).toBe(403);
    for (const ruim of [{}, { rotulos: { nada: "incluido" } }, { rotulos: { conversa: "gratis" } }, { rotulos: {}, x: 1 }]) {
      expect((await salvar(ruim)).status).toBe(400);
    }
    expect(await ler()).toEqual({});
  });
});
