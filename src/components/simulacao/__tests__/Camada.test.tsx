// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { falasDe } from "@/lib/simulacao/falas";
import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { SKINS } from "@/lib/demos/registry";
import { AGORA, sessao } from "@/lib/simulacao/__tests__/apoio";
import { aparenciaDoTema } from "@/lib/simulacao/aparencia";
import type { ToqueNoSite } from "@/lib/simulacao/itens";

import Camada from "../Camada";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {} }) }));

/**
 * O modo de UM CELULAR inteiro, tocando nos botões como a pessoa toca: do
 * site à folha, da folha à notificação, da notificação ao painel e de volta.
 * `fetch` está proibido o tempo todo — é a prova de que funciona sem rede.
 */

const textos = microcopiaSimulacao("pt-BR");
const { ges } = falasDe("pt-BR");
const buscar = vi.fn(() => Promise.reject(new Error("sem rede")));

let raiz: Root;
let ligar: ((toque: ToqueNoSite) => void) | null;

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers({ now: AGORA });
  vi.stubGlobal("fetch", buscar);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  // jsdom não implementa a camada modal do <dialog>.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
  };
  sessionStorage.clear();
  window.__radarAp = (receber) => {
    ligar = receber;
  };
  await montar();
});

afterEach(async () => {
  await act(async () => raiz.unmount());
  expect(buscar).not.toHaveBeenCalled();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function montar() {
  document.body.innerHTML = "<div></div>";
  raiz = createRoot(document.body.firstElementChild!);
  await act(async () => {
    raiz.render(
      <Camada
        dados={{
          segredo: "s".repeat(56),
          estado: sessao({ profissionais: ["Ana", "Beto"] }),
          outro: false,
          um: true,
          sitePintado: "",
          textos,
          idioma: "pt-BR",
          negocio: "Barbearia do Zé",
          aparencia: aparenciaDoTema(SKINS[0].themeDefault),
        }}
      />,
    );
  });
}

const texto = () => document.body.textContent ?? "";
/** Só o que dá para tocar: com uma janela modal aberta, o resto está inerte. */
const botoes = () => [
  ...([...document.querySelectorAll("dialog")].at(-1) ?? document).querySelectorAll<HTMLButtonElement>("button"),
];
const passar = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

let toques = 0;
async function tocar(rotulo: string) {
  const botao = botoes().find((b) => b.textContent!.includes(rotulo) && !b.disabled);
  if (!botao) throw new Error(`Sem botão "${rotulo}" em: ${botoes().map((b) => b.textContent)}`);
  toques += 1;
  await act(async () => botao.click());
}
const tocarNoSite = (mensagem: string) => act(async () => ligar!({ mensagem, entorno: "" }));

/** O primeiro horário livre à vista. */
const primeiraHora = () => document.querySelector(".apx-hora")!.textContent!;

describe("um celular só", () => {
  it("agendar, ver a notificação, confirmar no painel e voltar ao site", async () => {
    toques = 1; // o botão do site
    await tocarNoSite("Olá! Quero agendar: Corte + barba");
    expect(document.querySelector("dialog")!.open).toBe(true);
    // O serviço da mensagem já vem escolhido; o CTA espera só o horário.
    expect(document.querySelectorAll(".apx-item")).toHaveLength(1);
    expect(document.querySelector(".apx-item")!.textContent).toBe("Corte + barba");
    expect(botoes().find((b) => b.textContent === "Agendar")!.disabled).toBe(true);
    await tocar(primeiraHora());
    await tocar("Agendar");
    expect(toques).toBeLessThanOrEqual(4);
    expect(texto()).toContain("Agendado");
    expect(texto()).toContain("Em nome de Cliente teste");
    expect(texto()).toContain(textos.aguardando);

    expect(texto()).not.toContain(textos.notificacao);
    await passar(1_200);
    expect(texto()).toContain(textos.notificacao);
    await tocar(textos.notificacaoToque);
    expect(document.querySelectorAll(".apx-novo")).toHaveLength(1);
    expect(texto()).toContain(ges.precisa);
    // Não há outro celular para dizer se está conectado.
    expect(texto()).not.toContain(textos.painel.desconectado);

    await tocar(textos.painel.confirmar);
    expect(document.querySelectorAll(".apx-novo")).toHaveLength(0);
    await tocar(ges.abaAgenda);
    const meu = [...document.querySelectorAll(".apx-compromisso:not([data-exemplo])")];
    expect(meu).toHaveLength(1);
    expect(meu[0].textContent).toContain("Cliente teste");
    expect(meu[0].textContent).toContain(textos.confirmado);
    await tocar(textos.voltarAoSite);
    await passar(300);
    expect(document.querySelector(".apx-painel")).toBeNull();
    expect(document.querySelector(".apx-status")!.textContent).toBe(textos.confirmado);
  });

  it("sem serviço na mensagem ainda cabe em quatro toques", async () => {
    toques = 0;
    await tocarNoSite("Olá!");
    expect(document.querySelectorAll(".apx-item")).toHaveLength(3);
    await tocar("Barba");
    await tocar("7"); // quarta, dia 7
    await tocar(primeiraHora());
    await tocar("Agendar");
    expect(toques).toBe(4);
    expect(texto()).toContain("Agendado");
  });

  it("o dono recusa: o cliente é avisado no site e escolhe outro com o serviço mantido", async () => {
    await tocarNoSite("Corte");
    const hora = primeiraHora();
    await tocar(hora);
    await tocar("Agendar");
    await passar(1_200);
    // Fecha a folha antes de abrir a notificação: ela continua na página.
    await tocar(textos.voltarAoSite);
    await passar(300);
    expect(document.querySelector("dialog")).toBeNull();
    await tocar(textos.notificacaoToque);
    await tocar(textos.painel.recusar);
    expect(document.querySelectorAll(".apx-novo")).toHaveLength(0);
    await tocar(textos.voltarAoSite);
    await passar(300);
    expect(texto()).toContain(textos.recusado);
    await tocar(textos.recusado);
    await tocar(textos.escolherOutro);
    expect(document.querySelectorAll(".apx-item")).toHaveLength(1);
    // O horário recusado voltou para a prateleira.
    expect(primeiraHora()).toBe(hora);
  });

  it("remarcar troca o horário dos dois lados e libera o antigo", async () => {
    await tocarNoSite("Barba");
    const hora = primeiraHora();
    await tocar(hora);
    await tocar("Agendar");
    await passar(1_200);
    await tocar(textos.notificacaoToque);
    await tocar(textos.painel.remarcar);
    const nova = [...document.querySelectorAll(".apx-painel .apx-hora")].at(-1)!.textContent!;
    expect(nova).not.toBe(hora);
    await tocar(nova);
    await tocar(ges.abaAgenda);
    expect(document.querySelector(".apx-painel")!.textContent).toContain(textos.remarcado);
    await tocar(textos.voltarAoSite);
    await passar(300);
    expect(document.querySelector(".apx-quando")!.textContent).toContain(nova);
    expect(texto()).toContain(`antes: Hoje, ${hora}`);
  });

  it("a etiqueta Demonstração está na folha, na confirmação e no painel", async () => {
    const etiquetas = () => [...document.querySelectorAll(".apx-etiqueta")].map((e) => e.textContent);
    await tocarNoSite("Corte");
    expect(etiquetas()).toEqual([textos.demonstracao]);
    await tocar(primeiraHora());
    await tocar("Agendar");
    expect(etiquetas()).toEqual([textos.demonstracao]);
    await passar(1_200);
    await tocar(textos.notificacaoToque);
    expect(etiquetas()).toEqual([textos.demonstracao, textos.demonstracao]);
  });

  it("horário que passa enquanto a folha está aberta sai da lista e do botão", async () => {
    await tocarNoSite("Corte");
    await tocar(primeiraHora());
    expect(botoes().find((b) => b.textContent === "Agendar")!.disabled).toBe(false);
    await passar(61 * 60_000);
    expect(botoes().find((b) => b.textContent === "Agendar")!.disabled).toBe(true);
    expect(texto()).toContain(textos.passou);
  });
});
