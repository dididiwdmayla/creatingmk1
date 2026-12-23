import { describe, expect, it } from "vitest";

import { minutoLocal } from "../agenda";
import { proximoPasso, vagaLiberada } from "../modulos/tempo";
import { aplicarEvento } from "../nucleo";
import { agoraDaSessao } from "../relogio";
import type { EstadoApresentacao, PapelApresentacao } from "../tipos";
import { AGORA, DIA, H, TERCA, evento, sessaoCompleta } from "./apoio";

function fazer(
  estado: EstadoApresentacao,
  autor: PapelApresentacao,
  modulo: string,
  tipo: string,
  dados: Record<string, unknown> = {},
): EstadoApresentacao {
  const r = aplicarEvento(estado, evento(autor, tipo, dados, { modulo }));
  if (!r.ok) throw new Error(r.motivo);
  return r.estado;
}
const avancar = (e: EstadoApresentacao) => fazer(e, "painel", "tempo", "avancar");
const minuto = (e: EstadoApresentacao) =>
  minutoLocal(agoraDaSessao(e, AGORA), e.config.agendamento!.offsetMin);
const agenda = (e: EstadoApresentacao) => e.modulos.agendamento!.lista;
const mensagens = (e: EstadoApresentacao) => e.modulos.conversa!.mensagens;
const tocar = (e: EstadoApresentacao, opcao: number) =>
  fazer(e, "cliente", "conversa", "toque", { mensagem: mensagens(e).at(-1)!.id, opcao });

const INICIO = TERCA + 3 * DIA + 10 * H;
const marcado = (inicio = INICIO, conversa = {}) =>
  fazer(sessaoCompleta({}, conversa), "cliente", "agendamento", "agendar", { item: 0, inicio });

describe("avançar no tempo", () => {
  it("sem horário marcado não há para onde ir, e o cliente não mexe no relógio", () => {
    expect(proximoPasso(sessaoCompleta(), AGORA)).toBeUndefined();
    expect(() => avancar(sessaoCompleta())).toThrow("invalido");
    expect(() => fazer(marcado(), "cliente", "tempo", "avancar")).toThrow("proibido");
  });

  it("um dia antes: o relógio anda e o lembrete chega com três botões", () => {
    const e = avancar(marcado());
    expect(minuto(e)).toBe(INICIO - DIA);
    const lembrete = mensagens(e).at(-1)!;
    expect(lembrete.texto).toMatch(/^Lembrete: Corte, amanhã, 10:00/);
    expect(lembrete.opcoes!.map((o) => o.rotulo)).toEqual(["Confirmar", "Remarcar", "Cancelar"]);
    expect(minutoLocal(lembrete.em, e.config.agendamento!.offsetMin)).toBe(INICIO - DIA);
  });

  it("marcado para daqui a pouco: o lembrete sai pouco antes", () => {
    const e = marcado(TERCA + DIA + 9 * H);
    const passo = proximoPasso(e, AGORA)!;
    expect(passo.passo).toBe("antes");
    expect(minuto(avancar(e))).toBeLessThan(TERCA + DIA + 9 * H);
    expect(mensagens(avancar(e)).at(-1)!.texto).toMatch(/^Lembrete/);
  });

  it("confirmar marca a presença; remarcar oferece outros horários", () => {
    const lembrado = avancar(marcado());
    expect(agenda(tocar(lembrado, 0))[0]).toMatchObject({ presenca: true, inicio: INICIO });
    const opcoes = mensagens(tocar(lembrado, 1)).at(-1)!.opcoes!;
    expect(opcoes.length).toBeGreaterThan(0);
    const remarcado = tocar(tocar(lembrado, 1), 0);
    expect(agenda(remarcado)).toHaveLength(1);
    expect(agenda(remarcado)[0].inicio).not.toBe(INICIO);
  });

  it("cancelar libera a vaga, e o painel a passa para quem espera", () => {
    const cancelado = tocar(avancar(marcado()), 2);
    expect(agenda(cancelado)[0].status).toBe("cancelado");
    const vaga = vagaLiberada(cancelado, agoraDaSessao(cancelado, AGORA))!;
    expect(vaga.inicio).toBe(INICIO);
    expect(() => fazer(cancelado, "cliente", "tempo", "oferecerVaga", { id: vaga.id })).toThrow("proibido");
    const cheio = fazer(cancelado, "painel", "tempo", "oferecerVaga", { id: vaga.id });
    expect(agenda(cheio).at(-1)).toMatchObject({ inicio: INICIO, status: "confirmado", nome: "Paula", exemplo: true });
    expect(vagaLiberada(cheio, agoraDaSessao(cheio, AGORA))).toBeUndefined();
    expect(() => fazer(cheio, "painel", "tempo", "oferecerVaga", { id: vaga.id })).toThrow("invalido");
  });

  it("depois do atendimento: agradece e convida a avaliar; o convite não abre nada", () => {
    const e = avancar(avancar(marcado()));
    expect(minuto(e)).toBeGreaterThan(INICIO);
    const { texto, opcoes } = mensagens(e).at(-1)!;
    expect(texto).toContain("Google");
    expect(texto).not.toMatch(/https?:/);
    expect(opcoes!.map((o) => o.acao)).toEqual([{ t: "avaliar" }]);
    expect(proximoPasso(e, agoraDaSessao(e, AGORA))).toBeUndefined();
  });

  it("advocacia agradece sem pedir avaliação", () => {
    const e = avancar(avancar(marcado(INICIO, { semAvaliacao: true })));
    expect(mensagens(e).at(-1)!.texto).not.toContain("Google");
  });

  it("a hora da sessão vale para tudo: horário que ficou para trás não se marca", () => {
    const e = avancar(marcado());
    expect(() =>
      fazer(e, "cliente", "agendamento", "agendar", { item: 0, inicio: TERCA + DIA + 9 * H }),
    ).toThrow("passou");
  });
});
