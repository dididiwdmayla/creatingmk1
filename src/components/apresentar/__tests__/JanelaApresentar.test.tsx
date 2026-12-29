// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { encode } from "uqr";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BotaoApresentar } from "../BotaoApresentar";
import { tracoDoQr } from "../QrCode";

const SESSAO = {
  segredoCliente: "c".repeat(56),
  segredoPainel: "p".repeat(56),
  criadoEm: "2026-01-06T12:00:00.000Z",
  expiraEm: "2026-01-07T00:00:00.000Z",
  reaberta: false,
  mudou: false,
  canal: "site",
  zap: { motivo: "sem_numero" },
  agendaPor: "ambos",
  modulos: ["conversa", "agendamento", "site"],
};
const PAINEL = `http://localhost:3000/demo/painel/${SESSAO.segredoPainel}`;

const buscar = vi.fn();
const copiar = vi.fn(async () => {});
const responder = (corpo: unknown, status = 200) => async () => Response.json(corpo, { status });

let raiz: Root;

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", buscar);
  buscar.mockReset().mockImplementation(responder(SESSAO));
  copiar.mockClear();
  Object.defineProperty(navigator, "clipboard", { value: { writeText: copiar }, configurable: true });
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  document.body.innerHTML = "<div></div>";
  raiz = createRoot(document.body.firstElementChild!);
});
afterEach(async () => {
  await act(async () => raiz.unmount());
  Reflect.deleteProperty(navigator, "share");
  vi.unstubAllGlobals();
});

async function abrir(props: Partial<Parameters<typeof BotaoApresentar>[0]> = {}) {
  await act(async () =>
    raiz.render(<BotaoApresentar demoId="lead 1" avulsa={false} nome="Barbearia do Zé" {...props} />),
  );
  await tocar("Apresentar");
  // O desenho do QR vem de um import dinâmico.
  await act(async () => void (await import("uqr")));
}
async function tocar(rotulo: string) {
  const botao = [...document.querySelectorAll("button")].find((b) => b.textContent === rotulo);
  if (!botao) throw new Error(`sem botão "${rotulo}"`);
  await act(async () => botao.click());
}
const link = (rotulo: string) =>
  [...document.querySelectorAll("a")].find((a) => a.textContent === rotulo)?.href;
const texto = () => document.querySelector("dialog")?.textContent ?? "";
const corpoDe = (n: number) => JSON.parse(buscar.mock.calls[n][1].body as string);

describe("janela Apresentar", () => {
  it("abre a sessão e dá os três caminhos: painel, site e um celular só", async () => {
    await abrir();
    expect(buscar).toHaveBeenCalledTimes(1);
    expect(corpoDe(0)).toMatchObject({ demoId: "lead 1", avulsa: false, nova: false });
    expect(texto()).toContain(PAINEL);
    const site = `http://localhost:3000/demo/lead%201?ap=${SESSAO.segredoCliente}`;
    expect(link("Abrir o site aqui")).toBe(site);
    expect(link("Usar um celular só")).toBe(`${site}&um=1`);
    // O segredo do cliente nunca aparece junto do link do painel, nem o contrário.
    expect(site).not.toContain(SESSAO.segredoPainel);
    expect(document.querySelector("svg[role=img] path")!.getAttribute("d")).toBe(
      tracoDoQr(encode(PAINEL, { ecc: "M", border: 0 }).data),
    );
  });

  it("a avulsa usa o endereço dela", async () => {
    await abrir({ demoId: "u1", avulsa: true });
    expect(corpoDe(0)).toMatchObject({ demoId: "u1", avulsa: true });
    expect(link("Abrir o site aqui")).toContain("/demo/avulsa/u1?ap=");
  });

  it("compartilha pela folha do sistema; sem ela, copia", async () => {
    await abrir();
    await tocar("Compartilhar");
    expect(copiar).toHaveBeenLastCalledWith(PAINEL);

    const share = vi.fn(async () => {});
    Object.defineProperty(navigator, "share", { value: share, configurable: true });
    copiar.mockClear();
    await tocar("Compartilhar");
    expect(share).toHaveBeenCalledWith({ title: "Barbearia do Zé", url: PAINEL });
    expect(copiar).not.toHaveBeenCalled();
  });

  it("fechar a folha do sistema não copia nem reclama", async () => {
    Object.defineProperty(navigator, "share", {
      value: () => Promise.reject(Object.assign(new Error("x"), { name: "AbortError" })),
      configurable: true,
    });
    await abrir();
    await tocar("Compartilhar");
    expect(copiar).not.toHaveBeenCalled();
    expect(document.querySelector("[role=alert]")).toBeNull();
  });

  it("reaberta depois de editar: avisa, e recomeçar pede uma nova", async () => {
    buscar.mockImplementation(responder({ ...SESSAO, reaberta: true, mudou: true }));
    await abrir({ aviso: "Há alterações não salvas" });
    expect(texto()).toContain("Em andamento desde");
    expect(texto()).toContain("A demo mudou");
    expect(texto()).toContain("Há alterações não salvas");
    buscar.mockImplementation(responder({ ...SESSAO, segredoPainel: "n".repeat(56) }));
    await tocar("Recomeçar do zero");
    expect(corpoDe(1).nova).toBe(true);
    expect(texto()).toContain("n".repeat(56));
    expect(texto()).not.toContain("A demo mudou");
  });

  it("encerrar apaga os links da tela e oferece começar de novo", async () => {
    await abrir();
    buscar.mockImplementation(responder({ ok: true }));
    await tocar("Encerrar apresentação");
    expect(buscar.mock.calls[1][1].method).toBe("DELETE");
    expect(texto()).toContain("Apresentação encerrada");
    expect(texto()).not.toContain(PAINEL);
    buscar.mockImplementation(responder(SESSAO));
    await tocar("Apresentar de novo");
    expect(texto()).toContain(PAINEL);
  });

  it("sem rede: diz o que houve e deixa tentar de novo", async () => {
    buscar.mockRejectedValue(new Error("offline"));
    await abrir();
    expect(document.querySelector("[role=alert]")!.textContent).toContain("Falha de rede");
    buscar.mockReset().mockImplementation(responder(SESSAO));
    await tocar("Tentar de novo");
    expect(texto()).toContain(PAINEL);
  });
});

describe("WhatsApp de verdade", () => {
  const NUMERO = "5516999990000";
  const radio = (rotulo: string) =>
    [...document.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find((r) =>
      r.closest("label")!.textContent!.includes(rotulo),
    )!;

  it("sem número gravado, aparece desligada e diz o motivo", async () => {
    await abrir();
    expect(radio("Atendente do site").checked).toBe(true);
    expect(radio("WhatsApp de verdade").disabled).toBe(true);
    expect(texto()).toContain("Falta o número do WhatsApp da apresentação");
  });

  it("ligar mostra o QR do site para o cliente e o ensaio, etapa por etapa", async () => {
    buscar.mockImplementation(responder({ ...SESSAO, zap: { numero: NUMERO } }));
    await abrir();
    buscar.mockImplementation(responder({ canal: "zap" }));
    await act(async () => radio("WhatsApp de verdade").click());
    expect(buscar.mock.calls[1][0]).toBe("/api/apresentacoes/canal");
    expect(corpoDe(1)).toEqual({ demoId: "lead 1", avulsa: false, canal: "zap" });
    expect(document.querySelector("details")!.open).toBe(true);
    const site = `http://localhost:3000/demo/lead%201?ap=${SESSAO.segredoCliente}`;
    expect(document.querySelector("details path")!.getAttribute("d")).toBe(
      tracoDoQr(encode(site, { ecc: "M", border: 0 }).data),
    );

    buscar.mockImplementation(responder({ codigo: true, resposta: "1. Hoje, 10:00", aparelho: false, ms: 9 }));
    await tocar("Testar agora");
    expect(texto()).toContain("✓ Código reconhecido");
    expect(texto()).toContain("✓ Resposta devolvida");
    expect(texto()).toContain("✕ Chave do celular");
    expect(texto()).toMatch(/Tempo total: \d+ ms/);
  });

  it("recomeçar do zero continua no mesmo modo", async () => {
    buscar.mockImplementation(responder({ ...SESSAO, canal: "zap", zap: { numero: NUMERO } }));
    await abrir();
    buscar.mockImplementation(async (url: string) =>
      Response.json(url.endsWith("/canal") ? { canal: "zap" } : { ...SESSAO, zap: { numero: NUMERO } }),
    );
    await tocar("Recomeçar do zero");
    expect(buscar.mock.calls.map((c) => c[0])).toEqual([
      "/api/apresentacoes", "/api/apresentacoes", "/api/apresentacoes/canal",
    ]);
    expect(radio("WhatsApp de verdade").checked).toBe(true);
  });
});

it("tracoDoQr: um retângulo por trecho escuro", () => {
  expect(tracoDoQr([[true, true, false, true], [false, false, true, false]])).toBe(
    "M0 0h2v1H0zM3 0h1v1H3zM2 1h1v1H2z",
  );
});

describe("como o cliente agenda", () => {
  const opcao = (nome: string) =>
    [...document.querySelectorAll("label")].find((l) => l.textContent!.startsWith(nome))!.querySelector("input")!;

  it("troca na hora, sem recomeçar, e a opção do aplicativo se explica em Pelo site", async () => {
    buscar.mockImplementation(responder({ ...SESSAO, canal: "zap", zap: { numero: "5516999990000" } }));
    await abrir();
    expect(texto()).toContain("Como o cliente agenda");
    expect(opcao("Os dois").checked).toBe(true);
    expect(opcao("WhatsApp de verdade").checked).toBe(true);

    buscar.mockImplementation(responder({ agendaPor: "site" }));
    await act(async () => opcao("Pelo site").click());
    expect(buscar.mock.lastCall![0]).toBe("/api/apresentacoes/agenda");
    expect(JSON.parse(buscar.mock.lastCall![1].body)).toEqual({ demoId: "lead 1", avulsa: false, agendaPor: "site" });
    expect(opcao("Pelo site").checked).toBe(true);
    expect(opcao("WhatsApp de verdade").disabled).toBe(true);
    expect(opcao("WhatsApp de verdade").checked).toBe(false);
    expect(texto()).toContain("Em Pelo site não há botão de WhatsApp");

    // Voltou: o canal escolhido antes continua valendo.
    await act(async () => opcao("Os dois").click());
    expect(opcao("WhatsApp de verdade").checked).toBe(true);
  });

  it("o nome acompanha o ramo", async () => {
    buscar.mockImplementation(responder({ ...SESSAO, modulos: ["pedido", "conversa", "site"] }));
    await abrir();
    expect(texto()).toContain("Como o cliente pede");
    expect(texto()).toContain("abrem o pedido do site");
  });
});
