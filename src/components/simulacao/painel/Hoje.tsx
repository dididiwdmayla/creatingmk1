"use client";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarHora, formatarQuando } from "@/lib/simulacao/formato";
import { clienteDoHorario, ocupaHorario, type Agendamento } from "@/lib/simulacao/modulos/agendamento";
import { cobrancaAprovada } from "@/lib/simulacao/modulos/pagamento";
import { preencher } from "@/lib/simulacao/texto";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";

import { useCanal, type PropsPainelModulo } from "../comum";
import { precoDoHorario } from "../agendamento/preco";
import { esperaPagar } from "../agendamento/situacao";
import { recebidoHoje } from "../pagamento/caixa";
import { emDinheiro } from "../pagamento/pecas";
import { AcoesDoHorario } from "./Ficha";
import { detalheDoHorario, SelosDoHorario } from "./pecas";

/** Por quanto tempo um horário confirmado sozinho ainda é novidade. */
const NOVIDADE_MS = 10 * 60_000;

/** O que espera uma decisão do dono. É também o número na aba. */
export function esperandoDono(estado: EstadoApresentacao): Agendamento[] {
  return (
    estado.modulos.agendamento?.lista.filter((a) => a.status === "aguardando" && !a.exemplo && !esperaPagar(estado, a)) ?? []
  );
}

/** Os números do dia, o que espera uma decisão, e quem vem agora. */
export function HojeAgenda({
  canal,
  ambientacao,
  agora,
  aoAbrirHorario,
}: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const f = falasDe(idioma).ges;
  const config = estado.config.agendamento!;
  const { lista } = estado.modulos.agendamento!;
  const corte = minutoLocal(agora, config.offsetMin);
  const hoje = diaDe(corte);

  const deHoje = lista.filter((a) => ocupaHorario(a) && diaDe(a.inicio) === hoje).length;
  const esperando = esperandoDono(estado).reverse();
  // O que confirmou sem ele: na hora, ou porque o cliente pagou. O que ele
  // mesmo confirmou não é novidade para ele.
  const semToque = (a: Agendamento) => (config.confirmacao ?? "dono") !== "dono" || !!cobrancaAprovada(estado, a.id);
  const novidades = lista
    .filter((a) => !a.exemplo && semToque(a) && !a.doDono && !a.nome)
    .filter((a) => esperaPagar(estado, a) || (a.status === "confirmado" && agora - a.em < NOVIDADE_MS))
    .reverse();
  // Quem já está no cartão de cima não aparece duas vezes.
  const proximo = lista
    .filter((a) => !novidades.includes(a) && (a.status === "confirmado" || a.status === "remarcado") && a.inicio + config.duracaoMin > corte)
    .sort((a, b) => a.inicio - b.inicio)[0];
  const faltaMin = proximo ? proximo.inicio - corte : 0;
  const { pagamento } = estado.config;

  return (
    <>
      <div className="apx-numeros">
        <p aria-live="polite">
          <b key={deHoje} className="apx-muda">
            {deHoje}
          </b>
          <span>{deHoje === 1 ? f.atendimentoHoje : f.atendimentosHoje}</span>
        </p>
        {pagamento && (
          <p aria-live="polite">
            <b key={recebidoHoje(estado, agora)} className="apx-muda">
              {emDinheiro(recebidoHoje(estado, agora), pagamento)}
            </b>
            <span>{f.recebidoHoje}</span>
          </p>
        )}
      </div>

      <section aria-label={textos.painel.chegou}>
        <h2 className="apx-h2">{esperando.length > 0 ? f.precisa : textos.painel.chegou}</h2>
        {esperando.length + novidades.length === 0 ? (
          <p className="apx-nota">{textos.painel.vazioNovos}</p>
        ) : (
          <div className="apx-pilha">
            {[...esperando, ...novidades].map((a) => (
              <article key={a.id} className="apx-cartao apx-novo apx-pilha">
                <button type="button" className="apx-abre" onClick={() => aoAbrirHorario?.(a.id)}>
                  <span className="apx-nome">{clienteDoHorario(config, a)}</span>
                  <span className="apx-quando">{formatarQuando(a.inicio, hoje, idioma, textos)}</span>
                  <span className="apx-oque">
                    {[detalheDoHorario(estado, a), precoDoHorario(estado, a)].filter(Boolean).join(" · ")}
                  </span>
                  <SelosDoHorario estado={estado} agendamento={a} ambientacao={ambientacao} />
                </button>
                {a.status === "aguardando" && !esperaPagar(estado, a) && (
                  <AcoesDoHorario agendamento={a} canal={canal} ambientacao={ambientacao} agora={agora} semCaixa />
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      {proximo && (
        <section aria-label={f.proximo}>
          <h2 className="apx-h2">{f.proximo}</h2>
          <button type="button" className="apx-cartao apx-proximo" onClick={() => aoAbrirHorario?.(proximo.id)}>
            <span>
              <time>
                {diaDe(proximo.inicio) === hoje
                  ? formatarHora(proximo.inicio, idioma)
                  : formatarQuando(proximo.inicio, hoje, idioma, textos)}
              </time>
              {faltaMin > 0 && faltaMin < 12 * 60 && (
                <small>
                  {faltaMin < 60 ? preencher(f.emMinutos, { n: faltaMin }) : preencher(f.emHoras, { n: Math.round(faltaMin / 60) })}
                </small>
              )}
            </span>
            <span className="apx-nome">{clienteDoHorario(config, proximo)}</span>
            <span className="apx-det">{detalheDoHorario(estado, proximo)}</span>
            <SelosDoHorario estado={estado} agendamento={proximo} ambientacao={ambientacao} />
          </button>
        </section>
      )}
    </>
  );
}
