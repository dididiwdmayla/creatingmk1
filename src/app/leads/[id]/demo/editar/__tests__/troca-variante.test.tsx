// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { SugestaoDemo } from "@/lib/ai/sugestao";
import { patchIdentidadeAvulsa } from "@/lib/demos/avulsas/identidade";
import type { DemoAvulsa } from "@/lib/demos/avulsas/types";
import { getSkin } from "@/lib/demos/registry";
import type { DemoDataPatch, LeadDemo } from "@/lib/demos/types";
import type { Lead } from "@/lib/leads/types";

import type { CorpoSalvar } from "../cliente";

/**
 * O editor de verdade, montado e clicado: o que importa aqui é o corpo do
 * PUT. A regra em si (o que é edição, o que é texto de template) está em
 * lib/demos/__tests__/trocaVariante.test.ts, em todos os pares.
 */
const api = vi.hoisted(() => ({
  getLead: vi.fn(),
  putLeadDemo: vi.fn(),
  getDemoAvulsa: vi.fn(),
  putDemoAvulsa: vi.fn(),
  iaStatus: vi.fn(),
  iaNivel: vi.fn(),
  salvarIaNivel: vi.fn(),
  gerarSugestaoDemo: vi.fn(),
  getUsage: vi.fn(),
  getConfig: vi.fn(),
  contextoComposicao: vi.fn(),
}));
vi.mock("@/lib/api-client", () => ({ api, ApiError: class ApiError extends Error {} }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const EM = "2026-09-10T12:00:00.000Z";
const skin = getSkin("tatuagem-editorial")!;
const nome = "Ateliê Corvo";
const nascida = patchIdentidadeAvulsa({ nome, cidade: "Londrina - PR" });
const DE = "vitral";
const PARA = "botica";
const variante = (id: string) => skin.variantes!.find((v) => v.id === id)!;

const demo = (themeId: string, dados: DemoDataPatch): LeadDemo => ({
  skinId: skin.id,
  themeId,
  dados,
  criadoEm: EM,
  atualizadoEm: EM,
});
const avulsa = (themeId: string, dados: DemoDataPatch) =>
  ({ id: "a1", demo: demo(themeId, dados), criadoEm: EM, atualizadoEm: EM }) as DemoAvulsa;
const lead = (d?: LeadDemo): Lead => ({
  placeId: "l1",
  nome,
  endereco: "Av. Brasil, 2785, Maringá, PR",
  telefone: "(44) 3222-1111",
  status: "novo",
  enriquecido: false,
  criadoEm: EM,
  atualizadoEm: EM,
  ...(d && { demo: d }),
});

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  for (const fn of Object.values(api)) fn.mockReset().mockResolvedValue({});
  api.iaStatus.mockResolvedValue({ disponivel: true });
  api.iaNivel.mockResolvedValue({ nivel: "completo" });
  api.contextoComposicao.mockResolvedValue({ ligada: true, direcao: "equilibrada", historico: [] });
  api.getUsage.mockRejectedValue(new Error("fora do teste"));
  api.getConfig.mockRejectedValue(new Error("fora do teste"));
  api.putDemoAvulsa.mockImplementation(async (_id: string, corpo: CorpoSalvar) => ({
    avulsa: avulsa(corpo.themeId, corpo.dados),
  }));
  api.putLeadDemo.mockImplementation(async (_id: string, corpo: CorpoSalvar) => ({
    lead: lead(demo(corpo.themeId, corpo.dados)),
  }));
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function abrir(tipo: "lead" | "avulsa") {
  const { DemoEditorClient } = await import("../EditorClient");
  root = createRoot(container);
  await act(async () => root.render(<DemoEditorClient id="x" tipo={tipo} />));
}
const botao = (texto: string) =>
  [...container.querySelectorAll("button")].find((b) => b.textContent?.trim().startsWith(texto));
async function tocar(texto: string) {
  const alvo = botao(texto);
  if (!alvo) throw new Error(`botão "${texto}" não está na tela`);
  await act(async () => alvo.click());
}
async function digitar(campo: string, valor: string) {
  const el = container.querySelector<HTMLInputElement | HTMLTextAreaElement>(
    `#${CSS.escape(`campo-${campo}`)}`,
  )!;
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement : HTMLInputElement;
  await act(async () => {
    Object.getOwnPropertyDescriptor(proto.prototype, "value")!.set!.call(el, valor);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
const salvo = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls.at(-1)![1] as CorpoSalvar;

/** Skin com foto declarada por variante (`SkinVariante.imagensPadrao`). */
describe("fotos por variante no editor", () => {
  const reflexo = getSkin("automotiva-reflexo")!;
  const de = (dados: DemoDataPatch) => lead({ ...demo("farol", dados), skinId: reflexo.id });
  const miniaturas = () =>
    [...container.querySelectorAll("img")].map((i) => i.getAttribute("src")).filter((s) => s?.includes("/automotiva/") || s?.includes("enviada"));
  const fotos = (id: string) => ["hero", "pintura", "roda", "interior"].map((s) => `/demos/automotiva/foto/${id}-${s}.webp`);
  const nomeDe = (id: string) => reflexo.variantes!.find((v) => v.id === id)!.theme.nome;

  it("a aba Imagens mostra a foto da variante, troca junto com ela e não grava nada", async () => {
    api.getLead.mockResolvedValue({ lead: de({}) });
    await abrir("lead");
    await tocar("Imagens");
    expect(miniaturas()).toEqual(expect.arrayContaining(fotos("farol")));
    await tocar("Tema");
    await tocar(nomeDe("gota"));
    await tocar("Imagens");
    expect(miniaturas()).toEqual(expect.arrayContaining(fotos("gota")));
    expect(miniaturas().join()).not.toContain("farol-");
    await tocar("Salvar");
    expect(salvo(api.putLeadDemo).dados).toEqual({});
  });

  it("a foto enviada fica na troca; as outras trocam", async () => {
    const enviada = "https://storage.test/enviada.webp";
    api.getLead.mockResolvedValue({ lead: de({ imagens: { hero: enviada } }) });
    await abrir("lead");
    await tocar("Tema");
    await tocar(nomeDe("faixa"));
    await tocar("Imagens");
    expect(miniaturas()).toEqual(expect.arrayContaining([enviada, ...fotos("faixa").slice(1)]));
    await tocar("Salvar");
    expect(salvo(api.putLeadDemo).dados).toEqual({ imagens: { hero: enviada } });
  });

  it("Placeholder gráfico mostra a arte da variante, e voltar devolve a foto", async () => {
    api.getLead.mockResolvedValue({ lead: de({}) });
    await abrir("lead");
    await tocar("Tema");
    await tocar(nomeDe("prancha"));
    await tocar("Imagens");
    await tocar("Placeholder gráfico");
    expect(miniaturas()).toContain("/demos/automotiva/prancha/hero.svg");
    await tocar("Salvar");
    expect(salvo(api.putLeadDemo).dados).toEqual({ imagensModo: "grafico" });
  });
});

describe("trocar de variante no editor", () => {
  it("avulsa sem edição: salva só a identidade, nada da variante anterior", async () => {
    api.getDemoAvulsa.mockResolvedValue({ avulsa: avulsa(DE, nascida) });
    await abrir("avulsa");
    await tocar("Tema");
    await tocar(variante(PARA).theme.nome);
    await tocar("Salvar");
    expect(salvo(api.putDemoAvulsa)).toMatchObject({ themeId: PARA });
    expect(salvo(api.putDemoAvulsa).dados).toEqual(nascida);
  });

  it("lead: o slogan escrito fica, e é a única coisa que vai no patch", async () => {
    api.getLead.mockResolvedValue({ lead: lead(demo(DE, {})) });
    await abrir("lead");
    await digitar("slogan", "Traço fino desde sempre.");
    await tocar("Tema");
    await tocar(variante(PARA).theme.nome);
    await tocar("Salvar");
    expect(salvo(api.putLeadDemo)).toMatchObject({ themeId: PARA });
    expect(salvo(api.putLeadDemo).dados).toEqual({ slogan: "Traço fino desde sempre." });
  });

  it("tocar na variante já ativa não suja a demo", async () => {
    api.getLead.mockResolvedValue({ lead: lead(demo(DE, {})) });
    await abrir("lead");
    await tocar("Tema");
    await tocar(variante(DE).theme.nome);
    expect(container.textContent).not.toContain("Alterações não salvas");
    await tocar(variante(PARA).theme.nome);
    expect(container.textContent).toContain("Alterações não salvas");
  });

  it("sugestão de IA que muda a variante: textos da IA sobre os da variante nova", async () => {
    const sugestao = { themeId: PARA, slogan: "Slogan da IA." } as SugestaoDemo;
    api.getLead.mockResolvedValue({ lead: lead(demo(DE, {})) });
    api.gerarSugestaoDemo.mockResolvedValue({ sugestao });
    await abrir("lead");
    await tocar("✨");
    await tocar("Gerar sugestões");
    await tocar("Aplicar");
    await tocar("Salvar");
    expect(salvo(api.putLeadDemo)).toMatchObject({ themeId: PARA });
    expect(salvo(api.putLeadDemo).dados).toEqual({ slogan: "Slogan da IA." });
  });
});

/** O patch que o editor antigo gravava ao trocar DE por PARA sem escrever nada. */
const misturada: DemoDataPatch = {
  ...nascida,
  slogan: variante(DE).exemplo.slogan,
  ordemSecoes: variante(DE).exemplo.ordemSecoes,
};
const AVISO = "Parte dos textos desta demo é de outra personalidade.";
const BOTAO = `Usar os textos de ${variante(PARA).theme.nome}`;

describe("aviso de demo misturada", () => {
  it("aparece, resolve no toque e só publica ao salvar", async () => {
    api.getDemoAvulsa.mockResolvedValue({ avulsa: avulsa(PARA, misturada) });
    await abrir("avulsa");
    await tocar("Tema");
    expect(container.textContent).toContain(AVISO);
    expect(container.textContent).not.toContain("Alterações não salvas");

    await tocar(BOTAO);
    expect(container.textContent).not.toContain(AVISO);
    expect(container.textContent).toContain("Alterações não salvas");
    expect(api.putDemoAvulsa).not.toHaveBeenCalled();

    await tocar("Salvar");
    expect(salvo(api.putDemoAvulsa)).toMatchObject({ themeId: PARA });
    expect(salvo(api.putDemoAvulsa).dados).toEqual(nascida);
    expect(container.textContent).not.toContain(AVISO);
  });

  it("trocar de variante também resolve", async () => {
    api.getDemoAvulsa.mockResolvedValue({ avulsa: avulsa(PARA, misturada) });
    await abrir("avulsa");
    await tocar("Tema");
    await tocar(variante("decalque").theme.nome);
    expect(container.textContent).not.toContain(AVISO);
  });

  it("não existe em demo recém-criada, em lead sem demo, nem com edição só do operador", async () => {
    const casos: Array<() => void> = [
      () => api.getDemoAvulsa.mockResolvedValue({ avulsa: avulsa(PARA, nascida) }),
      () =>
        api.getDemoAvulsa.mockResolvedValue({
          avulsa: avulsa(PARA, { ...nascida, slogan: "Meu slogan." }),
        }),
    ];
    for (const preparar of casos) {
      preparar();
      await abrir("avulsa");
      await tocar("Tema");
      expect(container.textContent).not.toContain(AVISO);
      act(() => root.unmount());
    }
    api.getLead.mockResolvedValue({ lead: lead() });
    await abrir("lead");
    await tocar("Tema");
    expect(container.textContent).not.toContain(AVISO);
  });
});

it('"Exibir" uma seção que a variante esconde vai no PUT, e ela reabre visível', async () => {
  const registro = lead({ ...demo("lancheria-pratico", {}), skinId: "lancheria-2" });
  api.getLead.mockResolvedValue({ lead: registro });
  api.putLeadDemo.mockImplementation(async (_id: string, corpo: CorpoSalvar) => ({
    lead: { ...registro, demo: { ...registro.demo!, dados: corpo.dados } },
  }));
  await abrir("lead");
  await tocar("Estrutura");
  await tocar("Exibir");
  await tocar("Salvar");
  expect(salvo(api.putLeadDemo).dados).toEqual({ secoes: { sugestoes: { oculta: false } } });

  act(() => root.unmount());
  api.getLead.mockResolvedValue(await api.putLeadDemo.mock.results[0].value);
  await abrir("lead");
  await tocar("Estrutura");
  expect(botao("Exibir")).toBeUndefined();
});
