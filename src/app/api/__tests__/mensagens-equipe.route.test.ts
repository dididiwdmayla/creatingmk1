import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";
import { GET, PATCH, POST } from "../mensagens/equipe/route";
import { GET as getNaoLidas } from "../mensagens/nao-lidas/route";
import { GET as getResumo, POST as postPrivada } from "../mensagens/route";

let db: FakeFirestore;
let admin: string;
let ana: string;
let beto: string;

vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-28T12:00:00Z"));
  db = new FakeFirestore();
  vi.stubEnv("APP_PASSWORD", "segredo123");
  admin = await cookieDeSessao(db, { id: "admin", nome: "Renato", papel: "admin" });
  ana = await cookieDeSessao(db, { id: "ana", nome: "Ana" });
  beto = await cookieDeSessao(db, { id: "beto", nome: "Beto" });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const URL_EQUIPE = "http://localhost/api/mensagens/equipe";
const pedir = (cookie?: string, body?: unknown, method = "POST"): RequestInit => ({
  ...(cookie && { headers: { cookie } }),
  ...(body !== undefined && { method, body: JSON.stringify(body) }),
});

async function abrir(cookie: string, desde?: string) {
  const res = await GET(new Request(`${URL_EQUIPE}${desde ? `?desde=${desde}` : ""}`, pedir(cookie)));
  return { status: res.status, ...(await res.json()) };
}
async function enviar(cookie: string | undefined, texto: unknown, extra = {}) {
  vi.advanceTimersByTime(1000);
  const res = await POST(new Request(URL_EQUIPE, pedir(cookie, { texto, ...extra })));
  return { status: res.status, ...(await res.json()) };
}
async function participar(cookie: string, userId: string, participa: boolean) {
  const res = await PATCH(new Request(URL_EQUIPE, pedir(cookie, { userId, participa }, "PATCH")));
  return { status: res.status, ...(await res.json()) };
}
async function resumo(cookie: string) {
  return (await getResumo(new Request("http://localhost/api/mensagens", pedir(cookie)))).json();
}
async function noMenu(cookie: string): Promise<number> {
  const res = await getNaoLidas(new Request("http://localhost/api/mensagens/nao-lidas", pedir(cookie)));
  return (await res.json()).total;
}

describe("conversa da equipe", () => {
  it("todo usuário ativo participa sem ninguém configurar", async () => {
    await cookieDeSessao(db, { id: "velho", nome: "Velho", ativo: false });
    const { participantes, mensagens } = await abrir(ana);
    expect(participantes.map((p: { nome: string }) => p.nome).sort()).toEqual(["Ana", "Beto", "Renato"]);
    expect(mensagens).toEqual([]);
  });

  it("cada mensagem traz quem escreveu e a hora", async () => {
    await enviar(ana, "  Oi, time  ");
    const { mensagens, nomes } = await abrir(beto);
    expect(mensagens).toMatchObject([
      { deUserId: "ana", texto: "Oi, time", criadaEm: "2026-12-28T12:00:01.000Z" },
    ]);
    expect(nomes.ana).toBe("Ana");
  });

  it("não lidas são por pessoa e somam no número do menu com as de dois", async () => {
    await enviar(ana, "um");
    await enviar(ana, "dois");
    await postPrivada(
      new Request("http://localhost/api/mensagens", pedir(ana, { paraUserId: "beto", texto: "só nós" })),
    );
    expect([await noMenu(ana), await noMenu(beto), await noMenu(admin)]).toEqual([0, 3, 2]);
    expect((await resumo(beto)).totalNaoLidas).toBe(3);
    expect((await resumo(beto)).equipe).toMatchObject({
      participa: true,
      naoLidas: 2,
      ultimaMensagem: { texto: "dois" },
    });

    await abrir(beto);
    expect([await noMenu(beto), await noMenu(admin)]).toEqual([1, 2]);
  });

  it("consulta sem novidade não relê a conversa", async () => {
    const { mensagem } = await enviar(ana, "um");
    await abrir(beto);
    expect((await abrir(beto, mensagem.id)).mensagens).toBeNull();
    await enviar(ana, "dois");
    expect((await abrir(beto, mensagem.id)).mensagens).toHaveLength(2);
  });

  it("mensagem que chega durante a leitura continua não lida", async () => {
    await enviar(ana, "um");
    // Entre ler a conversa e zerar as não lidas, a Ana escreve de novo.
    const collection = db.collection.bind(db);
    let chegou = false;
    db.collection = (nome: string) => {
      const ref = collection(nome);
      if (nome !== "mensagensEquipe" || chegou) return ref;
      const get = ref.get.bind(ref);
      ref.get = async () => {
        const lido = await get();
        chegou = true;
        await enviar(ana, "dois");
        return lido;
      };
      return ref;
    };
    expect((await abrir(beto)).mensagens).toHaveLength(1);
    expect(await noMenu(beto)).toBe(2);
    expect((await abrir(beto)).mensagens).toHaveLength(2);
    expect(await noMenu(beto)).toBe(0);
  });

  it("o admin tira e põe participante; quem está fora não lê, não escreve e não conta", async () => {
    await enviar(ana, "antes");
    expect((await participar(admin, "beto", false)).status).toBe(200);
    expect((await abrir(beto)).status).toBe(403);
    expect((await enviar(beto, "oi")).status).toBe(403);
    await enviar(ana, "sem o Beto");
    expect(await noMenu(beto)).toBe(0);
    expect(JSON.stringify(await resumo(beto))).not.toContain("sem o Beto");

    await participar(admin, "beto", true);
    expect((await abrir(beto)).mensagens).toHaveLength(2);
  });

  it("só o admin mexe em participante, e não tira a si mesmo", async () => {
    expect((await participar(ana, "beto", false)).status).toBe(403);
    expect((await participar(admin, "admin", false)).status).toBe(403);
    expect((await participar(admin, "ninguem", false)).status).toBe(404);
  });

  it("recusa sem sessão, texto vazio, longo demais e chave desconhecida", async () => {
    expect((await enviar(undefined, "oi")).status).toBe(401);
    expect((await enviar(ana, "   ")).status).toBe(400);
    expect((await enviar(ana, "x".repeat(2001))).status).toBe(400);
    expect((await enviar(ana, "oi", { deUserId: "beto" })).status).toBe(400);
  });

  it("a conversa de dois continua dos dois: o admin não a vê em lugar nenhum", async () => {
    await postPrivada(
      new Request("http://localhost/api/mensagens", pedir(ana, { paraUserId: "beto", texto: "segredo nosso" })),
    );
    const doAdmin = JSON.stringify([
      await resumo(admin),
      await abrir(admin),
      await (
        await getResumo(new Request("http://localhost/api/mensagens?com=ana", pedir(admin)))
      ).json(),
    ]);
    expect(doAdmin).not.toContain("segredo nosso");
  });
});
