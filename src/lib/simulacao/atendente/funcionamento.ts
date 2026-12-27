import { diaDaSemana, diaDe, HORIZONTE_DIAS, MIN_DIA, minutoLocal } from "../agenda";
import { formatarHora } from "../formato";
import type { ConfigAgendamento } from "../modulos/agendamento";

/** Quando o negócio abre e fecha, das mesmas faixas que fazem a agenda. Puro. */

type Relogio = Pick<ConfigAgendamento, "faixas" | "offsetMin" | "excecao">;

export interface Janela {
  /** Minuto local. */
  abre: number;
  fecha: number;
}

/** As janelas que ABREM neste dia do calendário. */
export function janelasDoDia({ faixas, excecao }: Relogio, dia: number): Janela[] {
  if (excecao?.dia === dia) return [{ abre: dia * MIN_DIA + excecao.de, fecha: dia * MIN_DIA + excecao.ate }];
  const semana = diaDaSemana(dia);
  const domingo = (dia - semana) * MIN_DIA;
  return faixas
    .filter((f) => Math.floor(f.de / MIN_DIA) === semana)
    .map((f) => ({ abre: domingo + f.de, fecha: domingo + f.ate }))
    .sort((a, b) => a.abre - b.abre);
}

/** Está aberto agora? Até quando, ou quando abre de novo. */
export function situacaoAgora(
  relogio: Relogio,
  agora: number,
): { aberto: true; ate: number } | { aberto: false; volta?: number } {
  const minuto = minutoLocal(agora, relogio.offsetMin);
  const hoje = diaDe(minuto);
  // Ontem entra na conta: bar que abriu ontem pode só fechar às 2h de hoje.
  for (const { abre, fecha } of [...janelasDoDia(relogio, hoje - 1), ...janelasDoDia(relogio, hoje)]) {
    if (minuto >= abre && minuto < fecha) return { aberto: true, ate: fecha };
  }
  for (let dia = hoje; dia <= hoje + HORIZONTE_DIAS; dia += 1) {
    const proxima = janelasDoDia(relogio, dia).find((j) => j.abre > minuto);
    if (proxima) return { aberto: false, volta: proxima.abre };
  }
  return { aberto: false };
}

export function textoDasJanelas(janelas: readonly Janela[], idioma: string): string {
  return janelas
    .map((j) => `${formatarHora(j.abre, idioma)}–${formatarHora(j.fecha, idioma)}`)
    .join(", ");
}

/** Um domingo qualquer: só serve para escrever o nome dos dias. */
const DOMINGO = 3;

function nomeCurto(semana: number, idioma: string): string {
  const nome = new Intl.DateTimeFormat(idioma, { weekday: "short", timeZone: "UTC" })
    .format((DOMINGO + semana) * MIN_DIA * 60_000)
    .replace(/\.$/, "");
  return nome.charAt(0).toUpperCase() + nome.slice(1);
}

/** A semana de segunda a domingo, juntando dias seguidos iguais. */
export function semanaPorExtenso(
  relogio: Relogio,
  idioma: string,
  fechado: string,
): { dias: string; horas: string }[] {
  const linhas: { de: number; ate: number; horas: string }[] = [];
  for (const semana of [1, 2, 3, 4, 5, 6, 0]) {
    const horas = textoDasJanelas(janelasDoDia(relogio, DOMINGO + semana), idioma) || fechado;
    const ultima = linhas.at(-1);
    if (ultima?.horas === horas) ultima.ate = semana;
    else linhas.push({ de: semana, ate: semana, horas });
  }
  return linhas.map(({ de, ate, horas }) => ({
    dias: de === ate ? nomeCurto(de, idioma) : `${nomeCurto(de, idioma)}–${nomeCurto(ate, idioma)}`,
    horas,
  }));
}
