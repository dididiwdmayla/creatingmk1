import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { AgendaNaSkin } from "@/lib/demos/marcaAgenda";

import { AgendaAVista, comFrase } from "../AgendaAVista";

const ZAP = "https://wa.me/5544999990000?text=Ol%C3%A1!";
const FRASE = "Pode ser na quinta, 8 de janeiro, 14h?";

function agenda(comDias: boolean): AgendaNaSkin {
  return {
    modo: "ambos",
    zap: ["contato.cta"],
    vista: {
      titulo: "Próximos horários",
      outroDia: "Ver outros dias",
      escolher: "Escolher dia e hora",
      dias: comDias ? [{ nome: "Hoje", data: "8 de jan.", horas: [{ minuto: 100, texto: "14:00", rotulo: "Hoje, 14:00", frase: FRASE }] }] : [],
    },
  } as unknown as AgendaNaSkin;
}
const html = (props: Parameters<typeof AgendaAVista>[0]) => renderToStaticMarkup(<AgendaAVista {...props} />);

describe("os horários na página", () => {
  it("cada hora é um link de agendar que serve sem JavaScript", () => {
    const saida = html({ agenda: agenda(true), href: ZAP, slot: "agendamento.cta" });
    expect(saida).toContain('data-ag="agendar"');
    expect(saida).toContain('data-ag-min="100"');
    expect(saida).toContain(encodeURIComponent(FRASE));
  });

  it("traz o caminho para os outros dias só quando a seção não tem o dela", () => {
    expect(html({ agenda: agenda(true), href: ZAP, slot: "agendamento.cta" })).not.toContain("Ver outros dias");
    expect(html({ agenda: agenda(true), href: ZAP, slot: "contato.cta" })).toContain("Ver outros dias");
    expect(html({ agenda: agenda(true), href: ZAP })).toContain("Ver outros dias");
  });

  it("sem horário conhecido, um botão só, e nada quando a seção já tem o seu", () => {
    expect(html({ agenda: agenda(false), href: ZAP, slot: "contato.cta" })).toContain("Escolher dia e hora");
    expect(html({ agenda: agenda(false), href: ZAP, slot: "agendamento.cta" })).toBe("");
  });

  it("sem agenda ou sem contato, nada", () => {
    expect(html({ agenda: undefined, href: ZAP })).toBe("");
    expect(html({ agenda: agenda(true), href: undefined })).toBe("");
  });

  it("o horário entra no fim da mensagem, e o telefone segue como está", () => {
    expect(new URL(comFrase(ZAP, FRASE)).searchParams.get("text")).toBe(`Olá! ${FRASE}`);
    expect(comFrase("tel:+554432221111", FRASE)).toBe("tel:+554432221111");
  });
});
