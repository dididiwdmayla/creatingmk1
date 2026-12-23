import { faixasDoFuncionamento } from "../config";
import type { ConfigAgendamento } from "../modulos/agendamento";
import { iniciarEstado } from "../nucleo";
import type { ConfigSessao, EstadoApresentacao, EventoSimulacao, PapelApresentacao } from "../tipos";

/** Terça, 6 de janeiro de 2026, 10h em Brasília (13h UTC). */
export const AGORA = Date.UTC(2026, 0, 6, 13, 0);
/** Minuto local de meia-noite daquela terça. */
export const TERCA = Date.UTC(2026, 0, 6) / 60_000;
export const H = 60;
export const DIA = 1_440;

export function config(extra: Partial<ConfigAgendamento> = {}): ConfigSessao {
  return {
    modulos: ["agendamento"],
    agendamento: {
      vocabulario: "horario",
      itens: [{ nome: "Corte" }, { nome: "Barba" }, { nome: "Corte + barba" }],
      profissionais: [],
      duracaoMin: 60,
      faixas: faixasDoFuncionamento({ dias: [1, 2, 3, 4, 5, 6], abre: "09:00", fecha: "18:00" }),
      offsetMin: -180,
      cliente: "Cliente teste",
      ...extra,
    },
  };
}

/** Sessão recém-aberta com a agenda LIMPA — os exemplos têm teste próprio. */
export function sessao(extra: Partial<ConfigAgendamento> = {}): EstadoApresentacao {
  const estado = iniciarEstado(config(extra), {
    agora: AGORA,
    expiraEm: AGORA + 12 * 60 * 60_000,
    semente: "teste",
  });
  return { ...estado, modulos: { agendamento: { lista: [] } } };
}

let contador = 0;
export function evento(
  autor: PapelApresentacao,
  tipo: string,
  dados: Record<string, unknown>,
  extra: Partial<EventoSimulacao> = {},
): EventoSimulacao {
  contador += 1;
  return {
    id: `evento${String(contador).padStart(8, "0")}`,
    modulo: "agendamento",
    tipo,
    dados,
    autor,
    em: AGORA,
    ...extra,
  };
}
