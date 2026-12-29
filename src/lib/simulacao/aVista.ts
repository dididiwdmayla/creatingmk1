import type { AgendaAVista, DiaAVista } from "@/lib/demos/marcaAgenda";

import { diaDe, diasAbertos, horariosLivres, MIN_DIA, minutoLocal } from "./agenda";
import { falasDe } from "./falas";
import { formatarHora, formatarQuando } from "./formato";
import { quandoNaMensagem } from "./mensagemPublica";
import type { Agendamento, ConfigAgendamento } from "./modulos/agendamento";
import { preencher } from "./texto";

/**
 * A AGENDA À VISTA: os próximos horários livres, escritos na página pelo
 * servidor. Três dias, dois horários em cada um. Fechado hoje, começa no
 * próximo dia aberto.
 */

const DIAS = 3;

const diaCurto = (dia: number, idioma: string, opcoes: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(idioma, { ...opcoes, timeZone: "UTC" }).format(dia * MIN_DIA * 60_000);

/** O primeiro livre e um do meio do que sobra: quem não pode cedo também se acha. */
function doisDoDia(livres: readonly number[]): readonly number[] {
  return livres.length < 3 ? livres : [livres[0], livres[Math.ceil(livres.length / 2)]];
}

export function montarVista({
  config,
  lista = [],
  horas,
  idioma,
  palavras,
  agora,
}: {
  config: ConfigAgendamento;
  lista?: readonly Agendamento[];
  /** Sabemos quando abre, e em que fuso? Sem isso não se mostra vaga nenhuma. */
  horas: boolean;
  idioma: string;
  palavras: { hoje: string; amanha: string };
  agora: number;
}): AgendaAVista {
  const f = falasDe(idioma).pub;
  const hoje = diaDe(minutoLocal(agora, config.offsetMin));
  const dias: DiaAVista[] = [];
  for (const dia of horas ? diasAbertos(config, agora) : []) {
    const livres = doisDoDia(horariosLivres(config, lista, dia, agora));
    if (livres.length === 0) continue;
    const semana = diaCurto(dia, idioma, { weekday: "long" }).replace(/-feira$/, "");
    dias.push({
      nome: dia === hoje ? palavras.hoje : dia === hoje + 1 ? palavras.amanha : semana.charAt(0).toUpperCase() + semana.slice(1),
      data: diaCurto(dia, idioma, { day: "numeric", month: "short" }),
      horas: livres.map((minuto) => ({
        minuto,
        texto: formatarHora(minuto, idioma),
        rotulo: formatarQuando(minuto, hoje, idioma, palavras),
        frase: preencher(f.mPode, { quando: quandoNaMensagem({ minuto }, idioma) }),
      })),
    });
    if (dias.length === DIAS) break;
  }
  return { dias, titulo: f.proximos, outroDia: f.outroDia, escolher: f.verHorarios };
}

/** Os minutos à vista, para a camada saber o que esconder. */
export const minutosDaVista = (vista: AgendaAVista | undefined): number[] =>
  (vista?.dias ?? []).flatMap((d) => d.horas.map((h) => h.minuto));

/** Os que já não dá para marcar: passaram, ou alguém tomou. */
export function foraDaVista(
  minutos: readonly number[],
  config: ConfigAgendamento,
  lista: readonly Agendamento[],
  agora: number,
): number[] {
  return minutos.filter((m) => !horariosLivres(config, lista, diaDe(m), agora).includes(m));
}
