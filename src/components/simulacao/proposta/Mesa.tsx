"use client";

import { useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import { limitesDaProposta, naMesa, vezDe, type Negociacao } from "@/lib/simulacao/modulos/proposta";
import { preencher } from "@/lib/simulacao/texto";
import type { PapelApresentacao } from "@/lib/simulacao/tipos";

import { textoDaRecusa, useCanal, type Ambientacao } from "../comum";
import { emDinheiroRedondo, EscolherValor } from "../EscolherValor";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

/** Os lances em ordem, os meus de um lado e os do outro do outro. */
export function Lances({
  negociacao,
  papel,
  nomes,
  canal,
}: {
  negociacao: Negociacao;
  papel: PapelApresentacao;
  nomes: Record<PapelApresentacao, string>;
  canal: CanalSimulacao;
}) {
  const config = useCanal(canal).estado.config.proposta!;
  const ultimo = negociacao.lances.length - 1;
  return (
    <ol className="apx-lances" aria-live="polite">
      {negociacao.lances.map((l, i) => (
        <li key={i} data-meu={l.de === papel ? "" : undefined} data-mesa={i === ultimo ? "" : undefined} className="apx-muda">
          <span>{nomes[l.de]}</span>
          <b>{emDinheiroRedondo(l.valorCent, config)}</b>
        </li>
      ))}
    </ol>
  );
}

/** Aceitar, mudar o valor ou recusar: os mesmos três toques nos dois celulares. */
export function Responder({
  negociacao,
  papel,
  canal,
  ambientacao,
}: {
  negociacao: Negociacao;
  papel: PapelApresentacao;
  canal: CanalSimulacao;
  ambientacao: Ambientacao;
}) {
  const { estado } = useCanal(canal);
  const config = estado.config.proposta!;
  const f = falasDe(config.idioma).prop;
  const mesa = naMesa(negociacao).valorCent;
  const anunciado = estado.config.agendamento?.itens[negociacao.item]?.valorCent;
  const [contra, setContra] = useState<number>();
  const [recusa, setRecusa] = useState<string>();
  if (vezDe(negociacao) !== papel) return null;

  async function mandar(tipo: string, dados: Record<string, unknown> = {}) {
    setRecusa(undefined);
    setContra(undefined);
    const lance = negociacao.lances.length;
    const r = await canal.enviar("proposta", tipo, { id: negociacao.id, lance, ...dados });
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, ambientacao.textos, config.idioma));
  }

  const alerta = recusa && (
    <p className="apx-alerta" role="status">
      {recusa}
    </p>
  );
  if (contra !== undefined) {
    return (
      <div className="apx-acoes">
        {alerta}
        <EscolherValor
          cent={contra}
          aoMudar={setContra}
          limites={limitesDaProposta(anunciado ?? mesa)}
          anunciado={anunciado}
          moeda={config}
          f={f}
        />
        <button
          type="button"
          className="apx-botao"
          disabled={contra === mesa}
          onClick={() => mandar("contrapor", { valorCent: contra })}
        >
          {f.mandarContra}
        </button>
        <button type="button" className="apx-botao" data-leve="" onClick={() => setContra(undefined)}>
          {ambientacao.textos.painel.cancelar}
        </button>
      </div>
    );
  }
  return (
    <div className="apx-acoes">
      {alerta}
      <button type="button" className="apx-botao" onClick={() => mandar("aceitar")}>
        {preencher(f.aceitar, { valor: emDinheiroRedondo(mesa, config) })}
      </button>
      <div className="apx-botoes">
        <button type="button" className="apx-botao" data-leve="" onClick={() => setContra(mesa)}>
          {f.contrapor}
        </button>
        <button type="button" className="apx-botao" data-leve="" onClick={() => mandar("recusar")}>
          {f.recusar}
        </button>
      </div>
    </div>
  );
}
