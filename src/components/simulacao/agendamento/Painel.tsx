"use client";

import { useState } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { formatarDia, formatarHora, formatarQuando } from "@/lib/simulacao/formato";
import type { Agendamento } from "@/lib/simulacao/modulos/agendamento";

import { textoDaRecusa, useCanal, type PropsPainelModulo } from "../comum";
import { SeletorHorario } from "./SeletorHorario";

/** O agendamento no painel do dono: o número, o que chegou e o que vem aí. */
export function PainelAgendamento({ canal, ambientacao, agora }: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const config = estado.config.agendamento!;
  const { lista } = estado.modulos.agendamento!;
  const corte = minutoLocal(agora, config.offsetMin);
  const hoje = diaDe(corte);

  const deVerdade = lista.filter((a) => !a.exemplo && a.status !== "recusado");
  const chegaram = deVerdade.filter((a) => a.status === "aguardando").reverse();
  const proximos = lista
    .filter(
      (a) =>
        (a.status === "confirmado" || a.status === "remarcado") &&
        a.inicio + config.duracaoMin > corte,
    )
    .sort((a, b) => a.inicio - b.inicio);
  const dias = [...new Set(proximos.map((a) => diaDe(a.inicio)))];

  const detalhe = (a: Agendamento) =>
    [config.itens[a.item].nome, a.profissional === undefined ? undefined : config.profissionais[a.profissional]]
      .filter(Boolean)
      .join(" · ");

  return (
    <>
      <p className="apx-numero" aria-live="polite">
        <b key={deVerdade.length} className="apx-muda">
          {deVerdade.length}
        </b>
        <span>{textos.vocabulario[config.vocabulario][deVerdade.length === 1 ? "novo" : "novos"]}</span>
      </p>

      <section aria-label={textos.painel.chegou}>
        <h2 className="apx-h2">{textos.painel.chegou}</h2>
        {chegaram.length === 0 ? (
          <p className="apx-nota">{textos.painel.vazioNovos}</p>
        ) : (
          <div className="apx-pilha">
            {chegaram.map((a) => (
              <article key={a.id} className="apx-cartao apx-novo apx-pilha">
                <p className="apx-quando">{formatarQuando(a.inicio, hoje, idioma, textos)}</p>
                <p className="apx-oque">{detalhe(a)}</p>
                <p className="apx-det">
                  {[config.cliente, config.itens[a.item].preco].filter(Boolean).join(" · ")}
                </p>
                <Acoes agendamento={a} canal={canal} ambientacao={ambientacao} agora={agora} />
              </article>
            ))}
          </div>
        )}
      </section>

      <section aria-label={textos.painel.proximos}>
        <h2 className="apx-h2">{textos.painel.proximos}</h2>
        {proximos.length === 0 && <p className="apx-nota">{textos.painel.vazioProximos}</p>}
        {dias.map((dia) => (
          <div key={dia}>
            <h3 className="apx-dia-titulo">{formatarDia(dia, hoje, idioma, textos)}</h3>
            {proximos.filter((a) => diaDe(a.inicio) === dia).map((a) => (
              <div key={a.id} className="apx-linha" data-exemplo={a.exemplo ? "" : undefined}>
                <time>{formatarHora(a.inicio, idioma)}</time>
                <div>
                  <p className="apx-oque">{detalhe(a)}</p>
                  <p className="apx-det">
                    {a.exemplo ? textos.painel.exemplo : `${config.cliente} · ${textos[a.status]}`}
                  </p>
                  {!a.exemplo && (
                    <Acoes
                      agendamento={a}
                      canal={canal}
                      ambientacao={ambientacao}
                      agora={agora}
                      discretas
                    />
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </section>
    </>
  );
}

/** Um toque resolve; remarcar abre os horários livres ali mesmo. */
function Acoes({
  agendamento,
  canal,
  ambientacao: { textos, idioma },
  agora,
  discretas = false,
}: PropsPainelModulo & { agendamento: Agendamento; discretas?: boolean }) {
  const { estado } = useCanal(canal);
  const config = estado.config.agendamento!;
  const { lista } = estado.modulos.agendamento!;
  const [remarcando, setRemarcando] = useState(false);
  const [dia, setDia] = useState<number | null>(null);
  const [recusa, setRecusa] = useState<string | null>(null);

  async function responder(tipo: string, dados: Record<string, unknown> = {}) {
    setRecusa(null);
    setRemarcando(false);
    const r = await canal.enviar("agendamento", tipo, { id: agendamento.id, ...dados });
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, textos));
  }

  const alerta = recusa && (
    <p className="apx-alerta" role="status">
      {recusa}
    </p>
  );

  if (remarcando) {
    return (
      <div className="apx-acoes" role="group" aria-label={textos.painel.novoHorario}>
        <SeletorHorario
          config={config}
          lista={lista}
          agora={agora}
          dia={dia}
          hora={null}
          filtro={{ ignorar: agendamento.id }}
          sem={agendamento.inicio}
          aoEscolherDia={setDia}
          aoEscolherHora={(inicio) => responder("remarcar", { inicio })}
          textos={textos}
          idioma={idioma}
        />
        <button type="button" className="apx-botao" data-leve="" onClick={() => setRemarcando(false)}>
          {textos.painel.cancelar}
        </button>
      </div>
    );
  }
  if (discretas) {
    return (
      <>
        {alerta}
        <div className="apx-links">
          <button type="button" onClick={() => setRemarcando(true)}>
            {textos.painel.remarcar}
          </button>
          <button type="button" onClick={() => responder("recusar")}>
            {textos.painel.recusar}
          </button>
        </div>
      </>
    );
  }
  return (
    <div className="apx-acoes">
      {alerta}
      <button type="button" className="apx-botao" onClick={() => responder("confirmar")}>
        {textos.painel.confirmar}
      </button>
      <div className="apx-botoes">
        <button type="button" className="apx-botao" data-leve="" onClick={() => setRemarcando(true)}>
          {textos.painel.remarcar}
        </button>
        <button type="button" className="apx-botao" data-leve="" onClick={() => responder("recusar")}>
          {textos.painel.recusar}
        </button>
      </div>
    </div>
  );
}
