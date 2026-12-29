"use client";

import type { MicrocopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { diaDe, diasAbertos, horariosLivres, minutoLocal } from "@/lib/simulacao/agenda";
import { fichaDoDia, formatarDia, formatarHora } from "@/lib/simulacao/formato";
import type { Agendamento, ConfigAgendamento } from "@/lib/simulacao/modulos/agendamento";

/**
 * Dia e hora, na folha do cliente e no "remarcar" do painel. Só existe o que
 * está livre AGORA: horário tomado no outro celular some daqui sozinho.
 */
export function SeletorHorario({
  config,
  lista,
  agora,
  dia,
  hora,
  filtro,
  sem,
  aoEscolherDia,
  aoEscolherHora,
  textos,
  idioma,
}: {
  config: ConfigAgendamento;
  lista: readonly Agendamento[];
  agora: number;
  /** `null` = o primeiro dia aberto. */
  dia: number | null;
  hora: number | null;
  filtro?: { pedido?: number; ignorar?: string };
  /** Um horário que não se oferece (o atual, ao remarcar). */
  sem?: number;
  aoEscolherDia(dia: number): void;
  aoEscolherHora(hora: number): void;
  textos: MicrocopiaSimulacao;
  idioma: string;
}) {
  const dias = diasAbertos(config, agora);
  const ativo = diaAtivo(dias, dia);
  const hoje = diaDe(minutoLocal(agora, config.offsetMin));
  const livres =
    ativo === undefined
      ? []
      : horariosLivres(config, lista, ativo, agora, filtro).filter((h) => h !== sem);

  return (
    <>
      <EscolherDia dias={dias} ativo={ativo} hoje={hoje} aoEscolher={aoEscolherDia} textos={textos} idioma={idioma} />
      <section className="apx-secao" role="group" aria-label={textos.hora}>
        <h3 className="apx-rotulo">{textos.hora}</h3>
        {livres.length === 0 ? (
          <p className="apx-nota">{textos.semHorarios}</p>
        ) : (
          <div className="apx-horas">
            {livres.map((h) => (
              <button
                key={h}
                type="button"
                className="apx-hora"
                aria-pressed={h === hora}
                onClick={() => aoEscolherHora(h)}
              >
                {formatarHora(h, idioma)}
              </button>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

/** O dia mostrado: o escolhido enquanto ele estiver aberto, senão o primeiro. */
export function diaAtivo(dias: readonly number[], escolhido: number | null): number | undefined {
  return escolhido !== null && dias.includes(escolhido) ? escolhido : dias[0];
}

/** A fila de dias, igual onde se escolhe hora e onde só se escolhe o período. */
export function EscolherDia({
  dias,
  ativo,
  hoje,
  aoEscolher,
  textos,
  idioma,
}: {
  dias: readonly number[];
  ativo: number | undefined;
  hoje: number;
  aoEscolher(dia: number): void;
  textos: MicrocopiaSimulacao;
  idioma: string;
}) {
  return (
    <section className="apx-secao" role="group" aria-label={textos.dia}>
      <h3 className="apx-rotulo">{textos.dia}</h3>
      <div className="apx-trilho">
        {dias.map((d) => {
          const { nome, numero } = fichaDoDia(d, hoje, idioma, textos);
          return (
            <button
              key={d}
              type="button"
              className="apx-dia"
              aria-pressed={d === ativo}
              aria-label={formatarDia(d, hoje, idioma, textos)}
              onClick={() => aoEscolher(d)}
            >
              <span>{nome}</span>
              <b>{numero}</b>
            </button>
          );
        })}
      </div>
    </section>
  );
}
