// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { contarAoEntrar } from "../contagem";

let avisar: (entrada: { isIntersecting: boolean; top: number }) => void;

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(cb: (e: unknown[]) => void) {
        avisar = ({ isIntersecting, top }) => cb([{ isIntersecting, boundingClientRect: { top } }]);
      }
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

function preco(texto: string) {
  const el = document.createElement("span");
  // Em linha, quem segura a largura é o pai; aqui a caixa é ele mesmo.
  el.style.display = "inline-block";
  el.append("R$ ", texto);
  document.body.append(el);
  const parar = contarAoEntrar(el, texto, (p) => String(Math.round(p * 100)), {
    duracaoMs: 100,
    limiar: 0.4,
    curva: (t) => t,
  });
  return { el, no: el.lastChild as Text, parar };
}

describe("contarAoEntrar", () => {
  it("abaixo da tela arma do zero, prende a largura da caixa, e desmontar devolve tudo", () => {
    const { el, no, parar } = preco("39.900");
    avisar({ isIntersecting: false, top: 5_000 });
    expect(no.data).toBe("0");
    expect(el.style.maxWidth).toMatch(/px$/);
    parar();
    expect(no.data).toBe("39.900");
    expect(el.style.maxWidth).toBe("");
  });

  it("preço trocado ao vivo não é desfeito pela limpeza do anterior", () => {
    const { no, parar } = preco("39.900");
    avisar({ isIntersecting: false, top: 5_000 });
    // O React escreve o novo antes de rodar a limpeza do efeito antigo.
    no.data = "35.000";
    parar();
    expect(no.data).toBe("35.000");
  });

  it("o que já está na tela não volta a zero", () => {
    const { no } = preco("39.900");
    avisar({ isIntersecting: true, top: 100 });
    expect(no.data).toBe("39.900");
  });
});
