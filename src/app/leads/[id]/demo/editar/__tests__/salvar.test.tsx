// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DEFAULT_SKIN } from "@/lib/demos/registry";
import type { LeadDemo } from "@/lib/demos/types";
import type { Lead } from "@/lib/leads/types";

import type { CorpoSalvar } from "../cliente";

/** O que a pessoa lê sobre "salvou ou não", em cada momento. */
const api = vi.hoisted(() => ({
  getLead: vi.fn(),
  putLeadDemo: vi.fn(),
  iaStatus: vi.fn(),
  iaNivel: vi.fn(),
  getConfig: vi.fn(async () => ({ config: { agendaPor: "ambos" } })),
}));
const ApiError = vi.hoisted(() => class ApiError extends Error {});
vi.mock("@/lib/api-client", () => ({ api, ApiError }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

const lead = (demo?: Partial<LeadDemo>): Lead => ({
  placeId: "l1",
  nome: "Ateliê Corvo",
  status: "novo",
  enriquecido: false,
  criadoEm: "2026-12-01T12:00:00.000Z",
  atualizadoEm: "2026-12-01T12:00:00.000Z",
  ...(demo && {
    demo: {
      skinId: DEFAULT_SKIN.id,
      themeId: DEFAULT_SKIN.themeDefault.id,
      dados: {},
      criadoEm: "2026-12-01T12:00:00.000Z",
      atualizadoEm: "2026-12-28T17:32:00.000Z", // 14:32 em São Paulo
      ...demo,
    } as LeadDemo,
  }),
});

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  api.getLead.mockReset().mockResolvedValue({ lead: lead({}) });
  api.putLeadDemo.mockReset();
  api.iaStatus.mockResolvedValue({ disponivel: false });
  api.iaNivel.mockResolvedValue({ nivel: "completo" });
  container = document.createElement("div");
  document.body.appendChild(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.unstubAllGlobals();
});

async function abrir() {
  const { DemoEditorClient } = await import("../EditorClient");
  root = createRoot(container);
  await act(async () => root.render(<DemoEditorClient id="l1" />));
}
const estado = () => container.querySelector('[role="status"]')?.textContent;
const botao = (texto: string) =>
  [...container.querySelectorAll("button")].find((b) => b.textContent?.trim().startsWith(texto));
const tocar = (texto: string) => act(async () => botao(texto)!.click());
async function editar(valor: string) {
  const el = container.querySelector<HTMLInputElement>("#campo-nome")!;
  await act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, valor);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
}
/** Um PUT que só responde quando o teste manda. */
function respostaPendente() {
  let responder!: (atualizadoEm: string) => void;
  let recusar!: (mensagem: string) => void;
  api.putLeadDemo.mockImplementationOnce(
    (_id: string, corpo: CorpoSalvar) =>
      new Promise((resolve, reject) => {
        responder = (atualizadoEm) =>
          resolve({ lead: lead({ dados: corpo.dados, atualizadoEm }) });
        recusar = (mensagem) => reject(new ApiError(mensagem));
      }),
  );
  return {
    responder: (em: string) => act(async () => responder(em)),
    recusar: (mensagem: string) => act(async () => recusar(mensagem)),
  };
}

describe("estado de salvar", () => {
  it("ao reabrir, diz quando foi publicada, no fuso de São Paulo", async () => {
    await abrir();
    expect(estado()).toBe("Publicado em 28/12 às 14:32");
  });

  it("demo que nunca foi salva não diz que está publicada", async () => {
    api.getLead.mockResolvedValue({ lead: lead() });
    await abrir();
    expect(estado()).toBe("Ainda não publicada");
  });

  it("editar, salvar, editar de novo e salvar de novo: cada momento tem o seu texto", async () => {
    await abrir();
    for (const [em, hora] of [
      ["2026-12-28T18:05:00.000Z", "15:05"],
      ["2026-12-28T18:06:00.000Z", "15:06"],
    ]) {
      await editar(`Nome das ${hora}`);
      expect(estado()).toBe("Alterações não salvas");
      const put = respostaPendente();
      await tocar("Salvar");
      expect(estado()).toBe("Salvando…");
      await put.responder(em);
      expect(estado()).toBe(`Publicado às ${hora}`);
    }
  });

  it("o que se edita enquanto salva continua não salvo", async () => {
    await abrir();
    await editar("Um");
    const put = respostaPendente();
    await tocar("Salvar");
    await editar("Dois");
    await put.responder("2026-12-28T18:05:00.000Z");
    expect(estado()).toBe("Alterações não salvas");
    expect(container.querySelector<HTMLInputElement>("#campo-nome")!.value).toBe("Dois");
  });

  it("erro aparece com Tentar de novo, que salva o mesmo conteúdo", async () => {
    await abrir();
    await editar("Um");
    const falha = respostaPendente();
    await tocar("Salvar");
    await falha.recusar("Falha de rede. Verifique sua conexão.");
    expect(estado()).toBe("Não salvou. Falha de rede. Verifique sua conexão.");
    const certo = respostaPendente();
    await tocar("Tentar de novo");
    expect(estado()).toBe("Salvando…");
    await certo.responder("2026-12-28T18:05:00.000Z");
    expect(estado()).toBe("Publicado às 15:05");
    expect(botao("Tentar de novo")).toBeUndefined();
    expect(api.putLeadDemo.mock.calls[1]).toEqual(api.putLeadDemo.mock.calls[0]);
  });

  it("editar depois do erro volta para não salvas", async () => {
    await abrir();
    await editar("Um");
    const falha = respostaPendente();
    await tocar("Salvar");
    await falha.recusar("Deu ruim.");
    await editar("Dois");
    expect(estado()).toBe("Alterações não salvas");
  });

  it("nenhuma largura esconde o estado", async () => {
    await abrir();
    expect(estado()).toBeTruthy();
    for (let el = container.querySelector('[role="status"]'); el && el !== container; el = el.parentElement) {
      expect(el.className).not.toMatch(/(^|\s)(hidden|sr-only)(\s|$)/);
    }
  });

  it("a descrição de uma imagem também é alteração", async () => {
    await abrir();
    await tocar("Imagens");
    const el = container.querySelector<HTMLInputElement>('input[type="text"], input:not([type])')!;
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, "Fachada");
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
    expect(estado()).toBe("Alterações não salvas");
  });
});

describe("aba Estrutura: subir e descer", () => {
  const nomes = DEFAULT_SKIN.secoes.filter((s) => !s.fixa).map((s) => s.nome);
  const ids = DEFAULT_SKIN.secoes.filter((s) => !s.fixa).map((s) => s.id);
  const mover = (rotulo: string) =>
    container.querySelector<HTMLButtonElement>(`button[aria-label="${rotulo}"]`);

  it("cada seção tem os dois botões com nome e posição; a ponta não anda", async () => {
    await abrir();
    await tocar("Estrutura");
    nomes.forEach((nome, i) => {
      const onde = `(posição ${i + 1} de ${nomes.length})`;
      expect(mover(`Subir ${nome} ${onde}`)?.disabled).toBe(i === 0);
      expect(mover(`Descer ${nome} ${onde}`)?.disabled).toBe(i === nomes.length - 1);
    });
  });

  it("descer troca com a de baixo, guarda o foco no botão e vai no PUT", async () => {
    await abrir();
    await tocar("Estrutura");
    const alvo = mover(`Descer ${nomes[0]} (posição 1 de ${nomes.length})`)!;
    alvo.focus();
    await act(async () => alvo.click());
    const depois = mover(`Descer ${nomes[0]} (posição 2 de ${nomes.length})`);
    expect(depois).not.toBeNull();
    expect(document.activeElement).toBe(depois);
    expect(estado()).toBe("Alterações não salvas");
    const put = respostaPendente();
    await tocar("Salvar");
    await put.responder("2026-12-28T18:05:00.000Z");
    expect(api.putLeadDemo.mock.calls[0][1].dados.ordemSecoes).toEqual([
      ids[1],
      ids[0],
      ...ids.slice(2),
    ]);
  });

  it("chegando na ponta, o foco passa para o botão que ainda anda", async () => {
    await abrir();
    await tocar("Estrutura");
    const alvo = mover(`Subir ${nomes[1]} (posição 2 de ${nomes.length})`)!;
    alvo.focus();
    await act(async () => alvo.click());
    expect(document.activeElement).toBe(mover(`Descer ${nomes[1]} (posição 1 de ${nomes.length})`));
  });
});
