import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST as TROCAR } from "@/app/api/apresentacoes/agenda/route";
import { POST as ABRIR } from "@/app/api/apresentacoes/route";
import { PUT as PUT_CONFIG } from "@/app/api/config/route";
import { PUT as PUT_AVULSA } from "@/app/api/demos-avulsas/[id]/demo/route";
import { POST as CRIAR_AVULSA } from "@/app/api/demos-avulsas/route";
import { PUT as PUT_LEAD } from "@/app/api/leads/[id]/demo/route";
import { gerarSugestaoDemo } from "@/lib/ai";
import { DEFAULT_AUTOMACAO_CONFIG } from "@/lib/automacao/config";
import { execucaoRef } from "@/lib/automacao/execucao";
import { processarUnidadeDemo } from "@/lib/automacao/unidades";
import { DEFAULT_CONFIG } from "@/lib/config";
import type { Lead } from "@/lib/leads/types";
import { comSite } from "@/lib/simulacao/modulos/site";
import { modulosDaDemo } from "@/lib/simulacao/nichos";
import { acharApresentacao } from "@/lib/simulacao/servidor/repo";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";

import { ferramentaDoSite, opcoesDeModo, tituloDaEscolha } from "../agendaPor";
import { montarPatch } from "../patch";
import { getSkin, SKINS } from "../registry";
import { trocarAgenda } from "../trocaVariante";
import type { SkinDefinition } from "../types";
import { exemploDaSkin } from "../variantes";

let db: FakeFirestore;
let cookie: string;
vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));
vi.mock("@/lib/ai", async (original) => ({
  ...(await original<object>()),
  aiDisponivel: () => true,
  gerarSugestaoDemo: vi.fn(),
}));

const skin = getSkin("petshop-focinho-feliz") as SkinDefinition;
const CORPO = { skinId: skin.id, themeId: skin.themeDefault.id, dados: {} };

beforeEach(async () => {
  db = new FakeFirestore();
  vi.stubEnv("APP_PASSWORD", "segredo123");
  cookie = await cookieDeSessao(db, { id: "admin", papel: "admin" });
  db.seed("leads/A", {
    placeId: "A",
    nome: "Pet A",
    status: "novo",
    enriquecido: false,
    telefoneIntl: "+55 44 99154-3803",
    busca: { nicho: "pet shop", regiao: "Maringá", em: "2026-09-01T00:00:00.000Z" },
    horarios: { faixas: [], utcOffsetMinutes: -180, obtidoEm: "2026-09-01T00:00:00.000Z" },
    criadoEm: "2026-09-01T00:00:00.000Z",
    atualizadoEm: "2026-09-01T00:00:00.000Z",
  });
});
afterEach(() => vi.unstubAllEnvs());

const req = (metodo: string, corpo: unknown) =>
  new Request("http://localhost/api", { method: metodo, headers: { cookie }, body: JSON.stringify(corpo) });
const putLead = async (corpo: object) => {
  const res = await PUT_LEAD(req("PUT", corpo), { params: Promise.resolve({ id: "A" }) });
  return { status: res.status, modo: (await res.json()).lead?.demo?.agendaPor };
};
const leadA = () => db.getDoc("leads/A") as unknown as Lead;
const semCampo = () =>
  db.seed("leads/A", { ...db.getDoc("leads/A")!, demo: { ...CORPO, criadoEm: "x", atualizadoEm: "x" } });

describe("quem salva", () => {
  it("demo nova nasce com o padrão da casa, e o save seguinte sem o campo o mantém", async () => {
    expect((await putLead(CORPO)).modo).toBe("ambos");
    expect((await putLead({ ...CORPO, agendaPor: "site" })).modo).toBe("site");
    expect((await putLead(CORPO)).modo).toBe("site");
  });

  it("o padrão é do admin, e vale para lead e avulsa", async () => {
    expect((await PUT_CONFIG(req("PUT", { agendaPor: "whatsapp" }))).status).toBe(200);
    expect((await putLead(CORPO)).modo).toBe("whatsapp");
    const { avulsa } = await (await CRIAR_AVULSA(req("POST", { nome: "Pet do Zé", ...CORPO }))).json();
    expect(avulsa.demo.agendaPor).toBe("whatsapp");
    const depois = await PUT_AVULSA(req("PUT", CORPO), { params: Promise.resolve({ id: avulsa.id }) });
    expect((await depois.json()).avulsa.demo.agendaPor).toBe("whatsapp");
  });

  it("demo que já existia sem o campo continua sem ele até alguém escolher", async () => {
    semCampo();
    expect(await putLead({ ...CORPO, dados: { slogan: "Novo" } })).toEqual({ status: 200, modo: undefined });
    expect((await putLead({ ...CORPO, agendaPor: "ambos" })).modo).toBe("ambos");
  });

  it("trocar de template leva a escolha junto: ela é do comércio", async () => {
    await putLead({ ...CORPO, agendaPor: "site" });
    const outra = SKINS.find((s) => s.id !== skin.id)!;
    expect((await putLead({ skinId: outra.id, themeId: outra.themeDefault.id, dados: {} })).modo).toBe("site");
  });

  it("valor que não existe é recusado, na demo e no Config", async () => {
    expect((await putLead({ ...CORPO, agendaPor: "telefone" })).status).toBe(400);
    expect((await PUT_CONFIG(req("PUT", { agendaPor: "telefone" }))).status).toBe(400);
  });

  it("a automação salva duas vezes, e a segunda não apaga a escolha", async () => {
    db.seed("config/app", { agendaPor: "site" });
    vi.mocked(gerarSugestaoDemo).mockImplementation(async (_db, lead, s) => {
      // Entre um save e o outro o campo já está lá.
      expect(lead.demo?.agendaPor).toBe("site");
      return { themeId: s.themeDefault.id, destaque: "", fonteDisplay: "", animacao: "sutil", descricao: "Da IA" } as never;
    });
    const now = new Date("2026-09-20T06:30:00Z");
    const execucao = { id: "x1", orcamento: {}, unidades: [], demosCriadas: [] };
    await execucaoRef(db, "x1").set(execucao);
    const saida = await processarUnidadeDemo(
      { db, execucao, config: { ...DEFAULT_AUTOMACAO_CONFIG, textoIA: true }, caps: DEFAULT_CONFIG.caps, now } as never,
      { id: "u1", tipo: "demo", leadId: "A", estado: "pendente" } as never,
    );
    expect(saida.detalhes).toMatchObject({ ia: "ok" });
    expect(leadA().demo?.dados.secoes?.hero?.texto).toBe("Da IA");
    expect(leadA().demo?.agendaPor).toBe("site");
  });
});

describe("janela Apresentar", () => {
  const alvo = { demoId: "A", avulsa: false };
  const abrir = async () => (await ABRIR(req("POST", { ...alvo, utcOffsetMinutes: -180 }))).json();
  const naSessao = async () => {
    const { estado } = (await acharApresentacao(db, "A", false))!;
    return { modo: comSite(estado).config.agendaPor, seq: estado.seq };
  };

  it("demo sem o campo se apresenta com os dois, e abrir não grava nada nela", async () => {
    semCampo();
    expect((await abrir()).agendaPor).toBe("ambos");
    expect(leadA().demo).not.toHaveProperty("agendaPor");
  });

  it("trocar grava na demo e muda a sessão aberta, sem recomeçar nem dizer que a demo mudou", async () => {
    await putLead(CORPO);
    const antes = await abrir();
    const { seq } = await naSessao();
    expect((await TROCAR(req("POST", { ...alvo, agendaPor: "site" }))).status).toBe(200);
    expect(leadA().demo?.agendaPor).toBe("site");
    expect(await naSessao()).toEqual({ modo: "site", seq: seq + 1 });
    expect(await abrir()).toMatchObject({
      segredoPainel: antes.segredoPainel,
      reaberta: true,
      mudou: false,
      agendaPor: "site",
    });
  });

  it("sem sessão do Radar ou com modo inventado, recusa", async () => {
    await putLead(CORPO);
    expect((await TROCAR(req("POST", { ...alvo, agendaPor: "x" }))).status).toBe(400);
    cookie = "";
    expect((await TROCAR(req("POST", { ...alvo, agendaPor: "site" }))).status).toBe(401);
  });
});

describe("o nome acompanha o ramo", () => {
  const de = (nicho: string) => modulosDaDemo(nicho);
  it.each([
    ["barbearia", "Como o cliente agenda", "agendamento"],
    ["lancheria", "Como o cliente pede", "pedido"],
    ["advocacia", "Como o cliente fala com vocês", "triagem"],
    ["contabilidade", "Como o cliente fala com vocês", "triagem"],
    ["imobiliaria", "Como o cliente agenda", "proposta"],
  ])("%s", (nicho, titulo, ferramenta) => {
    expect(tituloDaEscolha(de(nicho))).toBe(titulo);
    expect(ferramentaDoSite(de(nicho))).toBe(ferramenta);
  });
  it("o canal nunca é a ferramenta, esteja onde estiver na ordem", () => {
    expect(ferramentaDoSite(["conversa", "pagamento", "orcamento", "agendamento"])).toBe("orcamento");
    expect(opcoesDeModo(["conversa", "pedido"])[0].nota).toContain("o pedido");
  });
});

describe("trocar o modo troca só texto que ninguém editou", () => {
  // Uma declaração de mentira: o que se testa é o caminho, não o texto.
  const id = skin.themeDefault.id;
  const antiga = skin.agenda;
  beforeEach(() => {
    skin.agenda = { [id]: { secoes: { pedido: { titulo: "Escolha o dia", texto: "Texto do site" } } } };
  });
  afterEach(() => {
    if (antiga) skin.agenda = antiga;
    else delete skin.agenda;
  });

  it("ida e volta, com um texto escrito à mão no meio", () => {
    const montagem = (modo?: "site") => ({
      base: () => exemploDaSkin(skin, id, null, modo),
      montar: (_r: unknown, _s: SkinDefinition, patch?: object) => {
        const base = exemploDaSkin(skin, id, null, modo);
        const secoes = { ...base.secoes };
        for (const [k, v] of Object.entries((patch as { secoes?: object })?.secoes ?? {})) secoes[k] = { ...secoes[k], ...v };
        return { ...base, secoes };
      },
    });
    const comum = montagem().base();
    const escrito = { ...comum, secoes: { ...comum.secoes, pedido: { ...comum.secoes.pedido, texto: "Chama no WhatsApp" } } };
    const troca = { registro: null, skin, themeId: id };
    const noSite = trocarAgenda({ ...troca, antes: montagem(), depois: montagem("site"), dados: escrito });
    expect(noSite.secoes.pedido).toMatchObject({ titulo: "Escolha o dia", texto: "Chama no WhatsApp" });
    expect(montarPatch(montagem("site").base(), noSite, skin).secoes).toEqual({ pedido: { texto: "Chama no WhatsApp" } });
    expect(trocarAgenda({ ...troca, antes: montagem("site"), depois: montagem(), dados: noSite })).toEqual(escrito);
  });
});
