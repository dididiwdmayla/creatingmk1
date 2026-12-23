import { describe, expect, it } from "vitest";

import { FALAS_POR_RAIZ } from "../falas";
import { cobrancaAberta, PROCESSAMENTO_MS, situacaoCobranca, VALIDADE_COBRANCA_MS } from "../modulos/pagamento";
import { aplicarEvento } from "../nucleo";
import { padraoDoNicho } from "../nichos";
import type { EstadoApresentacao, PapelApresentacao } from "../tipos";
import { AGORA, evento, sessaoCompleta } from "./apoio";

/** Aplica e devolve o estado; recusa vira erro com o motivo. */
function fazer(
  estado: EstadoApresentacao,
  autor: PapelApresentacao,
  modulo: string,
  tipo: string,
  dados: Record<string, unknown>,
  em = AGORA,
) {
  const e = evento(autor, tipo, dados, { modulo, em });
  const r = aplicarEvento(estado, e);
  if (!r.ok) throw new Error(r.motivo);
  return { estado: r.estado, id: e.id };
}
const DIA = 24 * 60;
/** Quarta da semana seguinte, 10h: sempre dentro do expediente do apoio. */
function marcado(item = 0) {
  const base = sessaoCompleta();
  const hoje = Math.floor((AGORA / 60_000 - 180) / DIA);
  for (let dia = hoje + 1; ; dia += 1) {
    const e = evento("cliente", "agendar", { item, inicio: dia * DIA + 10 * 60 });
    const r = aplicarEvento(base, e);
    if (r.ok) return { estado: r.estado, agendamento: e.id };
  }
}
function cobrado(extra: Record<string, unknown> = {}) {
  const { estado, agendamento } = marcado();
  const r = fazer(estado, "cliente", "pagamento", "cobrar", { agendamento, tipo: "sinal", metodo: "pix", ...extra });
  return { estado: r.estado, id: r.id, agendamento };
}
const horario = (estado: EstadoApresentacao, id: string) => estado.modulos.agendamento!.lista.find((a) => a.id === id)!;

describe("pagamento de demonstração", () => {
  it("sinal é a porcentagem do preço; aprovado garante o horário e avisa na conversa", () => {
    const { estado, id, agendamento } = cobrado();
    const [c] = estado.modulos.pagamento!.cobrancas;
    expect(c.valorCent).toBe(Math.round(estado.config.agendamento!.itens[0].valorCent! * 0.3));
    expect(cobrancaAberta(estado, AGORA)).toBe(true);
    const pago = fazer(estado, "cliente", "pagamento", "pagar", { id }).estado;
    expect(horario(pago, agendamento).status).toBe("aguardando");
    const fim = fazer(pago, "painel", "pagamento", "concluir", { id }, AGORA + PROCESSAMENTO_MS).estado;
    expect(horario(fim, agendamento).status).toBe("confirmado");
    expect(fim.modulos.conversa!.mensagens.at(-1)!.texto).toContain("Sinal recebido");
    expect(cobrancaAberta(fim, AGORA)).toBe(false);
    // Pago uma vez, não se cobra de novo.
    expect(() =>
      fazer(fim, "cliente", "pagamento", "cobrar", { agendamento, tipo: "total", metodo: "pix" }),
    ).toThrow("invalido");
  });

  it("vence sozinho, e o vencido não paga; tentar de novo troca a cobrança", () => {
    const { estado, id, agendamento } = cobrado();
    const depois = AGORA + VALIDADE_COBRANCA_MS;
    expect(situacaoCobranca(estado.modulos.pagamento!.cobrancas[0], depois)).toBe("vencido");
    expect(() => fazer(estado, "cliente", "pagamento", "pagar", { id }, depois)).toThrow("passou");
    const nova = fazer(estado, "cliente", "pagamento", "cobrar", { agendamento, tipo: "total", metodo: "cartao" }, depois);
    expect(nova.estado.modulos.pagamento!.cobrancas.map((c) => c.id)).toEqual([nova.id]);
  });

  it("recusar é só do painel, e o horário continua lá", () => {
    const { estado, id, agendamento } = cobrado();
    expect(() => fazer(estado, "cliente", "pagamento", "recusar", { id })).toThrow("proibido");
    const r = fazer(estado, "painel", "pagamento", "recusar", { id }).estado;
    expect(r.modulos.pagamento!.cobrancas[0].status).toBe("recusado");
    expect(horario(r, agendamento).status).toBe("aguardando");
    expect(() => fazer(r, "cliente", "pagamento", "pagar", { id })).toThrow("invalido");
  });

  it("sem preço, de exemplo ou com dado a mais: não há cobrança", () => {
    const semPreco = marcado(sessaoCompleta().config.agendamento!.itens.findIndex((i) => !i.valorCent));
    for (const [estado, dados] of [
      [semPreco.estado, { agendamento: semPreco.agendamento }],
      [cobrado().estado, { agendamento: "naoexiste000" }],
      [cobrado().estado, { valorCent: 1 }],
      [cobrado().estado, { metodo: "boleto" }],
    ] as const) {
      const alvo = estado.modulos.agendamento!.lista[0].id;
      expect(() =>
        fazer(estado, "cliente", "pagamento", "cobrar", { ...{ agendamento: alvo, tipo: "sinal", metodo: "pix" }, ...dados }),
      ).toThrow("invalido");
    }
  });

  it("advocacia não oferece pagamento, nem ligado à força", () => {
    expect(padraoDoNicho("advocacia")).toMatchObject({ proibidos: ["pagamento"] });
    expect(padraoDoNicho("advocacia").modulos).not.toContain("pagamento");
    expect(padraoDoNicho("barbearia").modulos).toContain("pagamento");
  });

  it("nenhum texto parece código Pix, e o aviso existe em todas as línguas", () => {
    const avisos = new Set<string>();
    for (const falas of Object.values(FALAS_POR_RAIZ)) {
      avisos.add(falas.pag.aviso);
      expect(falas.pag.aviso.length).toBeGreaterThan(15);
      for (const t of Object.values(falas.pag)) {
        // O BR Code começa em 000201 e carrega br.gov.bcb.pix.
        expect(t).not.toMatch(/000201|bcb\.pix|copia e cola|copy and paste|[A-Za-z0-9]{25,}/i);
      }
    }
    expect(avisos.size).toBe(Object.keys(FALAS_POR_RAIZ).length);
  });
});
