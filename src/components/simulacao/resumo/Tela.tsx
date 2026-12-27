"use client";

import { falasDe } from "@/lib/simulacao/falas";
import { fraseDoDono } from "@/lib/simulacao/mudancas";
import { duracaoEmTexto, resumoDaSessao } from "@/lib/simulacao/resumo";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

import { useCanal, type Ambientacao } from "../comum";
import { emDinheiro } from "../pagamento/pecas";

/** "Ver o que aconteceu": a última tela da conversa. */
export function TelaResumo({ canal, ambientacao }: { canal: CanalSimulacao; ambientacao: Ambientacao }) {
  const { estado } = useCanal(canal);
  const { res, frases } = falasDe(ambientacao.idioma);
  const r = resumoDaSessao(estado);
  if (r.vistos.length === 0) return <p className="apx-nota">{res.vazio}</p>;

  const doDono = fraseDoDono(estado.uso?.dono, ambientacao.idioma);
  const numeros = [
    [res.agendamentos, r.agendamentos],
    [res.pedidos, r.pedidos],
    [res.propostas, r.propostas],
    [res.orcamentos, r.orcamentos],
    [res.fichas, r.fichas],
    [res.semDigitar, r.semDigitar],
    [res.valor, r.valorCent && estado.config.site ? emDinheiro(r.valorCent, estado.config.site) : 0],
  ].filter(([, valor]) => valor);

  return (
    <>
      <p className="apx-tempo-total">
        <b>{duracaoEmTexto(r.duracaoMs)}</b>
        <span>{res.em}</span>
      </p>
      {numeros.length > 0 && (
        <dl className="apx-contas">
          {numeros.map(([rotulo, valor]) => (
            <div key={rotulo}>
              <dt>{rotulo}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      )}
      {doDono && <p className="apx-do-dono">{doDono}</p>}
      <section aria-label={res.vistos}>
        <h2 className="apx-rotulo">{res.vistos}</h2>
        <ul className="apx-vistos">
          {r.vistos.map((id) => {
            const rotulo = ambientacao.rotulos?.[id];
            return (
              <li key={id}>
                <p>{frases[id]}</p>
                <span data-rotulo={rotulo}>{rotulo ? res[rotulo] : res.combinar}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
