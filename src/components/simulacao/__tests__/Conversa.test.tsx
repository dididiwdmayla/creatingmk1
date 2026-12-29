// @vitest-environment jsdom
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { microcopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { SKINS } from "@/lib/demos/registry";
import { AGORA, sessaoCompleta } from "@/lib/simulacao/__tests__/apoio";
import { aparenciaDoTema } from "@/lib/simulacao/aparencia";
import { falasDe, FALAS_POR_RAIZ } from "@/lib/simulacao/falas";
import type { ToqueNoSite } from "@/lib/simulacao/itens";

import { criarCanalLocal } from "@/lib/simulacao/sincronia";

import Camada from "../Camada";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh() {} }) }));
import { PlanoB } from "../zap/PlanoB";

/**
 * O aplicativo de mensagens dos dois lados, num celular só e SEM REDE: do
 * botão do site à conversa, dela ao painel, com uma pessoa assumindo.
 */

const textos = microcopiaSimulacao("pt-BR");
const { app, equipe, auto, zap } = falasDe("pt-BR");
const buscar = vi.fn(() => Promise.reject(new Error("sem rede")));
let raiz: Root;
let ligar: ((toque: ToqueNoSite) => void) | null;

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers({ now: AGORA });
  vi.stubGlobal("fetch", buscar);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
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
async function montar(estado = sessaoCompleta()) {
  document.body.innerHTML = "<div></div>";
  raiz = createRoot(document.body.firstElementChild!);
  await act(async () =>
    raiz.render(
      <Camada
        dados={{
          segredo: "s".repeat(56),
          estado,
          outro: false,
          um: true,
          sitePintado: "",
          textos,
          idioma: "pt-BR",
          negocio: "Barbearia do Zé",
          aparencia: aparenciaDoTema(SKINS[0].themeDefault),
        }}
      />,
    ),
  );
}
afterEach(async () => {
  await act(async () => raiz.unmount());
  expect(buscar).not.toHaveBeenCalled();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const passar = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
/** A janela da frente: com uma modal aberta, o resto está inerte. */
const frente = () => [...document.querySelectorAll("dialog")].at(-1) ?? document.body;
const texto = () => frente().textContent ?? "";
const campo = () => frente().querySelector("textarea")!;
async function tocar(rotulo: string) {
  const botoes = [...frente().querySelectorAll("button")];
  const botao = botoes.findLast(
    (b) => !b.disabled && (b.getAttribute("aria-label") === rotulo || b.textContent!.includes(rotulo)),
  );
  if (!botao) throw new Error(`Sem botão "${rotulo}" em: ${botoes.map((b) => b.ariaLabel || b.textContent)}`);
  await act(async () => botao.click());
}
async function escrever(valor: string) {
  const el = campo();
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(el, valor);
  await act(async () => void el.dispatchEvent(new Event("input", { bubbles: true })));
}
const abrir = (pronta = "Olá! Quero agendar") =>
  act(async () => ligar!({ mensagem: pronta, entorno: "", pronta, botao: "zap" }));
const irAoPainel = async (toque: string) => {
  await passar(1_200);
  await tocar(textos.notificacaoToque);
  await tocar(toque);
};

describe("no celular do cliente", () => {
  it("o botão do site abre o aplicativo com a mensagem escrita; pedir horário agenda de verdade", async () => {
    await abrir();
    expect(texto()).toContain(app.nome);
    expect(texto()).toContain(textos.demonstracao);
    expect(campo().value).toBe("Olá! Quero agendar");
    await tocar(app.enviar);
    expect(texto()).toContain(app.digitando);
    expect(texto()).not.toContain(auto.livres);
    await passar(1_600);
    const horarios = [...frente().querySelectorAll<HTMLButtonElement>(".msg-opcao")];
    expect(horarios).toHaveLength(3);
    await act(async () => horarios[0].click());
    await passar(1_600);
    await tocar(app.opcoes);
    await tocar("Corte + barba");
    await passar(1_600);
    expect(texto()).toContain("está agendado: Corte + barba");
    await passar(1_200);
    await tocar(textos.notificacaoToque);
    expect(frente().querySelectorAll(".apx-novo")).toHaveLength(1);
  });

  it("voltar devolve ao site; a resposta que chega depois desce como aviso, e tocar abre a conversa", async () => {
    await abrir("onde fica?");
    await tocar(app.enviar);
    await tocar(app.voltar);
    await passar(200);
    expect(document.querySelector("dialog")).toBeNull();
    await passar(1_600);
    const aviso = [...document.querySelectorAll("button")].find((b) => b.textContent!.includes("Ficamos em"));
    expect(aviso).toBeDefined();
    await act(async () => aviso!.click());
    expect(texto()).toContain("onde fica?");
  });

  it("o perfil mostra horário, endereço, serviços e site da demo", async () => {
    await abrir();
    await tocar("Barbearia");
    for (const parte of [app.horario, app.endereco, app.servicos, app.site, "Corte + barba", "R$\u00a070,00"]) {
      expect(texto()).toContain(parte);
    }
  });

  it("sem gravador no aparelho, o microfone some", async () => {
    await abrir("");
    expect(frente().querySelector(`[aria-label="${app.gravar}"]`)).toBeNull();
    expect(frente().querySelector(`[aria-label="${app.enviar}"]`)).not.toBeNull();
  });
});

describe("no celular do negócio", () => {
  it("lista com a conversa no topo, quatro de exemplo, etiqueta e resolvido sem ninguém digitar", async () => {
    await abrir("onde fica?");
    await tocar(app.enviar);
    await irAoPainel(equipe.abrir);
    const lista = [...frente().querySelectorAll(".msg-contato")].map((c) => c.textContent!);
    expect(lista).toHaveLength(5);
    expect(lista[0]).toContain("Cliente teste");
    expect(lista[0]).toContain(equipe.novoCliente);
    expect(lista[0]).toContain(equipe.resolvido);
    expect(lista.slice(-4).every((c) => c.includes(equipe.exemplo))).toBe(true);
  });

  it("a primeira tecla assume; o automático para; um toque devolve", async () => {
    await abrir("oi");
    await tocar(app.enviar);
    await irAoPainel("Cliente teste");
    expect(texto()).toContain(equipe.assumir);
    await escrever("Oi, aqui é o Beto");
    expect(texto()).toContain(equipe.comVoce);
    await tocar(app.enviar);
    expect(frente().querySelector(".msg-rolo")!.textContent).toContain("Oi, aqui é o Beto");
    await tocar(equipe.devolver);
    expect(texto()).toContain(equipe.assumir);
  });

  it("resposta pronta vai em um toque, com os dados do negócio", async () => {
    await abrir("oi");
    await tocar(app.enviar);
    await irAoPainel("Cliente teste");
    const antes = frente().querySelectorAll(".msg-linha").length;
    await act(async () => frente().querySelector<HTMLButtonElement>(".msg-pronta")!.click());
    expect(frente().querySelectorAll(".msg-linha").length).toBe(antes + 1);
  });
});

describe("com o WhatsApp de verdade", () => {
  const NUMERO = "5516999990000";
  const abrirAba = vi.fn(() => ({ opener: window }));

  it("o botão abre o número da apresentação com o código, nunca o do lead, e o painel acompanha", async () => {
    await act(async () => raiz.unmount());
    window.__radarAbrir = abrirAba as unknown as typeof window.open;
    await montar({ ...sessaoCompleta(), zap: { numero: NUMERO, codigo: "7K2P" } });
    // O que a skin tinha no link (o telefone do lead) nem chega até aqui.
    await abrir("Quero um corte");
    const [url] = abrirAba.mock.calls[0] as unknown as [string];
    expect(url).toBe(`https://wa.me/${NUMERO}?text=${encodeURIComponent("Quero um corte (cód. 7K2P)")}`);
    expect(document.querySelector("dialog")).toBeNull();
    delete window.__radarAbrir;
  });
});

it("plano B no painel: 20 s sem a mensagem chegar abre as respostas prontas, com copiar", async () => {
  const canais = criarCanalLocal({
    inicial: { ...sessaoCompleta(), zap: { numero: "5516999990000", codigo: "7K2P" } },
    chave: "planob",
    ambiente: { agora: () => Date.now() },
  });
  const copiar = vi.fn(async () => {});
  Object.defineProperty(navigator, "clipboard", { value: { writeText: copiar }, configurable: true });
  await act(async () => raiz.render(<PlanoB canal={canais.painel} />));
  expect(texto()).toContain(zap.esperando);
  await act(async () => void (await canais.cliente.enviar("conversa", "zapAberto", {})));
  expect(texto()).toContain(zap.abriu);
  expect(texto()).not.toContain("Ficamos em");
  await passar(21_000);
  expect(texto()).toContain(zap.naoChegou);
  await tocar(`${zap.copiar}: ${auto.bEndereco}`);
  expect(copiar).toHaveBeenCalledWith("Ficamos em Rua das Flores, 120, Centro.");
  expect(texto()).toContain(zap.copiado);
});

it("o aplicativo não usa nome, logotipo, verde nem arquivo do WhatsApp", () => {
  const pasta = join(__dirname, "../conversa");
  const fontes = readdirSync(pasta).map((f) => readFileSync(join(pasta, f), "utf8"));
  // Nem em comentário: a pasta inteira fica livre dele.
  for (const fonte of fontes) expect(fonte).not.toMatch(/whats ?app|wa\.me|25d366|075e54|128c7e|dcf8c6|ece5dd/i);
  for (const { app, equipe, auto } of Object.values(FALAS_POR_RAIZ)) {
    expect(JSON.stringify([app, equipe, auto])).not.toMatch(/whats|zap/i);
  }
});
