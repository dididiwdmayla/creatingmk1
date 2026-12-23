import { describe, expect, it } from "vitest";

import {
  agendaDeExemplo,
  diaDaSemana,
  diaDe,
  diasAbertos,
  horariosDoDia,
  horariosLivres,
} from "../agenda";
import { faixasDoFuncionamento, faixasDoLead } from "../config";
import { AGORA, DIA, H, TERCA, config } from "./apoio";

const agenda = (extra = {}) => config(extra).agendamento!;
const hoje = TERCA / DIA;

describe("agenda", () => {
  it("o dia da semana bate com o calendário", () => {
    expect(diaDaSemana(diaDe(TERCA))).toBe(2);
    expect(diaDaSemana(0)).toBe(4);
  });

  it("a grade vai da abertura até o último que cabe inteiro", () => {
    const h = horariosDoDia(agenda(), hoje);
    expect(h[0]).toBe(TERCA + 9 * H);
    expect(h.at(-1)).toBe(TERCA + 17 * H);
    expect(horariosDoDia(agenda({ duracaoMin: 45 }), hoje).at(-1)).toBe(TERCA + 17 * H + 15);
  });

  it("dia fechado não tem horário e não aparece entre os dias", () => {
    const domingo = hoje + 5;
    expect(diaDaSemana(domingo)).toBe(0);
    expect(horariosDoDia(agenda(), domingo)).toEqual([]);
    expect(diasAbertos(agenda(), AGORA)).not.toContain(domingo);
    expect(diasAbertos(agenda(), AGORA)[0]).toBe(hoje);
  });

  it("só oferece o que ainda vem", () => {
    // São 10h: o das 10h já começou.
    expect(horariosLivres(agenda(), [], hoje, AGORA)[0]).toBe(TERCA + 11 * H);
  });

  it("intervalo de almoço: duas faixas no mesmo dia", () => {
    const f = (horaAbre: number, horaFecha: number) => ({
      diaAbre: 2, horaAbre, minAbre: 0, diaFecha: 2, horaFecha, minFecha: 0,
    });
    const h = horariosDoDia(agenda({ faixas: faixasDoLead([f(9, 12), f(13, 18)]) }), hoje);
    expect(h).not.toContain(TERCA + 12 * H);
    expect(h).toContain(TERCA + 13 * H);
  });

  it("casa que fecha de madrugada: o horário aparece no dia do calendário em que cai", () => {
    const faixas = faixasDoFuncionamento({ dias: [6], abre: "22:00", fecha: "02:00" });
    const sabado = hoje + 4;
    const domingo = sabado + 1;
    expect(horariosDoDia(agenda({ faixas }), sabado)).toEqual([
      sabado * DIA + 22 * H,
      sabado * DIA + 23 * H,
    ]);
    // Cruza a virada da semana também.
    expect(horariosDoDia(agenda({ faixas }), domingo)).toEqual([domingo * DIA, domingo * DIA + H]);
  });

  it("aberto 24 horas (uma faixa só, sem fechamento) dá a grade cheia todo dia", () => {
    const faixas = faixasDoLead([
      { diaAbre: 0, horaAbre: 0, minAbre: 0, diaFecha: 0, horaFecha: 0, minFecha: 0 },
    ]);
    for (let d = hoje; d < hoje + 7; d += 1) {
      expect(horariosDoDia(agenda({ faixas }), d)).toHaveLength(24);
    }
  });

  it("os exemplos vêm marcados, dentro da grade, e sobra a maior parte do dia", () => {
    const c = agenda({ duracaoMin: 30, profissionais: ["Ana", "Beto"] });
    const exemplos = agendaDeExemplo(c, AGORA, "sessao-1");
    expect(exemplos.length).toBeGreaterThan(4);
    for (const e of exemplos) {
      expect(e.exemplo).toBe(true);
      expect(horariosDoDia(c, diaDe(e.inicio))).toContain(e.inicio);
    }
    for (const dia of diasAbertos(c, AGORA)) {
      const todos = horariosLivres(c, [], dia, AGORA).length;
      expect(horariosLivres(c, exemplos, dia, AGORA).length).toBeGreaterThanOrEqual(todos * (2 / 3));
    }
    // Mesma sessão, mesma agenda; outra sessão, outra.
    expect(agendaDeExemplo(c, AGORA, "sessao-1")).toEqual(exemplos);
    expect(agendaDeExemplo(c, AGORA, "sessao-2")).not.toEqual(exemplos);
  });
});
