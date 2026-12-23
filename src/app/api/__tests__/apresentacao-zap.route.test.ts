import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { loadConfig } from "@/lib/config";
import { SKINS } from "@/lib/demos/registry";
import { loadFilaConfig } from "@/lib/fila/config";
import { flushGruposMaduros } from "@/lib/fila/flushRespostas";
import { CANAL_INDIVIDUAL, processarMensagemRecebida } from "@/lib/fila/mensagemRecebida";
import { saveDemo } from "@/lib/leads/repo";
import { sessaoCompleta } from "@/lib/simulacao/__tests__/apoio";
import {
  abrirApresentacao,
  acharApresentacao,
  encerrarApresentacao,
  limparApresentacoes,
  registrarEvento,
} from "@/lib/simulacao/servidor/repo";
import { moverCobranca } from "@/lib/simulacao/servidor/pagamento";
import { trocarCanal } from "@/lib/simulacao/servidor/zap";
import { MAX_RESPOSTAS_ZAP } from "@/lib/simulacao/zap";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";
import { POST as CANAL } from "../apresentacoes/canal/route";
import { POST as ABRIR } from "../apresentacoes/route";
import { POST as TESTAR } from "../apresentacoes/testar/route";
import { POST } from "../fila/mensagem-recebida/route";

/**
 * "WhatsApp de verdade": a apresentação pendurada na rota que a fila já usa.
 * O que estes testes seguram primeiro é que a rota, sem apresentação, é a
 * MESMA de antes; depois, que ela só fala com quem escreveu com o código.
 */

const CHAVE = "chave-do-celular";
const AGORA = new Date("2026-01-06T13:00:00.000Z");
const DONO = "+55 16 98213-3909";
const EXCECAO = "5511912345678";
const NUMERO = "5516999990000";

let db: FakeFirestore;
vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

const espioes = [vi.spyOn(console, "log"), vi.spyOn(console, "error"), vi.spyOn(console, "warn")];

beforeEach(() => {
  db = new FakeFirestore();
  vi.useFakeTimers({ now: AGORA, toFake: ["Date"] });
  vi.stubEnv("RADAR_DEVICE_KEY", CHAVE);
  vi.stubEnv("APP_PASSWORD", "segredo123");
  espioes.forEach((e) => e.mockReset().mockImplementation(() => {}));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

function semearFila(banco: FakeFirestore) {
  banco.seed("leads/L", {
    placeId: "L",
    nome: "Barbearia do Zé",
    status: "contactado",
    enriquecido: false,
    telefoneIntl: DONO,
    criadoEm: "2026-01-01T00:00:00.000Z",
    atualizadoEm: "2026-01-01T00:00:00.000Z",
  });
  banco.seed("config/fila", { numeroExcecao: EXCECAO });
}

let n = 0;
const corpo = (extra: Record<string, unknown> = {}) => ({
  remetente: DONO,
  texto: "Oi, tenho interesse!",
  canal: CANAL_INDIVIDUAL,
  recebidoEm: AGORA.toISOString(),
  chave: `n${(n += 1)}`,
  ...extra,
});
const mandar = (c: unknown) =>
  POST(
    new Request("http://localhost/api/fila/mensagem-recebida", {
      method: "POST",
      headers: { authorization: `Bearer ${CHAVE}` },
      body: JSON.stringify(c),
    }),
  );
const dizer = async (texto: string, extra: Record<string, unknown> = {}) =>
  (await mandar(corpo({ texto, ...extra }))).json();

const COLECOES = [
  "leads", "leads/L/respostas", "filaRespostasPendentes", "filaExcecaoLog", "filaEnvios", "config",
  "apresentacoes", "apresentacoesZap", "usage",
];
async function fotografia(banco: FakeFirestore, colecoes = COLECOES) {
  const tudo: Record<string, unknown> = {};
  for (const c of colecoes) {
    for (const d of (await banco.collection(c).get()).docs) tudo[`${c}/${d.id}`] = d.data();
  }
  return tudo;
}

/** Uma apresentação aberta com o WhatsApp de verdade ligado. */
async function apresentar(demoId = "A") {
  const { apresentacao } = await abrirApresentacao(db, { demoId, avulsa: true, config: sessaoCompleta().config });
  await trocarCanal(db, { demoId, avulsa: true, numero: NUMERO });
  const sessao = async () => (await acharApresentacao(db, demoId, true))!;
  return { sessao, painel: apresentacao.segredoPainel, codigo: (await sessao()).estado.zap!.codigo };
}

describe("sem apresentação, nada muda", () => {
  const casos: [string, Record<string, unknown>][] = [
    ["lead", {}],
    ["número de exceção", { remetente: EXCECAO }],
    ["grupo", { canal: "group_chat_defaults_1" }],
    ["desconhecido", { remetente: "+55 11 90000-0000" }],
    ["código que não existe", { texto: "Quero agendar (cód. 7K2P)" }],
  ];

  it.each(casos)("%s: corpo e banco idênticos, byte a byte, aos do caminho de sempre", async (_, extra) => {
    // O que a rota fazia antes desta parte existir, sobre um banco igual.
    const antigo = new FakeFirestore();
    semearFila(antigo);
    const c = corpo(extra);
    const [fila, app] = await Promise.all([loadFilaConfig(antigo), loadConfig(antigo)]);
    await flushGruposMaduros(antigo, AGORA, fila, app);
    await processarMensagemRecebida(antigo, c as never, AGORA, fila);

    if (extra.remetente === EXCECAO) {
      expect((await antigo.collection("filaExcecaoLog").get()).docs).toHaveLength(1);
    }

    semearFila(db);
    const res = await mandar(c);
    expect(res.status).toBe(200);
    expect(await res.text()).toBe('{"ok":true}');
    expect(JSON.stringify(await fotografia(db))).toBe(JSON.stringify(await fotografia(antigo)));
  });

  it("com uma apresentação aberta, quem não mandou o código continua no caminho de sempre", async () => {
    semearFila(db);
    await apresentar();
    expect(await dizer("Oi, tenho interesse!")).toEqual({ ok: true });
    expect(db.getDoc("leads/L")).toMatchObject({ status: "respondeu" });
  });
});

describe("com o código", () => {
  it("responde, agenda na sessão e as mensagens seguintes não precisam do código", async () => {
    const { sessao, codigo } = await apresentar();
    const inicio = performance.now();
    const primeira = await dizer(`Olá! Quero agendar: Corte (cód. ${codigo})`);
    expect(performance.now() - inicio).toBeLessThan(1_000);
    expect(primeira.responder).toMatch(/1\. .+\n2\. .+\n3\. /);

    const segunda = await dizer("1");
    expect(segunda.responder).toContain("está agendado: Corte");
    const { estado } = await sessao();
    expect(estado.modulos.agendamento!.lista.filter((a) => !a.exemplo)).toHaveLength(1);
    // O código não suja a conversa que aparece no painel.
    expect(estado.modulos.conversa!.mensagens[0].texto).toBe("Olá! Quero agendar: Corte");
    expect(estado.modulos.conversa!.mensagens.every((m) => m.via === "zap")).toBe(true);
  });

  it("o sinal vai como endereço da nossa página, sem código Pix, e pagar garante o horário", async () => {
    const { sessao, codigo } = await apresentar();
    await dizer(`Quero agendar: Corte (cód. ${codigo})`);
    const { responder } = await dizer("1");
    const [endereco] = responder.match(/http\S+/)!;
    const { origin, pathname } = new URL(endereco);
    expect(origin).toBe("http://localhost");
    expect(pathname).toMatch(/^\/demo\/pagar\/[0-9a-f]{56}$/);
    expect(responder).toContain("Demonstração, nenhum valor é cobrado");
    expect(responder).not.toMatch(/000201|bcb\.pix/i);
    const token = pathname.split("/").at(-1);
    await moverCobranca(db, token, "pagar");
    expect(await moverCobranca(db, token, "concluir")).toBe("aprovado");
    const { agendamento, conversa } = (await sessao()).estado.modulos;
    expect(agendamento!.lista.find((a) => !a.exemplo)!.status).toBe("confirmado");
    expect(conversa!.mensagens.at(-1)!.texto).toContain("Sinal recebido");
  });

  it("o dono que já é lead (ou o número de exceção): nada muda no lead, sem rascunho e sem histórico", async () => {
    semearFila(db);
    const { codigo } = await apresentar();
    const fila = COLECOES.filter((c) => !c.startsWith("apresentacoes"));
    const antes = await fotografia(db, fila);
    for (const remetente of [DONO, EXCECAO]) {
      expect((await dizer(`Oi (cód. ${codigo})`, { remetente })).responder).toBeTruthy();
      expect((await dizer("onde fica?", { remetente })).responder).toContain("Rua das Flores");
    }
    expect(await fotografia(db, fila)).toEqual(antes);
  });

  it("a mesma chave duas vezes responde uma vez só, e entra uma vez só", async () => {
    const { sessao, codigo } = await apresentar();
    const c = corpo({ texto: `onde fica? (cód. ${codigo})` });
    expect((await (await mandar(c)).json()).responder).toBeTruthy();
    const { seq } = (await sessao()).estado;
    expect(await (await mandar(c)).text()).toBe('{"ok":true}');
    expect((await sessao()).estado.seq).toBe(seq);
  });

  it("a própria resposta voltando como notificação não vira conversa sozinha", async () => {
    const { sessao, codigo } = await apresentar();
    const { responder } = await dizer(`Quero agendar (cód. ${codigo})`);
    const { seq } = (await sessao()).estado;
    expect(await dizer(responder)).toEqual({ ok: true });
    expect(await dizer(`Você: ${responder}`)).toEqual({ ok: true });
    expect((await sessao()).estado.seq).toBe(seq);
  });

  it("duas chegando juntas: cada uma tem a sua resposta, nenhuma se perde", async () => {
    const { sessao, codigo } = await apresentar();
    await dizer(`oi (cód. ${codigo})`);
    const respostas = await Promise.all([dizer("onde fica?"), dizer("quanto é o corte?")]);
    expect(respostas.every((r) => r.responder)).toBe(true);
    expect((await sessao()).estado.modulos.conversa!.mensagens).toHaveLength(6);
  });

  it("vencido, de sessão encerrada, trocado por outro e mal escrito não respondem", async () => {
    const { codigo } = await apresentar();
    expect(await dizer(`oi (cód. ${codigo}X)`)).toEqual({ ok: true });
    // Desligar e ligar de novo troca o código.
    await trocarCanal(db, { demoId: "A", avulsa: true });
    expect(await dizer(`oi (cód. ${codigo})`)).toEqual({ ok: true });
    await trocarCanal(db, { demoId: "A", avulsa: true, numero: NUMERO });
    expect(await dizer(`oi (cód. ${codigo})`)).toEqual({ ok: true });
    const novo = (await acharApresentacao(db, "A", true))!.estado.zap!.codigo;
    expect((await dizer(`oi (cód. ${novo})`)).responder).toBeTruthy();
    expect((await dizer("onde fica?")).responder).toBeTruthy();
    vi.setSystemTime(AGORA.getTime() + 12 * 60 * 60_000);
    expect(await dizer(`oi (cód. ${novo})`)).toEqual({ ok: true });
  });

  it("de outra sessão: o remetente passa para ela, e a primeira não recebe mais nada", async () => {
    const a = await apresentar("A");
    const b = await apresentar("B");
    expect(a.codigo).not.toBe(b.codigo);
    await dizer(`oi (cód. ${a.codigo})`);
    const seqA = (await a.sessao()).estado.seq;
    expect((await dizer(`oi (cód. ${b.codigo})`)).responder).toBeTruthy();
    await dizer("onde fica?");
    expect((await a.sessao()).estado.seq).toBe(seqA);
    expect((await b.sessao()).estado.modulos.conversa!.mensagens).toHaveLength(4);
    // Encerrar a antiga não corta quem já está na nova.
    await encerrarApresentacao(db, "A", true);
    expect((await dizer("onde fica?")).responder).toBeTruthy();
  });

  it("uma pessoa assumiu: a mensagem aparece no painel e nada é respondido, até devolver", async () => {
    const { sessao, painel, codigo } = await apresentar();
    await dizer(`oi (cód. ${codigo})`);
    const evento = (tipo: string) =>
      registrarEvento(db, painel, { id: `painel${tipo}000000`, modulo: "conversa", tipo, dados: {} });
    await evento("assumir");
    expect(await dizer("onde fica?")).toEqual({ ok: true });
    expect((await sessao()).estado.modulos.conversa!.mensagens.at(-1)!.texto).toBe("onde fica?");
    await evento("devolver");
    expect((await dizer("onde fica?")).responder).toBeTruthy();
  });

  it("no máximo 40 respostas; depois disso a mensagem entra e o painel é avisado", async () => {
    const { sessao, codigo } = await apresentar();
    let respostas = 0;
    for (let i = 0; i < MAX_RESPOSTAS_ZAP + 3; i += 1) {
      if ((await dizer(i ? "onde fica?" : `oi (cód. ${codigo})`)).responder) respostas += 1;
    }
    expect(respostas).toBe(40);
    const { conversa } = (await sessao()).estado.modulos;
    expect(conversa).toMatchObject({ modo: "pessoa", chamou: true });
    expect(conversa!.mensagens.filter((m) => m.de === "cliente")).toHaveLength(43);
  });

  it("encerrou, parou: a mensagem seguinte volta ao caminho de sempre, e não sobra elo nem texto", async () => {
    semearFila(db);
    const { codigo } = await apresentar();
    await dizer(`oi (cód. ${codigo})`);
    await encerrarApresentacao(db, "A", true);
    expect((await db.collection("apresentacoesZap").get()).docs).toHaveLength(0);
    expect(JSON.stringify(await fotografia(db, ["apresentacoes"]))).not.toContain("Rua das Flores, 120, Centro.\"");
    expect(db.getDoc("leads/L")).toMatchObject({ status: "contactado" });
    expect(await dizer("Oi de novo")).toEqual({ ok: true });
    expect(db.getDoc("leads/L")).toMatchObject({ status: "respondeu" });
  });

  it("contato salvo chega com o nome no lugar do número, e nomes diferentes não se misturam", async () => {
    const { codigo } = await apresentar();
    expect((await dizer(`oi (cód. ${codigo})`, { remetente: "Zé da Barbearia" })).responder).toBeTruthy();
    expect((await dizer("onde fica?", { remetente: "Zé da Barbearia" })).responder).toBeTruthy();
    expect(await dizer("onde fica?", { remetente: "Mãe" })).toEqual({ ok: true });
  });

  it("do número só fica hash, o texto nunca vai para o log, e o cron varre o que venceu", async () => {
    const { codigo } = await apresentar();
    await dizer(`segredo do dono (cód. ${codigo})`);
    const banco = JSON.stringify(await fotografia(db));
    expect(banco).not.toContain("982133909");
    expect(banco).not.toContain("98213-3909");
    // Também quando dá errado no meio.
    vi.spyOn(db, "runTransaction").mockRejectedValueOnce(new Error("falhou com: segredo do dono"));
    expect(await dizer("segredo do dono")).toEqual({ ok: true });
    expect(JSON.stringify(espioes.flatMap((e) => e.mock.calls))).not.toContain("segredo do dono");

    await limparApresentacoes(db, AGORA.getTime() + 13 * 60 * 60_000);
    expect(await fotografia(db, ["apresentacoes", "apresentacoesZap"])).toEqual({});
  });
});

describe("a tela Apresentar", () => {
  const skin = SKINS.find((s) => s.nicho === "barbearia")!;
  let cookie: string;
  const chamar = (rota: typeof CANAL, dados: Record<string, unknown> = {}, headers: Record<string, string> = { cookie }) =>
    rota(
      new Request("http://localhost/x", {
        method: "POST",
        headers,
        body: JSON.stringify({ demoId: "L", avulsa: false, ...dados }),
      }),
    );
  const abrir = async () => (await chamar(ABRIR, { utcOffsetMinutes: -180 })).json();
  const comNumero = (numeroApresentacao?: string) =>
    db.seed("usuarios/u1", { ...db.getDoc("usuarios/u1"), numeroApresentacao });

  beforeEach(async () => {
    semearFila(db);
    cookie = await cookieDeSessao(db, { id: "u1", nome: "Ana", papel: "membro" });
    await saveDemo(db, "L", { skinId: skin.id, themeId: skin.themeDefault.id, dados: {} }, AGORA, "u1");
  });

  it("sem número gravado, a opção vem desligada com o motivo, e a rota recusa", async () => {
    expect(await abrir()).toMatchObject({ canal: "site", zap: { motivo: "sem_numero" } });
    const res = await chamar(CANAL, { canal: "zap" });
    expect(res.status).toBe(400);
    expect((await res.json()).error.message).toContain("Configuração");
  });

  it("ligar, testar e desligar", async () => {
    comNumero(NUMERO);
    expect(await abrir()).toMatchObject({ canal: "site", zap: { numero: NUMERO } });
    expect((await chamar(TESTAR)).status).toBe(404);
    expect((await chamar(CANAL, { canal: "zap" })).status).toBe(200);
    const antes = await fotografia(db);
    const ensaio = await (await chamar(TESTAR)).json();
    expect(ensaio).toMatchObject({ codigo: true, aparelho: true });
    expect(ensaio.resposta).toMatch(/1\. /);
    // Ensaiar não grava, não gasta resposta e não aparece no painel.
    expect(await fotografia(db)).toEqual(antes);
    await chamar(CANAL, { canal: "site" });
    expect(await abrir()).toMatchObject({ canal: "site" });
  });

  it.each([DONO, "16982133909"])("o número do próprio cliente é recusado (%s)", async (numero) => {
    comNumero(numero.replace(/\D/g, ""));
    expect(await abrir()).toMatchObject({ zap: { motivo: "numero_do_cliente" } });
    expect((await chamar(CANAL, { canal: "zap" })).status).toBe(400);
  });

  it("as duas rotas exigem login", async () => {
    expect((await chamar(CANAL, { canal: "zap" }, {})).status).toBe(401);
    expect((await chamar(TESTAR, {}, {})).status).toBe(401);
  });
});
