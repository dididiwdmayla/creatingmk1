import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { criarDemoAvulsa } from "@/lib/demos/avulsas/repo";
import { SKINS } from "@/lib/demos/registry";
import { saveDemo } from "@/lib/leads/repo";
import { diasAbertos, horariosLivres } from "@/lib/simulacao/agenda";
import type { Apresentacao } from "@/lib/simulacao/servidor/repo";
import { novoIdEvento } from "@/lib/simulacao/nucleo";
import { idDaApresentacao } from "@/lib/simulacao/servidor/segredo";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";
import { DELETE as ENCERRAR, POST as ABRIR } from "../apresentacoes/route";
import { GET as CRON } from "../cron/route";
import { GET, POST } from "../demo-apresentacao/route";
import { GET as METRICAS } from "../metrics/route";

/**
 * As duas rotas do modo Apresentação, de ponta a ponta sobre o banco falso:
 * abrir (com login), usar (só com o segredo), encerrar, vencer e apagar.
 */

let db: FakeFirestore;
let cookie: string;
const fetchMock = vi.fn();

vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

const barbearia = SKINS.find((s) => s.nicho === "barbearia")!;
const CONFIG = { skinId: barbearia.id, themeId: barbearia.themeDefault.id };
/** Terça, 6 de janeiro de 2026, 9h em Brasília. */
const MANHA = new Date("2026-01-06T12:00:00.000Z");

beforeEach(async () => {
  vi.useFakeTimers({ now: MANHA, toFake: ["Date"] });
  db = new FakeFirestore();
  vi.stubEnv("APP_PASSWORD", "segredo123");
  vi.stubEnv("CRON_SECRET", "segredo-cron");
  // Qualquer chamada para fora (Google, Gemini) reprovaria o teste.
  fetchMock.mockReset().mockRejectedValue(new Error("nenhuma chamada externa"));
  vi.stubGlobal("fetch", fetchMock);
  cookie = await cookieDeSessao(db, { id: "u1", nome: "Ana", papel: "admin" });
  db.seed("leads/A", {
    placeId: "A",
    nome: "Barbearia do Zé",
    status: "novo",
    enriquecido: false,
    criadoEm: "2026-01-01T00:00:00.000Z",
    atualizadoEm: "2026-01-01T00:00:00.000Z",
  });
  await saveDemo(db, "A", { ...CONFIG, dados: {} }, MANHA, "u1");
});

afterEach(() => {
  expect(fetchMock).not.toHaveBeenCalled();
  vi.useRealTimers();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const json = (metodo: string, corpo: unknown, headers: Record<string, string> = {}) =>
  new Request("http://localhost/api/x", { method: metodo, body: JSON.stringify(corpo), headers });

interface Aberta {
  segredoCliente: string;
  segredoPainel: string;
  reaberta: boolean;
  mudou: boolean;
}

async function abrir(extra: Record<string, unknown> = {}): Promise<Aberta> {
  const res = await ABRIR(
    json("POST", { demoId: "A", avulsa: false, utcOffsetMinutes: -180, ...extra }, { cookie }),
  );
  expect(res.status).toBe(200);
  return res.json();
}

const consultar = (segredo: string, visto = -1, outro = 0) =>
  GET(
    new Request(`http://localhost/api/demo-apresentacao?visto=${visto}&outro=${outro}`, {
      headers: { "x-apresentacao": segredo },
    }),
  );

const mandar = (segredo: string, tipo: string, dados: unknown, id = novoIdEvento()) =>
  POST(json("POST", { segredo, evento: { id, modulo: "agendamento", tipo, dados } }));

const docA = () =>
  db.getDoc(`apresentacoes/${idDaApresentacao("A", false)}`) as unknown as Apresentacao;

/** Um horário livre de verdade na sessão aberta. */
function livre(n = 0): number {
  const { config, modulos } = docA().estado;
  const agora = Date.now();
  const dia = diasAbertos(config.agendamento!, agora)[1];
  return horariosLivres(config.agendamento!, modulos.agendamento!.lista, dia, agora)[n];
}

describe("abrir", () => {
  it("exige login", async () => {
    const corpo = { demoId: "A", avulsa: false, utcOffsetMinutes: -180 };
    expect((await ABRIR(json("POST", corpo))).status).toBe(401);
    expect((await ENCERRAR(json("DELETE", corpo))).status).toBe(401);
  });

  it("dois segredos diferentes, de 128 bits cada, com a agenda já povoada de exemplos", async () => {
    const { segredoCliente, segredoPainel } = await abrir();
    expect(segredoCliente).toMatch(/^[0-9a-f]{56}$/);
    expect(segredoPainel).toMatch(/^[0-9a-f]{56}$/);
    expect(segredoCliente.slice(24)).not.toBe(segredoPainel.slice(24));

    const { estado, criadoPor } = docA();
    expect(criadoPor).toBe("u1");
    expect(estado.modulos.agendamento!.lista.length).toBeGreaterThan(0);
    expect(estado.modulos.agendamento!.lista.every((a) => a.exemplo)).toBe(true);
    expect(estado.expiraEm - MANHA.getTime()).toBe(12 * 60 * 60_000);
  });

  it("reabrir a tela devolve a MESMA; `nova` encerra a anterior", async () => {
    const primeira = await abrir();
    const mesma = await abrir();
    expect(mesma).toMatchObject({ segredoPainel: primeira.segredoPainel, reaberta: true, mudou: false });

    const outra = await abrir({ nova: true });
    expect(outra.reaberta).toBe(false);
    expect((await consultar(primeira.segredoCliente)).status).toBe(404);
    expect((await consultar(primeira.segredoPainel)).status).toBe(404);
    expect((await consultar(outra.segredoPainel)).status).toBe(200);
  });

  it("editada no meio, a aberta avisa que a demo mudou; recomeçar traz a versão nova", async () => {
    const primeira = await abrir();
    await saveDemo(db, "A", { ...CONFIG, dados: {}, simulacao: { profissionais: ["Ana"] } }, MANHA, "u1");
    expect(await abrir()).toMatchObject({
      segredoPainel: primeira.segredoPainel,
      reaberta: true,
      mudou: true,
    });
    expect(await abrir({ nova: true })).toMatchObject({ reaberta: false, mudou: false });
    expect(await abrir()).toMatchObject({ reaberta: true, mudou: false });
  });

  it("demo avulsa também, com o fuso do aparelho", async () => {
    const avulsa = await criarDemoAvulsa(db, { nome: "Studio X" }, CONFIG, MANHA, "u1");
    await abrir({ demoId: avulsa.id, avulsa: true, utcOffsetMinutes: 60 });
    const doc = db.getDoc(`apresentacoes/${idDaApresentacao(avulsa.id, true)}`) as unknown as Apresentacao;
    expect(doc.estado.config.agendamento!.offsetMin).toBe(60);
  });

  it("usa o funcionamento e o fuso reais do lead", async () => {
    db.seed("leads/A", {
      ...db.getDoc("leads/A")!,
      horarios: {
        obtidoEm: "2026-01-01T00:00:00.000Z",
        utcOffsetMinutes: -240,
        faixas: [{ diaAbre: 3, horaAbre: 14, minAbre: 0, diaFecha: 3, horaFecha: 17, minFecha: 0 }],
      },
    });
    await abrir({ nova: true });
    expect(docA().estado.config.agendamento).toMatchObject({
      offsetMin: -240,
      faixas: [{ de: 3 * 1_440 + 840, ate: 3 * 1_440 + 1_020 }],
    });
  });

  it("lead sem demo, demo inexistente e corpo torto", async () => {
    db.seed("leads/B", { placeId: "B", nome: "Sem demo", status: "novo" });
    const tentar = (corpo: unknown) => ABRIR(json("POST", corpo, { cookie }));
    expect((await tentar({ demoId: "B", avulsa: false, utcOffsetMinutes: 0 })).status).toBe(404);
    expect((await tentar({ demoId: "Z", avulsa: true, utcOffsetMinutes: 0 })).status).toBe(404);
    expect((await tentar({ demoId: "A", avulsa: false })).status).toBe(400);
    expect((await tentar({ demoId: "a/b", avulsa: false, utcOffsetMinutes: 0 })).status).toBe(400);
  });
});

describe("usar", () => {
  it("agendar num celular aparece no outro; a confirmação volta", async () => {
    const { segredoCliente, segredoPainel } = await abrir();
    const id = novoIdEvento();
    const res = await mandar(segredoCliente, "agendar", { item: 1, inicio: livre() }, id);
    expect(res.status).toBe(200);
    expect((await res.json()).visao.seq).toBe(1);

    const noPainel = await (await consultar(segredoPainel, 0)).json();
    expect(noPainel.modulos.agendamento.lista.at(-1)).toMatchObject({ id, status: "aguardando" });

    expect((await mandar(segredoPainel, "confirmar", { id })).status).toBe(200);
    const noCliente = await (await consultar(segredoCliente, 1)).json();
    expect(noCliente.modulos.agendamento.lista.at(-1)).toMatchObject({ id, status: "confirmado" });
  });

  it("sem novidade, resposta vazia; a consulta nunca leva segredo nem config", async () => {
    const { segredoCliente, segredoPainel } = await abrir();
    const cheia = await consultar(segredoCliente);
    const texto = await cheia.text();
    expect(cheia.headers.get("cache-control")).toBe("no-store");
    for (const proibido of [segredoCliente, segredoPainel, "config", "vistos", "criadoPor"]) {
      expect(texto).not.toContain(proibido);
    }
    const vazia = await consultar(segredoCliente, 0, 0);
    expect(vazia.status).toBe(204);
    expect(await vazia.text()).toBe("");
  });

  it("uma leitura por consulta, e presença gravada no máximo a cada 10 s", async () => {
    const { segredoCliente, segredoPainel } = await abrir();
    const caminho = `apresentacoes/${idDaApresentacao("A", false)}`;
    let leituras = 0;
    const original = db.notificarLeitura.bind(db);
    vi.spyOn(db, "notificarLeitura").mockImplementation(async (path) => {
      leituras += 1;
      return original(path);
    });
    const antes = db.versao(caminho);
    for (let i = 0; i < 5; i += 1) await consultar(segredoCliente, 0, 0);
    expect(leituras).toBe(5);
    expect(db.versao(caminho)).toBe(antes + 1);

    // O painel vê o cliente conectado, e deixa de ver 25 s depois do sumiço.
    expect(await (await consultar(segredoPainel)).json()).toMatchObject({ outro: true });
    vi.setSystemTime(MANHA.getTime() + 26_000);
    expect(await (await consultar(segredoPainel)).json()).toMatchObject({ outro: false });
  });

  it("os dois no mesmo horário ao mesmo tempo: entra um, o outro recebe 409 com o estado novo", async () => {
    const { segredoCliente } = await abrir();
    const inicio = livre();
    const caminho = `apresentacoes/${idDaApresentacao("A", false)}`;
    // O segundo grava ENTRE a leitura e a gravação do primeiro.
    let segundo: Response | undefined;
    db.aoLer(caminho, async () => {
      segundo = await mandar(segredoCliente, "agendar", { item: 0, inicio });
    });
    const primeiro = await mandar(segredoCliente, "agendar", { item: 1, inicio });

    expect(segundo!.status).toBe(200);
    expect(primeiro.status).toBe(409);
    const corpo = await primeiro.json();
    expect(corpo).toMatchObject({ ok: false, motivo: "ocupado" });
    expect(corpo.visao.modulos.agendamento.lista.at(-1).inicio).toBe(inicio);
    expect(docA().estado.seq).toBe(1);
  });

  it("o mesmo evento reenviado (sinal ruim) conta uma vez, e a resposta é sucesso", async () => {
    const { segredoCliente } = await abrir();
    const id = novoIdEvento();
    const dados = { item: 0, inicio: livre() };
    expect((await mandar(segredoCliente, "agendar", dados, id)).status).toBe(200);
    expect((await mandar(segredoCliente, "agendar", dados, id)).status).toBe(200);
    expect(docA().estado.seq).toBe(1);
    expect(docA().estado.modulos.agendamento!.lista.filter((a) => a.id === id)).toHaveLength(1);
  });
});

describe("segredos", () => {
  it("o do cliente não age como painel, e nenhum campo do corpo muda isso", async () => {
    const { segredoCliente, segredoPainel } = await abrir();
    const id = novoIdEvento();
    await mandar(segredoCliente, "agendar", { item: 0, inicio: livre() }, id);

    const res = await mandar(segredoCliente, "confirmar", { id });
    expect(res.status).toBe(409);
    expect(await res.json()).toMatchObject({ motivo: "proibido" });
    const forjado = await POST(
      json("POST", {
        segredo: segredoCliente,
        evento: { id: novoIdEvento(), modulo: "agendamento", tipo: "confirmar", dados: { id }, autor: "painel" },
      }),
    );
    expect(forjado.status).toBe(400);
    expect(docA().estado.modulos.agendamento!.lista.at(-1)!.status).toBe("aguardando");

    // E o painel não agenda no lugar do cliente.
    expect((await mandar(segredoPainel, "agendar", { item: 0, inicio: livre() })).status).toBe(409);
  });

  it("errado, torto e inexistente respondem exatamente igual", async () => {
    const { segredoCliente } = await abrir();
    const errado = segredoCliente.slice(0, 24) + "0".repeat(32);
    const inexistente = "f".repeat(56);
    const respostas = await Promise.all(
      [errado, inexistente, "", "nada", segredoCliente.slice(0, 24)].flatMap((s) => [
        consultar(s),
        mandar(s, "agendar", { item: 0, inicio: 1 }),
      ]),
    );
    const corpos = await Promise.all(respostas.map((r) => r.text()));
    expect(new Set(respostas.map((r) => r.status))).toEqual(new Set([404]));
    expect(new Set(corpos).size).toBe(1);
  });
});

describe("limites", () => {
  it("corpo acima de 4 KB: 413, com ou sem content-length", async () => {
    const { segredoCliente } = await abrir();
    const res = await mandar(segredoCliente, "agendar", { item: 0, enchimento: "x".repeat(5_000) });
    expect(res.status).toBe(413);
  });

  it("corpo que não é evento: 400", async () => {
    const { segredoCliente: segredo } = await abrir();
    for (const corpo of ["nada", [], { segredo }, { segredo, evento: {}, extra: 1 }]) {
      expect((await POST(json("POST", corpo))).status).toBe(400);
    }
    expect((await POST(new Request("http://localhost/x", { method: "POST", body: "{" }))).status).toBe(400);
  });
});

describe("fim", () => {
  it("encerrar: os dois celulares recebem 410, e nada mais entra", async () => {
    const { segredoCliente, segredoPainel } = await abrir();
    const inicio = livre();
    const res = await ENCERRAR(json("DELETE", { demoId: "A", avulsa: false }, { cookie }));
    expect(res.status).toBe(200);
    expect((await consultar(segredoPainel)).status).toBe(410);
    expect((await mandar(segredoCliente, "agendar", { item: 0, inicio })).status).toBe(410);
    // Abrir de novo cria outra, não ressuscita a encerrada.
    expect((await abrir()).reaberta).toBe(false);
  });

  it("vence em 12 horas, e o cron apaga a vencida e só ela", async () => {
    const { segredoCliente } = await abrir();
    const avulsa = await criarDemoAvulsa(db, { nome: "Studio X" }, CONFIG, MANHA, "u1");
    vi.setSystemTime(MANHA.getTime() + 11 * 60 * 60_000);
    await abrir({ demoId: avulsa.id, avulsa: true });
    // Resto de uma gravação de presença, sem estado: também é lixo.
    db.seed("apresentacoes/resto", { vistoCliente: 1 });

    vi.setSystemTime(MANHA.getTime() + 12 * 60 * 60_000);
    expect((await consultar(segredoCliente)).status).toBe(410);

    const res = await CRON(
      new Request("http://localhost/api/cron", { headers: { authorization: "Bearer segredo-cron" } }),
    );
    expect(await res.json()).toMatchObject({ apresentacoesApagadas: 2 });
    expect(docA()).toBeUndefined();
    expect(db.getDoc("apresentacoes/resto")).toBeUndefined();
    expect(db.getDoc(`apresentacoes/${idDaApresentacao(avulsa.id, true)}`)).toBeDefined();
  });

  it("falha na faxina não derruba o cron", async () => {
    const colecao = db.collection.bind(db);
    vi.spyOn(db, "collection").mockImplementation((nome) => {
      if (nome === "apresentacoes") throw new Error("fora do ar");
      return colecao(nome);
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await CRON(
      new Request("http://localhost/api/cron", { headers: { authorization: "Bearer segredo-cron" } }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ apresentacoesApagadas: 0, execucao: { totalNovos: 0 } });
  });
});

describe("fora do funil", () => {
  it("uma apresentação inteira não toca lead, demo, uso nem métrica", async () => {
    const metricas = async () =>
      (await METRICAS(new Request("http://localhost/api/metrics", { headers: { cookie } }))).json();
    const fotografia = async () => ({ lead: db.getDoc("leads/A"), metricas: await metricas() });
    const gravados: string[] = [];
    const antes = await fotografia();
    const escrever = db.applyWrite.bind(db);
    vi.spyOn(db, "applyWrite").mockImplementation((path, ...resto) => {
      gravados.push(path.split("/")[0]);
      escrever(path, ...resto);
    });

    const { segredoCliente, segredoPainel } = await abrir();
    const id = novoIdEvento();
    await mandar(segredoCliente, "agendar", { item: 0, inicio: livre() }, id);
    await consultar(segredoPainel);
    await mandar(segredoPainel, "remarcar", { id, inicio: livre(3) });
    await ENCERRAR(json("DELETE", { demoId: "A", avulsa: false }, { cookie }));

    // O histórico é coleção própria: a ficha o lê, o lead não o carrega.
    expect(new Set(gravados)).toEqual(new Set(["apresentacoes", "apresentacoesHistorico"]));
    expect(await fotografia()).toEqual(antes);
  });
});
