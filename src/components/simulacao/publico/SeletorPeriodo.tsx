"use client";

import type { MicrocopiaSimulacao } from "@/lib/demos/microcopiaSimulacao";
import { diaDe, DIAS_OFERECIDOS, MIN_DIA, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { PERIODOS, type Periodo } from "@/lib/simulacao/mensagemPublica";

import { EscolherDia } from "../agendamento/SeletorHorario";

/** Até que hora do dia ainda faz sentido pedir cada período. */
const FIM: Record<Periodo, number> = { manha: 11 * 60, tarde: 17 * 60, noite: 20 * 60 };

const periodosDe = (dia: number, minuto: number): Periodo[] =>
  PERIODOS.filter((p) => dia > diaDe(minuto) || minuto % MIN_DIA < FIM[p]);

/** O dia que vale: o escolhido, ou o primeiro em que ainda dá tempo. */
export function diaDoPedido(dia: number | null, agora: number, offsetMin: number): number {
  const minuto = minutoLocal(agora, offsetMin);
  const hoje = diaDe(minuto);
  const primeiro = periodosDe(hoje, minuto).length > 0 ? hoje : hoje + 1;
  return dia === null || dia < primeiro ? primeiro : dia;
}

/**
 * Dia e período, para o comércio que não informou quando abre. Não é uma
 * agenda: é o pedido da pessoa, e a nota diz que a hora se combina depois.
 */
export function SeletorPeriodo({
  agora,
  offsetMin,
  dia,
  periodo,
  aoEscolherDia,
  aoEscolherPeriodo,
  textos,
  idioma,
}: {
  agora: number;
  offsetMin: number;
  dia: number | null;
  periodo: Periodo | undefined;
  aoEscolherDia(dia: number): void;
  aoEscolherPeriodo(periodo: Periodo | undefined): void;
  textos: MicrocopiaSimulacao;
  idioma: string;
}) {
  const f = falasDe(idioma).pub;
  const minuto = minutoLocal(agora, offsetMin);
  const ativo = diaDoPedido(dia, agora, offsetMin);
  const primeiro = diaDoPedido(null, agora, offsetMin);
  const oferecidos = periodosDe(ativo, minuto);
  return (
    <>
      <EscolherDia
        dias={Array.from({ length: DIAS_OFERECIDOS }, (_, i) => primeiro + i)}
        ativo={ativo}
        hoje={diaDe(minuto)}
        aoEscolher={(novo) => {
          aoEscolherDia(novo);
          // Voltou para hoje com a manhã já perdida: escolhe de novo.
          if (periodo && !periodosDe(novo, minuto).includes(periodo)) aoEscolherPeriodo(undefined);
        }}
        textos={textos}
        idioma={idioma}
      />
      <section className="apx-secao" role="group" aria-label={f.periodo}>
        <h3 className="apx-rotulo">{f.periodo}</h3>
        <div className="apx-tres">
          {oferecidos.map((p) => (
            <button
              key={p}
              type="button"
              className="apx-opcao"
              aria-pressed={p === periodo}
              onClick={() => aoEscolherPeriodo(p)}
            >
              {f[p]}
            </button>
          ))}
        </div>
        <p className="apx-det">{f.semHoras}</p>
      </section>
    </>
  );
}
