import { mudancasDeLua, type Fase } from "./lua";

/** Dia civil, sem hora nem fuso: "2026-12-23". */
export type DiaIso = string;

/** Fuso em que o servidor escreve a folha; no navegador vale o do cliente. */
export const FUSO_DA_FOLHA = "America/Sao_Paulo";

export function diaCivil(instante: Date, fuso?: string): DiaIso {
  // en-CA escreve AAAA-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: fuso, year: "numeric", month: "2-digit", day: "2-digit" }).format(instante);
}

/** Meio-dia UTC: formatado em UTC, nunca escorrega de dia. */
export const dataDe = (dia: DiaIso) => new Date(`${dia}T12:00:00Z`);
const somar = (dia: DiaIso, n: number): DiaIso => new Date(dataDe(dia).getTime() + n * 86_400_000).toISOString().slice(0, 10);

const COMECA_NA_SEGUNDA = /^(de|fr|it|nl)/i;

/** Primeiro dia da semana do idioma: 0 = domingo, 1 = segunda. */
export const inicioDaSemana = (idioma: string) => (COMECA_NA_SEGUNDA.test(idioma) ? 1 : 0);

export interface CelulaDoMes {
  dia: DiaIso;
  numero: number;
  doMes: boolean;
  domingo: boolean;
  passado: boolean;
  hoje: boolean;
  lua?: Fase;
}

/** Sempre seis semanas: a folha não muda de altura entre um mês e outro. */
export function folhaDoMes(hoje: DiaIso, idioma: string, fuso?: string): CelulaDoMes[] {
  const primeiro = `${hoje.slice(0, 8)}01`;
  const recuo = (dataDe(primeiro).getUTCDay() - inicioDaSemana(idioma) + 7) % 7;
  const inicio = somar(primeiro, -recuo);
  const luas = new Map(
    mudancasDeLua(dataDe(somar(inicio, -1)), dataDe(somar(inicio, 43))).map((m) => [diaCivil(m.instante, fuso), m.fase]),
  );
  return Array.from({ length: 42 }, (_, i) => {
    const dia = somar(inicio, i);
    return {
      dia,
      numero: Number(dia.slice(8)),
      doMes: dia.slice(0, 7) === hoje.slice(0, 7),
      domingo: dataDe(dia).getUTCDay() === 0,
      passado: dia < hoje,
      hoje: dia === hoje,
      lua: luas.get(dia),
    };
  });
}

/** Para cada fase: a data dela (a que está valendo, ou a próxima) e qual vale hoje. */
export function luaDeHoje(hoje: DiaIso, fuso?: string): { atual: Fase; datas: Record<Fase, DiaIso> } {
  const mudancas = mudancasDeLua(dataDe(somar(hoje, -10)), dataDe(somar(hoje, 40))).map((m) => ({
    fase: m.fase,
    dia: diaCivil(m.instante, fuso),
  }));
  const valendo = mudancas.filter((m) => m.dia <= hoje).at(-1)!;
  const datas = {} as Record<Fase, DiaIso>;
  for (const m of [valendo, ...mudancas.filter((m) => m.dia > hoje)]) datas[m.fase] ??= m.dia;
  return { atual: valendo.fase, datas };
}
