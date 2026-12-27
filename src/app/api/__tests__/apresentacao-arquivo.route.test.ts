import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { sessaoCompleta } from "@/lib/simulacao/__tests__/apoio";
import { MAX_ARQUIVO_BYTES, MAX_ARQUIVOS_SESSAO, MAX_FOTOS_SITE } from "@/lib/simulacao/arquivos";
import { novoIdEvento } from "@/lib/simulacao/nucleo";
import { abrirApresentacao, encerrarApresentacao, limparApresentacoes, type Apresentacao } from "@/lib/simulacao/servidor/repo";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { GET, POST } from "../demo-apresentacao/arquivo/route";
import { GET as CONSULTAR, POST as EVENTO } from "../demo-apresentacao/route";

/** Áudio, foto e recibos da conversa, pelas rotas, sobre o banco falso. */

let db: FakeFirestore;
let ap: Apresentacao;
vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

const pedido = { demoId: "A", avulsa: false, config: sessaoCompleta().config };

beforeEach(async () => {
  vi.useFakeTimers({ now: Date.UTC(2026, 0, 6, 13, 0), toFake: ["Date"] });
  db = new FakeFirestore();
  ({ apresentacao: ap } = await abrirApresentacao(db, pedido));
});
afterEach(() => void vi.useRealTimers());

const JPEG = (tamanho = 64) => Uint8Array.from({ length: tamanho }, (_, i) => [0xff, 0xd8, 0xff][i] ?? 7);
const WEBM = Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3, 1, 2, 3, 4, 5, 6, 7, 8, 9]);

const subir = (segredo: string, conteudo: Uint8Array, id = novoIdEvento(), tipo = "image/jpeg") =>
  POST(
    new Request(`http://localhost/api/demo-apresentacao/arquivo?id=${id}`, {
      method: "POST",
      headers: { "x-apresentacao": segredo, "Content-Type": tipo },
      body: conteudo as BodyInit,
    }),
  );
const baixar = (segredo: string, id: string) =>
  GET(new Request(`http://localhost/x?id=${id}`, { headers: { "x-apresentacao": segredo } }));
const mandar = (segredo: string, tipo: string, dados: Record<string, unknown>) =>
  EVENTO(
    new Request("http://localhost/x", {
      method: "POST",
      body: JSON.stringify({ segredo, evento: { id: novoIdEvento(), modulo: "conversa", tipo, dados } }),
    }),
  );
const guardados = async () => (await db.collection("apresentacoesArquivos").get()).docs.length;

describe("áudio e foto", () => {
  it("sobe num celular e abre no outro, com o tipo que o conteúdo diz", async () => {
    const id = novoIdEvento();
    expect((await subir(ap.segredoCliente, WEBM, id, "text/html")).status).toBe(200);
    const res = await baixar(ap.segredoPainel, id);
    expect(res.headers.get("content-type")).toBe("audio/webm");
    expect(res.headers.get("x-content-type-options")).toBe("nosniff");
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(WEBM);

    const dados = { tipo: "audio", arquivo: id, segundos: 3 };
    // Quem não subiu não manda como seu, e o tipo tem de ser o do arquivo.
    expect(await (await mandar(ap.segredoPainel, "anexo", dados)).json()).toMatchObject({ motivo: "arquivo" });
    expect(await (await mandar(ap.segredoCliente, "anexo", { tipo: "foto", arquivo: id })).json()).toMatchObject({ motivo: "arquivo" });
    expect((await mandar(ap.segredoCliente, "anexo", dados)).status).toBe(200);
    // O conteúdo nunca encosta no documento da sessão.
    expect(JSON.stringify(db.getDoc(`apresentacoes/${ap.id}`))).not.toContain(Buffer.from(WEBM).toString("base64"));
  });

  it("acima de 200 KB, 413; exatamente 200 KB entra", async () => {
    expect((await subir(ap.segredoCliente, JPEG(MAX_ARQUIVO_BYTES + 1))).status).toBe(413);
    expect((await subir(ap.segredoCliente, JPEG(MAX_ARQUIVO_BYTES))).status).toBe(200);
    expect(await guardados()).toBe(1);
  });

  it.each([
    ["página", "<!doctype html><script>1</script>"],
    ["SVG", '<svg xmlns="http://www.w3.org/2000/svg"/>'],
    ["PDF", "%PDF-1.7 ........"],
    ["GIF", "GIF89a.........."],
    ["vídeo do iPhone", "\0\0\0\x14ftypqt  ....."],
    ["vazio", ""],
  ])("outro formato é recusado mesmo dizendo ser foto: %s", async (_, conteudo) => {
    expect((await subir(ap.segredoCliente, new TextEncoder().encode(conteudo))).status).toBe(415);
    expect(await guardados()).toBe(0);
  });

  it("no máximo 20 por sessão; reenviar o mesmo não conta duas vezes", async () => {
    const id = novoIdEvento();
    await subir(ap.segredoCliente, JPEG(), id);
    expect((await subir(ap.segredoCliente, JPEG(), id)).status).toBe(200);
    for (let i = 1; i < MAX_ARQUIVOS_SESSAO; i += 1) {
      expect((await subir(ap.segredoPainel, JPEG())).status).toBe(200);
    }
    expect((await subir(ap.segredoCliente, JPEG())).status).toBe(429);
    expect(await guardados()).toBe(MAX_ARQUIVOS_SESSAO);
  });

  it("somem com a sessão: ao encerrar, ao recomeçar e no cron", async () => {
    const id = novoIdEvento();
    await subir(ap.segredoCliente, JPEG(), id);
    await encerrarApresentacao(db, "A", false);
    expect(await guardados()).toBe(0);
    expect((await baixar(ap.segredoCliente, id)).status).toBe(404);
    expect((await subir(ap.segredoCliente, JPEG())).status).toBe(410);

    const segunda = (await abrirApresentacao(db, pedido)).apresentacao;
    await subir(segunda.segredoCliente, JPEG());
    const terceira = (await abrirApresentacao(db, { ...pedido, nova: true })).apresentacao;
    expect(await guardados()).toBe(0);

    await subir(terceira.segredoCliente, JPEG());
    await limparApresentacoes(db);
    expect(await guardados()).toBe(1);
    await limparApresentacoes(db, Date.now() + 13 * 60 * 60_000);
    expect(await guardados()).toBe(0);
  });

  it("sem o segredo da sessão, não entra e não sai", async () => {
    const id = novoIdEvento();
    await subir(ap.segredoCliente, JPEG(), id);
    const outra = (await abrirApresentacao(db, { ...pedido, demoId: "B" })).apresentacao;
    for (const segredo of ["", "0".repeat(56), outra.segredoCliente]) {
      expect((await baixar(segredo, id)).status).toBe(404);
    }
    expect((await subir("0".repeat(56), JPEG())).status).toBe(404);
  });
});

describe("recibos", () => {
  const consultar = async (segredo: string, params: Record<string, string>) => {
    const res = await CONSULTAR(
      new Request(`http://localhost/x?${new URLSearchParams(params)}`, { headers: { "x-apresentacao": segredo } }),
    );
    return res.status === 204 ? undefined : res.json();
  };
  const oQueOClienteVe = async () => (await consultar(ap.segredoCliente, { visto: "-1" })).sinais;

  it("entregue só quando o outro buscou; lido só quando abriu a conversa", async () => {
    await mandar(ap.segredoCliente, "texto", { texto: "oi" });
    expect(await oQueOClienteVe()).toMatchObject({ recebido: 0, lido: 0 });
    // A primeira consulta LEVA a mensagem; quem confirma é a seguinte.
    await consultar(ap.segredoPainel, { visto: "0" });
    expect(await oQueOClienteVe()).toMatchObject({ recebido: 0, lido: 0 });
    await consultar(ap.segredoPainel, { visto: "1" });
    expect(await oQueOClienteVe()).toMatchObject({ recebido: 1, lido: 0 });
    await consultar(ap.segredoPainel, { visto: "1", lido: "1" });
    expect(await oQueOClienteVe()).toMatchObject({ recebido: 1, lido: 1 });
  });

  it("ninguém recebe o que ainda não existe, e recibo não volta atrás", async () => {
    await mandar(ap.segredoCliente, "texto", { texto: "oi" });
    await consultar(ap.segredoPainel, { visto: "999", lido: "999" });
    expect(await oQueOClienteVe()).toMatchObject({ recebido: 1, lido: 1 });
    for (const torto of ["-5", "0", "abc", "1.5"]) {
      await consultar(ap.segredoPainel, { visto: torto, lido: torto });
      expect(await oQueOClienteVe()).toMatchObject({ recebido: 1, lido: 1 });
    }
  });

  it("digitando aparece enquanto se digita, e vence sozinho se o celular sumir", async () => {
    await consultar(ap.segredoPainel, { visto: "0", fazendo: "digitando" });
    expect(await oQueOClienteVe()).toMatchObject({ fazendo: "digitando" });
    vi.setSystemTime(Date.now() + 6_100);
    expect(await oQueOClienteVe()).not.toHaveProperty("fazendo");
    await consultar(ap.segredoPainel, { visto: "0", fazendo: "dormindo" });
    expect(await oQueOClienteVe()).not.toHaveProperty("fazendo");
  });
});

describe("orçamento com foto", () => {
  const orcar = (segredo: string, foto: string) =>
    EVENTO(
      new Request("http://localhost/x", {
        method: "POST",
        body: JSON.stringify({
          segredo,
          evento: { id: novoIdEvento(), modulo: "orcamento", tipo: "pedir", dados: { servicos: [0], porte: 1, foto } },
        }),
      }),
    );

  beforeEach(async () => {
    const { config } = sessaoCompleta();
    const comOrcamento = {
      ...config,
      modulos: ["orcamento" as const, ...config.modulos],
      orcamento: { idioma: "pt-BR", moeda: "BRL", medida: "carro" as const },
    };
    ({ apresentacao: ap } = await abrirApresentacao(db, { ...pedido, demoId: "O", config: comOrcamento }));
  });

  it("só cita foto que este celular subiu; áudio e id inventado não passam", async () => {
    const [foto, audio] = [novoIdEvento(), novoIdEvento()];
    await subir(ap.segredoCliente, JPEG(), foto);
    await subir(ap.segredoCliente, WEBM, audio);
    for (const id of [audio, novoIdEvento()]) {
      expect(await (await orcar(ap.segredoCliente, id)).json()).toMatchObject({ motivo: "arquivo" });
    }
    expect((await orcar(ap.segredoCliente, foto)).status).toBe(200);
    expect((await baixar(ap.segredoPainel, foto)).status).toBe(200);
  });

  it("a foto some com a sessão", async () => {
    const foto = novoIdEvento();
    await subir(ap.segredoCliente, JPEG(), foto);
    await orcar(ap.segredoCliente, foto);
    await encerrarApresentacao(db, "O", false);
    expect((await baixar(ap.segredoPainel, foto)).status).toBe(404);
    await limparApresentacoes(db);
    expect(await guardados()).toBe(0);
  });
});

describe("fotos do site", () => {
  const doSite = (segredo: string, id = novoIdEvento(), conteudo: Uint8Array = JPEG()) =>
    POST(
      new Request(`http://localhost/x?id=${id}&para=site`, {
        method: "POST",
        headers: { "x-apresentacao": segredo, "Content-Type": "image/jpeg" },
        body: conteudo as BodyInit,
      }),
    );
  const trocar = (segredo: string, slot: string, arquivo: string) =>
    EVENTO(
      new Request("http://localhost/x", {
        method: "POST",
        body: JSON.stringify({ segredo, evento: { id: novoIdEvento(), modulo: "site", tipo: "foto", dados: { slot, arquivo } } }),
      }),
    );
  const espacos = Array.from({ length: MAX_FOTOS_SITE }, (_, i) => `galeria-${i + 1}`);

  beforeEach(async () => {
    const { config } = sessaoCompleta();
    const comSite = {
      ...config,
      modulos: [...config.modulos.filter((m) => m !== "site"), "site" as const],
      site: { idioma: "pt-BR", moeda: "BRL", itens: [], fotos: espacos.map((slot) => ({ slot, url: "/x.jpg", razao: 1 })) },
    };
    ({ apresentacao: ap } = await abrirApresentacao(db, { ...pedido, demoId: "S", config: comSite }));
  });

  it("só o dono sobe, e só foto; o cliente lê com o segredo dele", async () => {
    const id = novoIdEvento();
    expect((await doSite(ap.segredoCliente, id)).status).toBe(415);
    expect((await doSite(ap.segredoPainel, id, WEBM)).status).toBe(415);
    expect((await doSite(ap.segredoPainel, id)).status).toBe(200);
    expect((await trocar(ap.segredoPainel, "galeria-1", id)).status).toBe(200);
    expect((await baixar(ap.segredoCliente, id)).status).toBe(200);
    expect((await baixar("0".repeat(56), id)).status).toBe(404);
  });

  it("foto da conversa e id inventado não entram no site", async () => {
    const id = novoIdEvento();
    await subir(ap.segredoPainel, JPEG(), id);
    for (const arquivo of [id, novoIdEvento()]) {
      expect(await (await trocar(ap.segredoPainel, "galeria-1", arquivo)).json()).toMatchObject({ motivo: "arquivo" });
    }
  });

  it("as contas são separadas: conversa cheia não trava o site, nem o contrário", async () => {
    for (let i = 0; i < MAX_ARQUIVOS_SESSAO; i += 1) await subir(ap.segredoCliente, JPEG());
    expect((await subir(ap.segredoCliente, JPEG())).status).toBe(429);
    for (const slot of espacos) {
      const id = novoIdEvento();
      expect((await doSite(ap.segredoPainel, id)).status).toBe(200);
      expect((await trocar(ap.segredoPainel, slot, id)).status).toBe(200);
    }
    // As doze estão no site: não há qual tirar.
    expect((await doSite(ap.segredoPainel)).status).toBe(429);
    expect(await guardados()).toBe(MAX_ARQUIVOS_SESSAO + MAX_FOTOS_SITE);
  });

  it("trocar a mesma foto trinta vezes não trava: sai a que o site já não mostra", async () => {
    let ultima = "";
    for (let i = 0; i < 30; i += 1) {
      ultima = novoIdEvento();
      expect((await doSite(ap.segredoPainel, ultima)).status).toBe(200);
      expect((await trocar(ap.segredoPainel, "galeria-1", ultima)).status).toBe(200);
    }
    expect(await guardados()).toBe(MAX_FOTOS_SITE);
    expect((await baixar(ap.segredoCliente, ultima)).status).toBe(200);
  });
});

it("o documento da sessão não passa de 200 KB no pior caso", async () => {
  for (let i = 0; i < MAX_ARQUIVOS_SESSAO; i += 1) await subir(ap.segredoCliente, JPEG());
  let recusado: unknown;
  // Mil caracteres de três bytes por mensagem: bem mais que os 400 eventos permitiriam guardar.
  for (let i = 0; i < 400 && !recusado; i += 1) {
    const corpo = await (await mandar(ap.segredoCliente, "texto", { texto: "€".repeat(1_000) })).json();
    recusado = corpo.motivo;
  }
  expect(recusado).toBe("limite");
  const tamanho = new TextEncoder().encode(JSON.stringify(db.getDoc(`apresentacoes/${ap.id}`))).length;
  expect(tamanho).toBeGreaterThan(150 * 1024);
  expect(tamanho).toBeLessThan(200 * 1024);
});
