"use client";

import { useState } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { normalizar } from "@/lib/simulacao/atendente/texto";
import { clientesDoNegocio, proximoDoCliente, type ClienteDoNegocio } from "@/lib/simulacao/clientes";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarQuando } from "@/lib/simulacao/formato";
import { preencher } from "@/lib/simulacao/texto";

import { CampoTexto } from "../CampoNome";
import { Janela, TopoDaFolha, useCanal, type PropsPainelModulo } from "../comum";
import { emDinheiro } from "../pagamento/pecas";
import { LinhaDoHorario, Rosto, Selo } from "./pecas";

/** Todo mundo que já passou por aqui, pelo nome completo. */
export function AbaClientes({
  canal,
  ambientacao,
  agora,
  aoAbrir,
  aoConversar,
}: PropsPainelModulo & { aoAbrir(id: string): void; aoConversar?: () => void }) {
  const { estado } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const { ges: f, ped } = falasDe(idioma);
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState<string>();
  const agenda = estado.config.agendamento!;
  const corte = minutoLocal(agora, agenda.offsetMin);
  const hoje = diaDe(corte);
  const todos = clientesDoNegocio(estado);
  const achados = todos.filter((c) => c.chave.includes(normalizar(busca)));
  const quem = todos.find((c) => c.chave === aberto);
  const moeda = estado.config.pagamento;

  const resumo = (c: ClienteDoNegocio) => {
    const proximo = proximoDoCliente(c, corte);
    return [
      proximo && formatarQuando(proximo.inicio, hoje, idioma, textos),
      c.pedidos[0] && preencher(ped.numero, { n: c.pedidos[0].numero }),
      moeda && c.pagoCent > 0 && `${f.jaGastou} ${emDinheiro(c.pagoCent, moeda)}`,
    ]
      .filter(Boolean)
      .join(" · ");
  };

  if (todos.length === 0) return <p className="apx-nota">{f.semClientes}</p>;
  return (
    <>
      <CampoTexto busca rotulo={f.buscar} valor={busca} aoMudar={setBusca} />
      {achados.length === 0 && <p className="apx-nota">{f.nenhumAchado}</p>}
      <ul className="apx-clientes">
        {achados.map((c) => (
          <li key={c.chave}>
            <button type="button" onClick={() => setAberto(c.chave)}>
              <Rosto nome={c.nome} />
              <span>
                <b>{c.nome}</b>
                <span className="apx-det">{resumo(c)}</span>
              </span>
              {c.exemplo ? <Selo>{textos.painel.exemplo}</Selo> : <Selo tom="certo">{f.clienteNovo}</Selo>}
            </button>
          </li>
        ))}
      </ul>
      {quem && (
        <Janela rotulo={quem.nome} aoFechar={() => setAberto(undefined)}>
          {(fechar) => (
            <>
              <div className="apx-veu" onClick={fechar} />
              <div className="apx-folha" data-curta="">
                <TopoDaFolha titulo={quem.nome} ambientacao={ambientacao} aoFechar={fechar} />
                <div className="apx-corpo">
                  {moeda && quem.pagoCent > 0 && (
                    <dl className="apx-contas">
                      <div>
                        <dt>{f.jaGastou}</dt>
                        <dd>{emDinheiro(quem.pagoCent, moeda)}</dd>
                      </div>
                    </dl>
                  )}
                  {quem.pedidos.length > 0 && (
                    <ul className="apx-extrato">
                      {quem.pedidos.map((p) => (
                        <li key={p.id}>
                          <span>
                            <b>{preencher(ped.numero, { n: p.numero })}</b>
                            <span className="apx-det">{p.linhas.map((l) => `${l.qtd}× ${l.nome}`).join(", ")}</span>
                          </span>
                          {moeda && <b>{emDinheiro(p.totalCent, moeda)}</b>}
                        </li>
                      ))}
                    </ul>
                  )}
                  {quem.horarios.length > 0 && (
                    <section aria-label={f.historico}>
                      <h3 className="apx-rotulo">{f.historico}</h3>
                      <div className="apx-compromissos" data-datas="">
                        {quem.horarios.map((a) => (
                          <LinhaDoHorario
                            key={a.id}
                            estado={estado}
                            agendamento={a}
                            ambientacao={ambientacao}
                            quando={formatarQuando(a.inicio, hoje, idioma, textos)}
                            aoAbrir={(id) => {
                              setAberto(undefined);
                              aoAbrir(id);
                            }}
                          />
                        ))}
                      </div>
                    </section>
                  )}
                </div>
                {aoConversar && !quem.exemplo && !(quem.horarios.length > 0 && quem.horarios.every((a) => a.doDono)) && (
                  <div className="apx-pe">
                    <button
                      type="button"
                      className="apx-botao"
                      onClick={() => {
                        setAberto(undefined);
                        aoConversar();
                      }}
                    >
                      {f.mandarMensagem}
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </Janela>
      )}
    </>
  );
}
