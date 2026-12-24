"use client";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarQuando } from "@/lib/simulacao/formato";
import { alvoDaCobranca, situacaoCobranca } from "@/lib/simulacao/modulos/pagamento";

import { useCanal, type PropsPainelModulo } from "../comum";
import { aReceberNoLocal, entradas, quemPagou, recebidoHoje, recebidoTotal } from "./caixa";
import { emDinheiro, Quadro, Situacao, useConcluir } from "./pecas";

/** O painel é o último a concluir: só se os dois outros celulares sumirem. */
const FOLGA_PAINEL_MS = 2_600;

/** O dinheiro (de mentira) que entrou, e o que está para entrar. */
export function PainelPagamento({ canal, agora, ambientacao }: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const config = estado.config.pagamento!;
  const agenda = estado.config.agendamento!;
  const { pag: f, ges } = falasDe(config.idioma);
  const nomeDoMetodo = (metodo: "pix" | "cartao" | "local") => (metodo === "local" ? ges.local : f[metodo]);
  const { cobrancas } = estado.modulos.pagamento!;
  useConcluir(canal, cobrancas.find((c) => c.status === "processando"), FOLGA_PAINEL_MS);

  const pagas = entradas(estado);
  const total = recebidoTotal(estado);
  const deHoje = recebidoHoje(estado, agora);
  const aReceber = aReceberNoLocal(estado);
  const hoje = diaDe(minutoLocal(agora, agenda.offsetMin));
  const nomeDe = (id: string) => alvoDaCobranca(estado, id)?.nome;
  const abertas = cobrancas.filter((c) => c.status !== "aprovado");

  return (
    <>
    <section aria-label={f.recebidoHoje}>
      <Quadro f={f}>
        <div aria-live="polite">
          <p className="apx-det">{f.recebidoHoje}</p>
          <p key={deHoje} className="apx-valor apx-muda">
            {emDinheiro(deHoje, config)}
          </p>
        </div>
        {total !== deHoje && (
          <p className="apx-det">
            {f.recebido}: {emDinheiro(total, config)}
          </p>
        )}
        {aReceber > 0 && (
          <p className="apx-det">
            {ges.aReceber}: {emDinheiro(aReceber, config)}
          </p>
        )}
        {abertas.map((c) => {
          const situacao = situacaoCobranca(c, agora);
          return (
            <div key={c.id} className="apx-paga-linha">
              <Situacao situacao={situacao} f={f} />
              <p className="apx-det">
                {[quemPagou(estado, c), emDinheiro(c.valorCent, config), nomeDoMetodo(c.metodo), nomeDe(c.agendamento)].filter(Boolean).join(" · ")}
              </p>
              {(situacao === "aguardando" || situacao === "processando") && (
                <div className="apx-links">
                  <button type="button" onClick={() => void canal.enviar("pagamento", "recusar", { id: c.id })}>
                    {f.simularRecusa}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </Quadro>
    </section>
    <section aria-label={ges.movimento}>
      <h2 className="apx-h2">{ges.movimento}</h2>
      {pagas.length === 0 ? (
        <p className="apx-nota">{ges.semMovimento}</p>
      ) : (
        <ul className="apx-extrato">
          {pagas.map((c) => (
            <li key={c.id}>
              <span>
                <b>{quemPagou(estado, c)}</b>
                <span className="apx-det">
                  {[nomeDe(c.agendamento), nomeDoMetodo(c.metodo)].filter(Boolean).join(" · ")}
                </span>
                <span className="apx-det">
                  {formatarQuando(minutoLocal(c.mudouEm ?? c.em, agenda.offsetMin), hoje, ambientacao.idioma, ambientacao.textos)}
                </span>
              </span>
              <b>{emDinheiro(c.valorCent, config)}</b>
            </li>
          ))}
        </ul>
      )}
    </section>
    </>
  );
}
