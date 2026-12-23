"use client";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { situacaoCobranca } from "@/lib/simulacao/modulos/pagamento";

import { useCanal, type PropsPainelModulo } from "../comum";
import { emDinheiro, Quadro, Situacao, useConcluir } from "./pecas";

/** O painel é o último a concluir: só se os dois outros celulares sumirem. */
const FOLGA_PAINEL_MS = 2_600;

/** O dinheiro (de mentira) que entrou, e o que está para entrar. */
export function PainelPagamento({ canal, agora }: PropsPainelModulo) {
  const { estado } = useCanal(canal);
  const config = estado.config.pagamento!;
  const agenda = estado.config.agendamento!;
  const f = falasDe(config.idioma).pag;
  const { cobrancas } = estado.modulos.pagamento!;
  useConcluir(canal, cobrancas.find((c) => c.status === "processando"), FOLGA_PAINEL_MS);

  const diaDeMs = (ms: number) => diaDe(minutoLocal(ms, agenda.offsetMin));
  const pagas = cobrancas.filter((c) => c.status === "aprovado");
  const somar = (lista: typeof pagas) => lista.reduce((total, c) => total + c.valorCent, 0);
  const total = somar(pagas);
  const deHoje = somar(pagas.filter((c) => diaDeMs(c.mudouEm ?? c.em) === diaDeMs(agora)));
  const nomeDe = (agendamento: string) => {
    const a = estado.modulos.agendamento?.lista.find((x) => x.id === agendamento);
    return a ? agenda.itens[a.item].nome : "";
  };
  const abertas = cobrancas.filter((c) => c.status !== "aprovado");

  return (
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
        {abertas.map((c) => {
          const situacao = situacaoCobranca(c, agora);
          return (
            <div key={c.id} className="apx-paga-linha">
              <Situacao situacao={situacao} f={f} />
              <p className="apx-det">
                {[emDinheiro(c.valorCent, config), f[c.metodo], nomeDe(c.agendamento)].join(" · ")}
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
  );
}
