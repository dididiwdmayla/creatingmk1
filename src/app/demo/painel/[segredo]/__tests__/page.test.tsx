import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { criarDemoAvulsa } from "@/lib/demos/avulsas/repo";
import { SKINS } from "@/lib/demos/registry";
import { deleteDemo, saveDemo } from "@/lib/leads/repo";
import { abrirApresentacao, encerrarApresentacao, type Apresentacao } from "@/lib/simulacao/servidor/repo";
import { configDaDemo } from "@/lib/simulacao/servidor/sessao";
import { FakeFirestore } from "@/lib/testing/fake-firestore";

let db: FakeFirestore;
vi.mock("@/lib/firebase/admin", () => ({ getDb: () => db }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Headers(),
}));
vi.mock("next/font/local", () => ({ default: () => ({ variable: "local-stub" }) }));
vi.mock("../../../fonts", () => ({
  demoCoreFontsClassName: "fonts-stub",
  resolveExtraFontClassNames: async () => "",
}));

const { default: PainelPage, generateMetadata, generateViewport } = await import("../page");

const barbearia = SKINS.find((s) => s.nicho === "barbearia")!;
const CONFIG = { skinId: barbearia.id, themeId: barbearia.themeDefault.id };

beforeEach(async () => {
  db = new FakeFirestore();
  db.seed("leads/A", { placeId: "A", nome: "Barbearia do Zé", status: "novo" });
  await saveDemo(db, "A", { ...CONFIG, dados: {} });
});

async function abrir(demoId = "A", avulsa = false): Promise<Apresentacao> {
  const config = await configDaDemo(db, { demoId, avulsa, offsetAparelho: -180 });
  return (await abrirApresentacao(db, { demoId, avulsa, config, nova: true })).apresentacao;
}

const props = (segredo: string) => ({ params: Promise.resolve({ segredo }) });
const html = async (segredo: string) => renderToStaticMarkup(await PainelPage(props(segredo)));

describe("/demo/painel/[segredo]", () => {
  it("abre com o segredo do painel, com o nome do negócio, sem indexar nem vazar o endereço", async () => {
    const antes = structuredClone(db.getDoc("leads/A"));
    const ap = await abrir();
    const pagina = await html(ap.segredoPainel);
    expect(pagina).toContain('class="apx fonts-stub');
    // O segredo do cliente não aparece no painel, nem o contrário.
    expect(pagina).not.toContain(ap.segredoCliente);
    expect(await generateMetadata(props(ap.segredoPainel))).toEqual({
      title: "Barbearia do Zé",
      robots: { index: false, follow: false },
      referrer: "no-referrer",
    });
    expect(await generateViewport(props(ap.segredoPainel))).toEqual({
      themeColor: expect.stringMatching(/^#[0-9a-f]{6}$/),
    });
    expect(db.getDoc("leads/A")).toEqual(antes);
  });

  it("demo avulsa também", async () => {
    const { id } = await criarDemoAvulsa(db, { nome: "Studio X" }, CONFIG, new Date(), "u1");
    const ap = await abrir(id, true);
    expect(await generateMetadata(props(ap.segredoPainel))).toMatchObject({ title: "Studio X" });
  });

  it("segredo do cliente, errado, encerrado ou de demo apagada: a mesma página neutra", async () => {
    const neutra = await html("nada");
    expect(neutra).toContain('data-demo="indisponivel"');
    const primeira = await abrir();
    expect(await html(primeira.segredoCliente)).toBe(neutra);
    expect(await html(primeira.segredoPainel.slice(0, -1) + "x")).toBe(neutra);
    // Começar outra derruba a anterior.
    const segunda = await abrir();
    expect(await html(primeira.segredoPainel)).toBe(neutra);
    await encerrarApresentacao(db, "A", false);
    expect(await html(segunda.segredoPainel)).toBe(neutra);

    const terceira = await abrir();
    await deleteDemo(db, "A");
    expect(await html(terceira.segredoPainel)).toBe(neutra);
    expect(await generateMetadata(props("nada"))).toMatchObject({
      robots: { index: false },
      referrer: "no-referrer",
    });
  });
});
