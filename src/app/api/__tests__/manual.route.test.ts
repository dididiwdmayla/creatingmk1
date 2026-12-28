import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { COMBINADOS_MAX, lerCombinados } from "@/lib/manual/combinados";
import { MUDANCAS } from "@/lib/manual/textos/mudancas";
import { FakeFirestore } from "@/lib/testing/fake-firestore";
import { cookieDeSessao } from "@/lib/testing/sessao";
import { getUsuario } from "@/lib/usuarios";

import { PUT } from "../manual/combinados/route";
import { POST } from "../manual/visita/route";

let db: FakeFirestore;
let admin: string;
let ana: string;

vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));

beforeEach(async () => {
  db = new FakeFirestore();
  vi.stubEnv("APP_PASSWORD", "segredo123");
  admin = await cookieDeSessao(db, { id: "admin", nome: "Admin", papel: "admin" });
  ana = await cookieDeSessao(db, { id: "ana", nome: "Ana" });
  await cookieDeSessao(db, { id: "beto", nome: "Beto" });
});
afterEach(() => vi.unstubAllEnvs());

const gravar = (cookie: string | undefined, corpo: unknown) =>
  PUT(
    new Request("http://localhost/api/manual/combinados", {
      method: "PUT",
      headers: cookie ? { cookie } : undefined,
      body: JSON.stringify(corpo),
    }),
  );
const visitar = (cookie?: string) =>
  POST(
    new Request("http://localhost/api/manual/visita", {
      method: "POST",
      headers: cookie ? { cookie } : undefined,
    }),
  );

describe("combinados da equipe", () => {
  it("o admin grava, e vazio apaga", async () => {
    expect((await gravar(admin, { texto: "  Avise no Chat.\n" })).status).toBe(200);
    expect(await lerCombinados(db)).toBe("Avise no Chat.");
    expect((await gravar(admin, { texto: " " })).status).toBe(200);
    expect(await lerCombinados(db)).toBe("");
  });

  it("membro e quem não entrou não gravam", async () => {
    await gravar(admin, { texto: "fica" });
    expect((await gravar(ana, { texto: "x" })).status).toBe(403);
    expect((await gravar(undefined, { texto: "x" })).status).toBe(401);
    expect(await lerCombinados(db)).toBe("fica");
  });

  it("recusa corpo errado e texto longo demais", async () => {
    expect((await gravar(admin, { texto: 1 })).status).toBe(400);
    expect((await gravar(admin, { texto: "x", outro: 1 })).status).toBe(400);
    expect((await gravar(admin, { texto: "x".repeat(COMBINADOS_MAX + 1) })).status).toBe(400);
  });
});

describe("visita ao manual", () => {
  it("carimba só quem abriu, e não mexe na sessão", async () => {
    const antes = await getUsuario(db, "ana");
    expect((await visitar(ana)).status).toBe(200);
    expect(await getUsuario(db, "ana")).toEqual({ ...antes, manualVistoAte: MUDANCAS[0].id });
    expect((await getUsuario(db, "beto"))?.manualVistoAte).toBeUndefined();
  });

  it("sem sessão, 401", async () => {
    expect((await visitar()).status).toBe(401);
  });
});
