import { describe, expect, it } from "vitest";

import type { ToqueNoSite } from "../itens";
import type { ModuloId } from "../tipos";
import { moduloDoToque } from "../toque";

const BARBEARIA: ModuloId[] = ["conversa", "agendamento", "pagamento", "tempo"];
const TATUAGEM: ModuloId[] = ["conversa", "agendamento", "orcamento", "pagamento", "tempo"];
const LANCHERIA: ModuloId[] = ["pedido", "conversa", "pagamento"];
const ADVOCACIA: ModuloId[] = ["triagem", "agendamento", "conversa", "tempo"];

const toque = (t: Partial<ToqueNoSite> = {}): ToqueNoSite => ({ mensagem: "", entorno: "", ...t });
const zap = toque({ botao: "zap" });

describe("o que cada botão abre", () => {
  it.each([
    ["site", toque(), "agendamento"],
    ["ambos", toque(), "agendamento"],
    ["ambos", zap, "conversa"],
    ["whatsapp", toque(), "conversa"],
    ["whatsapp", zap, "conversa"],
  ] as const)("barbearia, modo %s", (modo, t, esperado) => {
    expect(moduloDoToque(t, BARBEARIA, modo)).toBe(esperado);
  });

  it("a ordem dos módulos escolhe a ferramenta, nunca o canal", () => {
    expect(moduloDoToque(toque(), ADVOCACIA, "ambos")).toBe("triagem");
    expect(moduloDoToque(toque(), ["agendamento", "triagem", "conversa"], "ambos")).toBe("agendamento");
    expect(moduloDoToque(toque(), LANCHERIA, "site")).toBe("pedido");
  });

  it("o botão que diz qual ferramenta abre é obedecido, se ela estiver ligada", () => {
    expect(moduloDoToque(toque({ abre: "agendamento" }), ADVOCACIA, "ambos")).toBe("agendamento");
    expect(moduloDoToque(toque({ abre: "agendamento" }), ["triagem", "conversa"], "ambos")).toBe("triagem");
    expect(moduloDoToque(toque({ abre: "orcamento" }), TATUAGEM, "whatsapp")).toBe("conversa");
    expect(moduloDoToque(toque({ mensagem: "Quero pedir um orçamento" }), TATUAGEM, "site")).toBe("orcamento");
  });

  it("horário da agenda à vista abre a agenda, venha a ferramenta que vier primeiro", () => {
    expect(moduloDoToque(toque({ minuto: 29_000_000 }), ADVOCACIA, "ambos")).toBe("agendamento");
  });

  it("carrinho da própria skin é pedido em qualquer modo", () => {
    for (const modo of ["site", "ambos", "whatsapp"] as const) {
      expect(moduloDoToque(toque({ formulario: true }), LANCHERIA, modo)).toBe("pedido");
    }
  });

  it("sem conversa ligada, o botão de WhatsApp cai na ferramenta do site", () => {
    expect(moduloDoToque(zap, ["agendamento", "tempo"], "ambos")).toBe("agendamento");
    expect(moduloDoToque(toque(), ["agendamento"], "whatsapp")).toBe("agendamento");
  });
});
