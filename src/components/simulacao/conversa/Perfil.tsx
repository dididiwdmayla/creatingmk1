"use client";

import { useAgora, useCanal, type Ambientacao } from "../comum";
import { semanaPorExtenso, situacaoAgora } from "@/lib/simulacao/atendente/funcionamento";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarHora } from "@/lib/simulacao/formato";
import { agoraDaSessao } from "@/lib/simulacao/relogio";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";
import { preencher } from "@/lib/simulacao/texto";
import { itensNaOrdem } from "@/lib/simulacao/itens";

import { Etiqueta, Globo, Lugar, Relogio, Voltar } from "./icones";
import { FotoDoContato } from "./Topo";

/** Os dados do negócio, os mesmos do site. O que a demo não tem não aparece. */
export function Perfil({
  canal,
  ambientacao,
  aoVoltar,
  aoSite,
}: {
  canal: CanalSimulacao;
  ambientacao: Ambientacao;
  aoVoltar(): void;
  aoSite(): void;
}) {
  const { estado } = useCanal(canal);
  const agora = agoraDaSessao(estado, useAgora());
  const config = estado.config.conversa!;
  const agenda = estado.config.agendamento;
  const { app, auto } = falasDe(config.idioma);
  const situacao = agenda && !config.horariosTexto ? situacaoAgora(agenda, agora) : undefined;

  return (
    <>
      <div className="msg-topo">
        <button type="button" className="msg-ico" aria-label={app.voltar} onClick={aoVoltar}>
          <Voltar />
        </button>
        <span className="msg-nome">{app.perfil}</span>
      </div>
      <div className="msg-perfil">
        <div className="msg-capa">
          <FotoDoContato nome={config.negocio} foto={ambientacao.foto} grande />
          <h2>{config.negocio}</h2>
        </div>
        <section className="msg-dado">
          <Relogio />
          <div>
            <h3>{app.horario}</h3>
            {config.horariosTexto ? (
              config.horariosTexto.map((l) => <p key={l}>{l}</p>)
            ) : agenda ? (
              <>
                {situacao?.aberto && (
                  <p>{preencher(auto.abertoAgora, { hora: formatarHora(situacao.ate, config.idioma) })}</p>
                )}
                {situacao && !situacao.aberto && <p>{auto.fechadoAgora}</p>}
                <dl className="msg-tabela">
                  {semanaPorExtenso(agenda, config.idioma, auto.fechado).map((l) => (
                    <div key={l.dias} style={{ display: "contents" }}>
                      <dt>{l.dias}</dt>
                      <dd>{l.horas}</dd>
                    </div>
                  ))}
                </dl>
              </>
            ) : null}
          </div>
        </section>
        {config.endereco && (
          <section className="msg-dado">
            <Lugar />
            <div>
              <h3>{app.endereco}</h3>
              <p>{config.endereco}</p>
            </div>
          </section>
        )}
        {agenda && (
          <section className="msg-dado">
            <Etiqueta />
            <div>
              <h3>{app.servicos}</h3>
              <ul className="msg-servicos">
                {itensNaOrdem(agenda.itens).map(({ item, i }) => (
                  <li key={i}>
                    {item.nome}
                    {item.preco && <span>{item.preco}</span>}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
        <section className="msg-dado">
          <Globo />
          <div>
            <h3>{app.site}</h3>
            <button type="button" className="msg-solto" style={{ padding: 0 }} onClick={aoSite}>
              {app.verSite}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
