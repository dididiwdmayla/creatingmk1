import { describe, expect, it } from "vitest";

import { minutoLocal } from "../agenda";
import { resolvidoSemNinguem, type EstadoConversa } from "../modulos/conversa";
import { aplicarEvento } from "../nucleo";
import type { EstadoApresentacao, EventoSimulacao, PapelApresentacao } from "../tipos";
import { AGORA, DIA, H, TERCA, evento, sessaoCompleta } from "./apoio";

function passo(
  estado: EstadoApresentacao,
  autor: PapelApresentacao,
  tipo: string,
  dados: Record<string, unknown> = {},
  extra: Partial<EventoSimulacao> = {},
): EstadoApresentacao {
  const r = aplicarEvento(estado, evento(autor, tipo, dados, { modulo: "conversa", ...extra }));
  if (!r.ok) throw new Error(`${tipo}: ${r.motivo}`);
  return r.estado;
}
const recusado = (
  estado: EstadoApresentacao,
  autor: PapelApresentacao,
  tipo: string,
  dados: Record<string, unknown> = {},
) => {
  const r = aplicarEvento(estado, evento(autor, tipo, dados, { modulo: "conversa" }));
  return r.ok ? undefined : r.motivo;
};

const conversa = (e: EstadoApresentacao) => e.modulos.conversa as EstadoConversa;
const ultima = (e: EstadoApresentacao) => conversa(e).mensagens.at(-1)!;
const agenda = (e: EstadoApresentacao) => e.modulos.agendamento!.lista;
const tocar = (e: EstadoApresentacao, opcao: number) =>
  passo(e, "cliente", "toque", { mensagem: ultima(e).id, opcao });

describe("agendar pela conversa", () => {
  it("pergunta, três horários, serviço, e o horário entra na agenda", () => {
    let e = passo(sessaoCompleta(), "cliente", "texto", { texto: "tem horário amanhã?" });
    expect(ultima(e).opcoes).toHaveLength(3);
    expect(ultima(e).atraso).toBeGreaterThanOrEqual(600);
    expect(ultima(e).atraso).toBeLessThanOrEqual(1_500);
    e = tocar(e, 0);
    expect(ultima(e).texto).toMatch(/^Certo, amanhã, 9:00\. O que você quer agendar/);
    expect(agenda(e)).toHaveLength(0);
    e = tocar(e, 0);
    expect(agenda(e)).toHaveLength(1);
    expect(agenda(e)[0]).toMatchObject({ item: 0, inicio: TERCA + DIA + 9 * H, status: "aguardando" });
    expect(ultima(e).texto).toMatch(/Pronto, está agendado: Corte, amanhã, 9:00/);
    expect(ultima(e).opcoes?.[0]).toMatchObject({ rotulo: "Pagar sinal de R$\u00a013,50", acao: { t: "pagar" } });
    expect(resolvidoSemNinguem(conversa(e))).toBe(true);
  });

  it("gera o mesmo registro que a folha", () => {
    const inicio = TERCA + DIA + 9 * H;
    let pelaConversa = passo(sessaoCompleta(), "cliente", "texto", { texto: "corte amanhã às 9h" });
    const mensagem = ultima(pelaConversa).id;
    expect(ultima(pelaConversa).opcoes?.[0].acao).toMatchObject({ t: "horario", inicio, item: 0 });
    const id = "mesmoevento0001";
    pelaConversa = passo(pelaConversa, "cliente", "toque", { mensagem, opcao: 0 }, { id });
    const pelaFolha = passo(sessaoCompleta(), "cliente", "agendar", { item: 0, inicio }, { id, modulo: "agendamento" });
    expect(agenda(pelaConversa)).toEqual(agenda(pelaFolha));
  });

  it("disputa os mesmos horários da folha: quem chega depois recebe outros três", () => {
    let e = passo(sessaoCompleta(), "cliente", "texto", { texto: "corte amanhã às 9h" });
    const oferta = ultima(e).id;
    e = passo(e, "cliente", "agendar", { item: 1, inicio: TERCA + DIA + 9 * H }, { modulo: "agendamento" });
    e = passo(e, "cliente", "toque", { mensagem: oferta, opcao: 0 });
    expect(agenda(e)).toHaveLength(1);
    expect(ultima(e).texto).toMatch(/acabou de ser preenchido/);
    expect(ultima(e).opcoes).toHaveLength(3);
    // E o contrário: o que a conversa marcou, a folha não toma.
    e = tocar(e, 0);
    const marcado = agenda(e)[1].inicio;
    const r = aplicarEvento(e, evento("cliente", "agendar", { item: 0, inicio: marcado }));
    expect(r).toEqual({ ok: false, motivo: "ocupado" });
  });

  it("o número da opção e o texto do botão valem como toque", () => {
    let e = passo(sessaoCompleta(), "cliente", "texto", { texto: "barba amanha" });
    const { rotulo } = ultima(e).opcoes![1];
    const porNumero = passo(e, "cliente", "texto", { texto: "2" });
    const porTexto = passo(e, "cliente", "texto", { texto: rotulo.toUpperCase() });
    expect(agenda(porNumero)[0].inicio).toBe(agenda(porTexto)[0].inicio);
    e = passo(e, "cliente", "texto", { texto: "pode ser as 9" });
    expect(agenda(e)[0]).toMatchObject({ item: 1, inicio: TERCA + DIA + 9 * H });
  });

  it("diz o serviço por texto depois de escolher o horário", () => {
    let e = tocar(passo(sessaoCompleta(), "cliente", "texto", { texto: "tem horario amanha" }), 0);
    e = passo(e, "cliente", "texto", { texto: "barba" });
    expect(agenda(e)[0].item).toBe(1);
  });

  it("remarca e cancela o próprio horário", () => {
    let e = tocar(passo(sessaoCompleta(), "cliente", "texto", { texto: "corte amanhã às 9h" }), 0);
    e = passo(e, "cliente", "texto", { texto: "preciso mudar o horario pra sexta" });
    expect(ultima(e).texto).toMatch(/^Sexta-feira/);
    e = tocar(e, 0);
    expect(agenda(e)[0]).toMatchObject({ status: "remarcado", antes: TERCA + DIA + 9 * H });
    e = passo(e, "cliente", "texto", { texto: "quero desmarcar" });
    expect(agenda(e)[0].status).toBe("cancelado");
    expect(ultima(e).texto).toMatch(/foi liberado/);
  });

  it("o que o painel decide volta como mensagem", () => {
    let e = tocar(passo(sessaoCompleta(), "cliente", "texto", { texto: "corte amanhã às 9h" }), 0);
    const { id } = agenda(e)[0];
    e = passo(e, "painel", "confirmar", { id }, { modulo: "agendamento" });
    expect(ultima(e).texto).toMatch(/^Confirmado: Corte, amanhã, 9:00/);
    e = passo(e, "painel", "recusar", { id }, { modulo: "agendamento" });
    expect(ultima(e).opcoes).toHaveLength(3);
    // Marcado pela folha não vira mensagem: a folha já mostra.
    let f = passo(sessaoCompleta(), "cliente", "agendar", { item: 0, inicio: TERCA + DIA + 9 * H }, { modulo: "agendamento" });
    f = passo(f, "painel", "confirmar", { id: agenda(f)[0].id }, { modulo: "agendamento" });
    expect(conversa(f).mensagens).toHaveLength(0);
  });
});

describe("uma pessoa entra", () => {
  it("não entendeu: chama, e o painel fica sabendo", () => {
    const e = passo(sessaoCompleta(), "cliente", "texto", { texto: "meu cachorro sumiu" });
    expect(ultima(e).texto).toBe("Vou chamar alguém da equipe.");
    expect(conversa(e).chamou).toBe(true);
    expect(resolvidoSemNinguem(conversa(e))).toBe(false);
  });

  it("quem digita no painel cala o automático, até devolver", () => {
    let e = passo(sessaoCompleta(), "cliente", "texto", { texto: "onde fica?" });
    e = passo(e, "painel", "texto", { texto: "Oi! Pode vir que eu te espero." });
    expect(conversa(e).modo).toBe("pessoa");
    const antes = conversa(e).mensagens.length;
    e = passo(e, "cliente", "texto", { texto: "quanto é o corte" });
    expect(conversa(e).mensagens).toHaveLength(antes + 1);
    e = passo(e, "painel", "devolver");
    e = passo(e, "cliente", "texto", { texto: "quanto é o corte" });
    expect(ultima(e)).toMatchObject({ de: "auto" });
    expect(resolvidoSemNinguem(conversa(e))).toBe(false);
  });
});

describe("o que entra e o que não entra", () => {
  it("texto: limpa controle, guarda a quebra de linha e corta em mil", () => {
    const e = passo(sessaoCompleta(), "cliente", "texto", { texto: `oi\u202e\u0007\n\n\n\ntudo bem${"a".repeat(3_000)}` });
    const { texto } = conversa(e).mensagens[0];
    expect(texto).toMatch(/^oi {2}\n\ntudo bem/);
    expect(texto!.length).toBeLessThanOrEqual(1_000);
    expect(recusado(sessaoCompleta(), "cliente", "texto", { texto: "  \n " })).toBe("invalido");
    expect(recusado(sessaoCompleta(), "cliente", "texto", { texto: "oi", acao: "cancelar" })).toBe("invalido");
  });

  it("toque só vale no que foi oferecido", () => {
    const e = passo(sessaoCompleta(), "cliente", "texto", { texto: "tem horario amanha" });
    for (const opcao of [3, -1, "0", 0.5, undefined]) {
      expect(recusado(e, "cliente", "toque", { mensagem: ultima(e).id, opcao })).toBe("invalido");
    }
    expect(recusado(e, "cliente", "toque", { mensagem: "outra", opcao: 0 })).toBe("invalido");
    expect(recusado(e, "painel", "toque", { mensagem: ultima(e).id, opcao: 0 })).toBe("proibido");
  });

  it("anexo: só id, tipo e até 15 segundos; no automático, chama alguém", () => {
    const arquivo = "arquivo00000001";
    const e = passo(sessaoCompleta(), "cliente", "anexo", { tipo: "audio", arquivo, segundos: 15 });
    expect(conversa(e).chamou).toBe(true);
    for (const ruim of [
      { tipo: "audio", arquivo, segundos: 16 },
      { tipo: "audio", arquivo },
      { tipo: "video", arquivo },
      { tipo: "foto", arquivo: "https://fora.com/a.png" },
    ]) {
      expect(recusado(sessaoCompleta(), "cliente", "anexo", ruim)).toBe("invalido");
    }
  });

  it("reage e desfaz; cartão e localização só do painel, com o que a demo tem", () => {
    let e = passo(sessaoCompleta(), "cliente", "texto", { texto: "oi" });
    const mensagem = ultima(e).id;
    e = passo(e, "cliente", "reagir", { mensagem, emoji: "👍" });
    expect(ultima(e).reacoes).toEqual({ cliente: "👍" });
    e = passo(e, "cliente", "reagir", { mensagem, emoji: "👍" });
    expect(ultima(e).reacoes).toEqual({});
    expect(recusado(e, "cliente", "reagir", { mensagem, emoji: "<b>" })).toBe("invalido");
    e = passo(e, "painel", "cartao", { item: 2 });
    expect(ultima(e).servico).toBe(2);
    expect(recusado(e, "painel", "cartao", { item: 99 })).toBe("invalido");
    expect(recusado(e, "cliente", "localizacao")).toBe("proibido");
    expect(recusado(sessaoCompleta({}, { endereco: undefined }), "painel", "localizacao")).toBe("invalido");
  });

  it("carimba a hora da sessão e o número que serve para o recibo", () => {
    const e = passo(sessaoCompleta(), "cliente", "texto", { texto: "oi" });
    expect(conversa(e).mensagens.every((m) => m.seq === 1 && m.em === AGORA)).toBe(true);
    expect(minutoLocal(AGORA, -180)).toBe(TERCA + 10 * H);
  });
});
