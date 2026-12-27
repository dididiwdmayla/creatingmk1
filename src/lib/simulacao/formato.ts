import { diaDe, MIN_DIA } from "./agenda";

/**
 * Datas e horas da agenda no idioma da demo. O minuto local já traz o fuso
 * embutido, então tudo é lido em UTC (ver ./agenda.ts).
 */

function formatar(minuto: number, idioma: string, opcoes: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(idioma, { ...opcoes, timeZone: "UTC" }).format(minuto * 60_000);
}

export function formatarHora(minuto: number, idioma: string): string {
  return formatar(minuto, idioma, { hour: "numeric", minute: "2-digit" });
}

/** "8 de janeiro". */
export function diaPorExtenso(minuto: number, idioma: string): string {
  return formatar(minuto, idioma, { day: "numeric", month: "long" });
}

interface Palavras {
  hoje: string;
  amanha: string;
}

function palavraDoDia(dia: number, hoje: number, { hoje: h, amanha }: Palavras): string | undefined {
  return dia === hoje ? h : dia === hoje + 1 ? amanha : undefined;
}

/** A ficha de um dia: "Hoje" ou "qui", e o número. */
export function fichaDoDia(dia: number, hoje: number, idioma: string, palavras: Palavras) {
  return {
    nome:
      palavraDoDia(dia, hoje, palavras) ??
      formatar(dia * MIN_DIA, idioma, { weekday: "short" }).replace(/\.$/, ""),
    numero: formatar(dia * MIN_DIA, idioma, { day: "numeric" }).replace(/\D+/g, ""),
  };
}

/** "Hoje, 8 de janeiro" / "quinta-feira, 8 de janeiro". */
export function formatarDia(dia: number, hoje: number, idioma: string, palavras: Palavras): string {
  const palavra = palavraDoDia(dia, hoje, palavras);
  if (!palavra) return formatar(dia * MIN_DIA, idioma, { weekday: "long", day: "numeric", month: "long" });
  return `${palavra}, ${formatar(dia * MIN_DIA, idioma, { day: "numeric", month: "long" })}`;
}

/** O mesmo, no meio de uma frase: "hoje, 14:30" (só a palavra do dia baixa). */
export function quandoNaFrase(
  minuto: number,
  hoje: number,
  idioma: string,
  palavras: Palavras,
): string {
  const texto = formatarQuando(minuto, hoje, idioma, palavras);
  return palavraDoDia(diaDe(minuto), hoje, palavras) ? texto.charAt(0).toLowerCase() + texto.slice(1) : texto;
}

/** "Hoje, 14:30" / "qui., 8 de jan., 14:30" — cabe numa linha de cartão. */
export function formatarQuando(
  minuto: number,
  hoje: number,
  idioma: string,
  palavras: Palavras,
): string {
  const palavra = palavraDoDia(diaDe(minuto), hoje, palavras);
  const dia = palavra ?? formatar(minuto, idioma, { weekday: "short", day: "numeric", month: "short" });
  return `${dia}, ${formatarHora(minuto, idioma)}`;
}
