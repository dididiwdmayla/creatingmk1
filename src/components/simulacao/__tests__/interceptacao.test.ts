// @vitest-environment jsdom
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import type { ToqueNoSite } from "@/lib/simulacao/itens";

import { SCRIPT_INTERCEPTACAO } from "../interceptacao";

/** O script inline de verdade, rodando num documento de mentira. */

const abrirOriginal = vi.fn((): Window | null => null);
let recebidos: ToqueNoSite[];
const passou = vi.fn();

beforeAll(() => {
  window.open = abrirOriginal as unknown as typeof window.open;
  window.eval(SCRIPT_INTERCEPTACAO);
  // Quem olha depois: a skin (e a navegação do navegador).
  document.addEventListener("click", (e) => {
    passou("click", e.defaultPrevented);
    e.preventDefault();
  });
  document.addEventListener("submit", (e) => {
    passou("submit", e.defaultPrevented);
    e.preventDefault();
  });
});

beforeEach(() => {
  recebidos = [];
  passou.mockClear();
  abrirOriginal.mockClear();
  window.__radarAp!((t) => recebidos.push(t));
});

function tocar(html: string, alvo = "[data-alvo]") {
  document.body.innerHTML = html;
  document.querySelector<HTMLElement>(alvo)!.click();
}

describe("links", () => {
  it.each([
    "https://wa.me/1?text=Quero%20agendar%3A%20Corte+%2B+barba",
    "https://api.whatsapp.com/send?phone=5544984570105&text=Quero agendar: Corte %2B barba",
    "whatsapp://send?text=Quero agendar: Corte %2B barba",
  ])("desvia %s e traz a mensagem", (href) => {
    tocar(`<a href="${href}"><span data-alvo>Agendar</span></a>`);
    expect(recebidos[0].mensagem).toBe("Quero agendar: Corte + barba Agendar");
    expect(passou).toHaveBeenCalledWith("click", true);
  });

  it("sem mensagem no link, leva o texto do cartão em volta", () => {
    tocar('<ul><li>Barba <b>R$ 40</b> <a data-alvo href="https://wa.me/1">Reservar</a></li><li>Corte</li></ul>');
    expect(recebidos).toEqual([{ mensagem: " Reservar", entorno: "Barba R$ 40 Reservar", pronta: "" }]);
  });

  it.each([
    "tel:+554499990000",
    "https://maps.google.com/?q=Rua+Um",
    "https://instagram.com/fulano",
    "#contato",
    "https://exemplo.com/?volta=https://wa.me/1",
    "mailto:a@b.c",
  ])("não mexe em %s", (href) => {
    tocar(`<a data-alvo href="${href}">x</a>`);
    expect(recebidos).toEqual([]);
    expect(passou).toHaveBeenCalledWith("click", false);
  });

  it("texto quebrado no link não derruba nada", () => {
    tocar('<a data-alvo href="https://wa.me/1?text=%E0%A4%A">Agendar</a>');
    expect(recebidos[0].mensagem).toBe(" Agendar");
  });
});

describe("a classe que a skin marcou", () => {
  const WA = 'href="https://wa.me/1?text=oi"';
  it.each([
    [`<a ${WA} data-ag="agendar" data-alvo>Marcar</a>`, {}],
    [`<a ${WA} data-ag="zap" data-alvo>Chamar</a>`, { botao: "zap" }],
    [`<div data-ag="zap"><a ${WA} data-alvo>51 9999</a></div>`, { botao: "zap" }],
    [`<div data-lancheria-app><footer id="rodape"><a ${WA} data-alvo>51 9999</a></footer></div>`, { botao: "zap" }],
    [`<a ${WA} data-ag="agendar" data-ag-abre="orcamento" data-alvo>Orçar</a>`, { abre: "orcamento" }],
    [`<a ${WA} data-ag="agendar" data-ag-min="29000000" data-alvo>14:00</a>`, { minuto: 29000000 }],
    ['<form data-ag="zap"><button data-alvo>Avaliar</button></form>', { botao: "zap", formulario: true }],
  ])("%s", (html, esperado) => {
    tocar(html);
    const { botao, abre, minuto, formulario } = recebidos[0];
    expect(JSON.parse(JSON.stringify({ botao, abre, minuto, formulario }))).toEqual(esperado);
  });
});

describe("formulários", () => {
  const FORM = '<form><p>Avaliar meu usado</p><input name="nome" required /><button data-alvo>Enviar</button></form>';

  it("o botão abre a folha sem exigir preenchimento, e a skin não vê o envio", () => {
    tocar(FORM);
    expect(recebidos).toEqual([{ mensagem: "Avaliar meu usadoEnviar", entorno: "", formulario: true }]);
    expect(passou).not.toHaveBeenCalled();
  });

  it("leva o que estava marcado, e nada do que foi digitado", () => {
    tocar(
      '<form><input name="nome" value="Ana" /><input type="radio" name="r" value="retirada" />' +
        '<input type="radio" name="r" value="entrega" checked /><button data-alvo>Enviar</button></form>',
    );
    expect(recebidos[0].marcados).toEqual(["entrega"]);
    expect(JSON.stringify(recebidos)).not.toContain("Ana");
  });

  it("botão fora do formulário, ligado por `form=`", () => {
    tocar('<form id="f">Pedido: X-Salada</form><button data-alvo form="f" type="submit">Confirmar</button>');
    expect(recebidos[0].mensagem).toBe("Pedido: X-Salada");
  });

  it("Enter dentro do campo também", () => {
    document.body.innerHTML = FORM;
    document.querySelector("form")!.requestSubmit?.();
    document.querySelector("form")!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
    expect(recebidos.length).toBeGreaterThan(0);
    expect(passou).not.toHaveBeenCalledWith("submit", false);
  });

  it("botão comum (menu, carrossel) e botão desligado seguem normais", () => {
    tocar('<form><button type="button" data-alvo>+</button></form>');
    tocar('<button data-alvo>Menu</button>');
    expect(recebidos).toEqual([]);
    expect(passou).toHaveBeenCalledTimes(2);
  });
});

describe("window.open", () => {
  it("para o WhatsApp vira toque; para o resto, abre", () => {
    window.open("https://wa.me/1?text=Barba", "_blank");
    expect(recebidos).toEqual([{ mensagem: "Barba", entorno: "", pronta: "Barba" }]);
    expect(abrirOriginal).not.toHaveBeenCalled();
    window.open("https://instagram.com/x", "_blank");
    expect(abrirOriginal).toHaveBeenCalledWith("https://instagram.com/x", "_blank");
  });
});

describe("antes de a camada carregar", () => {
  it("o toque espera, e só o último é entregue, uma vez", () => {
    window.__radarAp!(null);
    tocar('<a data-alvo href="https://wa.me/1?text=Corte">A</a>');
    tocar('<a data-alvo href="https://wa.me/1?text=Barba">B</a>');
    expect(passou).toHaveBeenLastCalledWith("click", true);
    window.__radarAp!((t) => recebidos.push(t));
    expect(recebidos.map((t) => t.mensagem)).toEqual(["Barba B"]);
    window.__radarAp!((t) => recebidos.push(t));
    expect(recebidos).toHaveLength(1);
  });

  it("dentro da própria camada nada é desviado", () => {
    tocar('<div data-apx><form><button data-alvo>x</button></form></div>');
    expect(recebidos).toEqual([]);
  });
});
