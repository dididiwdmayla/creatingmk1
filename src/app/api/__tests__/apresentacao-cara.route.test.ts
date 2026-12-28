import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { criarDemoAvulsa, deleteDemoAvulsa } from "@/lib/demos/avulsas/repo";
import { SKINS } from "@/lib/demos/registry";
import { saveDemo } from "@/lib/leads/repo";
import { novoIdEvento } from "@/lib/simulacao/nucleo";
import { abrirApresentacao, encerrarApresentacao, registrarEvento } from "@/lib/simulacao/servidor/repo";
import { configDaDemo } from "@/lib/simulacao/servidor/sessao";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";
import { GET } from "../demos/composicao/route";
import { POST as USO } from "../demo-apresentacao/uso/route";

/** "O dono escolheu esta versão": da apresentação até o editor, sem tocar na demo. */

let db: FakeFirestore;
let cookie: string;
vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

const skin = SKINS.find((s) => s.id === "advocacia-acervo")!;
const DEMO = { skinId: skin.id, themeId: skin.themeDefault.id };

beforeEach(async () => {
  vi.stubEnv("APP_PASSWORD", "segredo123");
  db = new FakeFirestore();
  cookie = await cookieDeSessao(db, { id: "u1", nome: "Ana", papel: "admin" });
  db.seed("leads/A", {
    placeId: "A",
    nome: "Aurora Advocacia",
    status: "novo",
    enriquecido: false,
    criadoEm: "2026-01-01T00:00:00.000Z",
    atualizadoEm: "2026-01-01T00:00:00.000Z",
  });
  await saveDemo(db, "A", { ...DEMO, dados: {} });
});
afterEach(() => vi.unstubAllEnvs());

async function abrir(demoId = "A", avulsa = false) {
  const config = await configDaDemo(db, { demoId, avulsa, offsetAparelho: -180 });
  return (await abrirApresentacao(db, { demoId, avulsa, config, nova: true })).apresentacao;
}
const escolher = (segredo: string, versao: number) =>
  registrarEvento(db, segredo, { id: novoIdEvento(), modulo: "site", tipo: "cara", dados: { versao } });
async function noEditor(demo = "A", avulsa = false, skinId = skin.id) {
  const url = `http://localhost/api/demos/composicao?skin=${skinId}&demo=${demo}${avulsa ? "&avulsa=1" : ""}`;
  const res = await GET(new Request(url, { headers: { cookie } }));
  expect(res.status).toBe(200);
  return (await res.json()).doDono;
}

describe("a escolha do dono", () => {
  it("chega ao editor durante e depois da apresentação, e a demo fica intacta", async () => {
    const lead = structuredClone(db.getDoc("leads/A"));
    const ap = await abrir();
    expect(await noEditor()).toBeUndefined();
    await escolher(ap.segredoPainel, 2);
    const { composicao } = ap.estado.config.site!.cara!.versoes[2];
    expect((await noEditor()).composicao).toEqual(composicao);
    await encerrarApresentacao(db, "A", false);
    expect(await noEditor()).toMatchObject({ ...DEMO, composicao });
    expect(db.getDoc("leads/A")).toEqual(lead);
    expect(await noEditor("A", false, "automotiva-reflexo"), "outra skin não usa").toBeUndefined();
  });

  it("voltar à versão da demo não vira escolha, e outra sessão sem toque não apaga a de antes", async () => {
    const ap = await abrir();
    await escolher(ap.segredoPainel, 1);
    await escolher(ap.segredoPainel, 0);
    await encerrarApresentacao(db, "A", false);
    expect(await noEditor()).toBeUndefined();

    await escolher((await abrir()).segredoPainel, 1);
    await encerrarApresentacao(db, "A", false);
    const feita = await noEditor();
    expect(feita).toBeDefined();
    await abrir();
    await encerrarApresentacao(db, "A", false);
    expect(await noEditor()).toEqual(feita);
  });

  it("com um celular só, vai com a contagem; versão que não existe é ignorada", async () => {
    const ap = await abrir();
    const contar = (toques: number, cara: unknown) =>
      USO(
        new Request("http://localhost/x", {
          method: "POST",
          body: JSON.stringify({ segredo: ap.segredoCliente, duracaoMs: 1_000, toques: { site: toques }, cara }),
        }),
      );
    expect((await contar(1, 9)).status).toBe(204);
    expect(await noEditor()).toBeUndefined();
    expect((await contar(2, 1)).status).toBe(204);
    expect((await noEditor()).composicao).toEqual(ap.estado.config.site!.cara!.versoes[1].composicao);
    expect((await contar(3, undefined)).status).toBe(204);
    expect(await noEditor(), "voltou à primeira").toBeUndefined();
  });

  it("vale para a avulsa, e some com ela", async () => {
    const { id } = await criarDemoAvulsa(db, { nome: "Studio X" }, DEMO, new Date(), "u1");
    const ap = await abrir(id, true);
    await escolher(ap.segredoPainel, 1);
    await encerrarApresentacao(db, id, true);
    expect(await noEditor(id, true)).toBeDefined();
    await deleteDemoAvulsa(db, id);
    expect(await noEditor(id, true)).toBeUndefined();
  });

  it("desligada em Config, a apresentação não oferece versões", async () => {
    db.seed("config/app", { composicao: { ligada: false, direcao: "equilibrada" } });
    const { loadConfig } = await import("@/lib/config");
    if ((await loadConfig(db)).composicao.ligada) throw new Error("semente do Config no lugar errado");
    expect((await abrir()).estado.config.site!.cara).toBeUndefined();
  });
});
