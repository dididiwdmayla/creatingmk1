"use client";

import { useState } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarDia, formatarHora, formatarQuando } from "@/lib/simulacao/formato";
import { nomeDoHorario, ocupaHorario, type Agendamento } from "@/lib/simulacao/modulos/agendamento";

import { textoDaRecusa, useCanal, type PropsPainelModulo } from "../comum";
import { precoDoHorario } from "./preco";
import { sinalDe } from "./sinal";
import { SeletorHorario } from "./SeletorHorario";

const MAX_EXEMPLOS = 4;

/** O agendamento no painel do dono: o número, o que chegou e o que vem aí. */
export function PainelAgendamento({ canal, ambientacao, agora }: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const config = estado.config.agendamento!;
  const { lista } = estado.modulos.agendamento!;
  const corte = minutoLocal(agora, config.offsetMin);
  const hoje = diaDe(corte);

  const deVerdade = lista.filter((a) => !a.exemplo && ocupaHorario(a));
  const chegaram = deVerdade.filter((a) => a.status === "aguardando").reverse();
  // Com o pagamento e o avanço no tempo embaixo, a agenda de exemplo encolhe:
  // o que se toca durante a visita não pode ficar a três telas de distância.
  const sobraEspaco = !estado.config.modulos.some((m) => m === "pagamento" || m === "tempo");
  const futuros = lista
    .filter(
      (a) =>
        (a.status === "confirmado" || a.status === "remarcado") &&
        a.inicio + config.duracaoMin > corte,
    )
    .sort((a, b) => a.inicio - b.inicio);
  const exemplos = futuros.filter((a) => a.exemplo && !a.nome).slice(0, sobraEspaco ? undefined : MAX_EXEMPLOS);
  const proximos = futuros.filter((a) => !a.exemplo || a.nome || exemplos.includes(a));
  const dias = [...new Set(proximos.map((a) => diaDe(a.inicio)))];

  /** "Confirmado · Garantido", e o que mais se sabe deste horário. */
  const situacao = (a: Agendamento) =>
    [
      config.cliente,
      textos[a.status],
      sinalDe(estado, a)?.rotulo,
      a.presenca && falasDe(idioma).tempo.vemConfirmado,
    ]
      .filter(Boolean)
      .join(" · ");
  const detalhe = (a: Agendamento) =>
    [nomeDoHorario(config, a), a.profissional === undefined ? undefined : config.profissionais[a.profissional]]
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
                  {[config.cliente, precoDoHorario(estado, a), sinalDe(estado, a)?.rotulo].filter(Boolean).join(" · ")}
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
                    {a.nome ? `${a.nome} · ${textos[a.status]}` : a.exemplo ? textos.painel.exemplo : situacao(a)}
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
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, textos, idioma));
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
