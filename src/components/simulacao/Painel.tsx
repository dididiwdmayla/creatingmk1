"use client";

import { useRef, useState } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarDia } from "@/lib/simulacao/formato";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

import { Janela, Tarja, TopoDaFolha, useAgoraDaSessao, useCanal, type Ambientacao } from "./comum";
import { JanelaDaConversa } from "./conversa/Painel";
import { ABAS, Abas, type Aba } from "./painel/Abas";
import { AbaAgenda } from "./painel/Agenda";
import { AbaAjustes } from "./painel/Ajustes";
import { AbaClientes } from "./painel/Clientes";
import { FichaDoHorario } from "./painel/Ficha";
import { esperandoDono } from "./painel/Hoje";
import { useRecados } from "./recados";
import { TelaResumo } from "./resumo/Tela";
import { ativarSom, tocarChegada, tocarMensagem, vibrar } from "./som";
import { TELAS } from "./telas";

/**
 * O PAINEL DO DONO: a moldura (nome, conexão, falta de sinal) e as abas, como
 * o dono usaria no dia a dia: Hoje, Agenda, Clientes, Caixa e Ajustes. É o mesmo na página própria, no segundo celular, e
 * dentro do site no modo de um celular só — onde `aoVoltar` existe e não há
 * outro aparelho para dizer se está conectado.
 */
export function Painel({
  canal,
  ambientacao,
  aoVoltar,
}: {
  canal: CanalSimulacao;
  ambientacao: Ambientacao;
  aoVoltar?: () => void;
}) {
  const { estado, situacao, outro, pendentes } = useCanal(canal);
  const agora = useAgoraDaSessao(canal);
  const [som, setSom] = useState(false);
  const { textos, idioma, negocio } = ambientacao;
  const { painel } = textos;
  const embutido = aoVoltar !== undefined;
  const falas = falasDe(idioma);
  const [tela, setTela] = useState<"site" | "resumo">();
  const [abaPedida, setAba] = useState<Aba>("hoje");
  const [horario, setHorario] = useState<string>();
  const [conversando, setConversando] = useState(false);
  const topo = useRef<HTMLDivElement>(null);

  const tituloDaTela = tela === "site" ? falas.site.titulo : falas.res.titulo;

  useRecados(canal, "chegou", ambientacao, (recado) => {
    if (recado.mensagem && recado.discreto) tocarMensagem();
    else tocarChegada();
    vibrar();
  });

  if (situacao === "encerrada") {
    return (
      <div className="apx-painel apx-fim">
        <p>
          <span className="apx-etiqueta" style={{ color: "var(--s)", borderColor: "var(--b)" }}>
            {textos.demonstracao}
          </span>
        </p>
        <h1 className="apx-titulo">{textos.encerradaTitulo}</h1>
        <p>{textos.encerradaTexto}</p>
      </div>
    );
  }

  const { modulos } = estado.config;
  const temAgenda = !!estado.modulos.agendamento;
  const offset = estado.config.agendamento?.offsetMin ?? -new Date(agora).getTimezoneOffset();
  const hoje = diaDe(minutoLocal(agora, offset));
  const abas = ABAS.filter((a) => (a !== "agenda" || temAgenda) && (a !== "caixa" || !!estado.modulos.pagamento));
  const aba = abas.includes(abaPedida) ? abaPedida : "hoje";
  const comum = { canal, ambientacao, agora };
  const aoConversar = estado.modulos.conversa ? () => setConversando(true) : undefined;
  // O que o negócio faz vem primeiro; "Meu site" e o caixa têm lugar próprio,
  // e o que o sistema faz sozinho fecha o dia.
  const secoes = [
    ...modulos.filter((m) => !["site", "pagamento", "tempo", "conversa", "agendamento"].includes(m)),
    ...modulos.filter((m) => m === "agendamento"),
    ...modulos.filter((m) => m === "conversa"),
    ...modulos.filter((m) => m === "tempo"),
  ];

  return (
    <div className="apx-painel" ref={topo}>
      <Tarja />
      <header className="apx-topo">
        <div className="apx-barra">
          <span className="apx-etiqueta">{textos.demonstracao}</span>
          {embutido ? (
            <button type="button" className="apx-volta" onClick={aoVoltar}>
              {textos.voltarAoSite}
            </button>
          ) : (
            <p className="apx-conexao" data-on={outro ? "" : undefined} role="status">
              <i />
              {outro ? painel.conectado : painel.desconectado}
            </p>
          )}
        </div>
        <h1 className="apx-titulo">{negocio}</h1>
      </header>
      {situacao === "reconectando" && (
        <p className="apx-faixa" role="status">
          <b>{painel.reconectando}</b>
          {pendentes.length > 0 && <> · {painel.guardadas}</>}
        </p>
      )}
      <main className="apx-miolo" key={aba}>
        {aba === "hoje" && (
          <>
            <div className="apx-dia-de-hoje">
              <p>{formatarDia(hoje, hoje, idioma, textos)}</p>
              {!embutido && (
                <button
                  type="button"
                  className="apx-som"
                  data-on={som ? "" : undefined}
                  aria-pressed={som}
                  disabled={som}
                  onClick={async () => {
                    if (!(await ativarSom())) return;
                    setSom(true);
                    tocarChegada();
                  }}
                >
                  <IconeSino />
                  {som ? painel.somAtivo : painel.ativarSom}
                </button>
              )}
            </div>
            {secoes.map((id) => {
              const Modulo = TELAS[id].Painel;
              return <Modulo key={id} {...comum} aoAbrirHorario={setHorario} />;
            })}
          </>
        )}
        {aba === "agenda" && <AbaAgenda {...comum} aoAbrir={setHorario} />}
        {aba === "clientes" && <AbaClientes {...comum} aoAbrir={setHorario} aoConversar={aoConversar} />}
        {aba === "caixa" && <TELAS.pagamento.Painel {...comum} />}
        {aba === "ajustes" && <AbaAjustes canal={canal} ambientacao={ambientacao} aoAbrirTela={setTela} />}
      </main>
      <Abas
        abas={abas}
        atual={aba}
        avisos={{ hoje: esperandoDono(estado).length }}
        f={falas.ges}
        aoMudar={(nova) => {
          setAba(nova);
          // Cada aba começa do alto, na página e dentro do site.
          topo.current?.scrollIntoView?.({ block: "start" });
        }}
      />
      {horario && (
        <Janela rotulo={falas.ges.atendimento} aoFechar={() => setHorario(undefined)}>
          {(fechar) => (
            <>
              <div className="apx-veu" onClick={fechar} />
              <FichaDoHorario
                {...comum}
                id={horario}
                aoConversar={
                  aoConversar &&
                  (() => {
                    setHorario(undefined);
                    aoConversar();
                  })
                }
                aoFechar={fechar}
              />
            </>
          )}
        </Janela>
      )}
      {conversando && <JanelaDaConversa {...comum} aoFechar={() => setConversando(false)} />}
      {tela && (
        <Janela rotulo={tituloDaTela} aoFechar={() => setTela(undefined)}>
          {(fechar) => (
            <div className="apx-tela apx-tela-sobe">
              <TopoDaFolha titulo={tituloDaTela} ambientacao={ambientacao} aoFechar={fechar} />
              <div className="apx-miolo">
                {tela === "site" ? (
                  <TELAS.site.Painel canal={canal} ambientacao={ambientacao} agora={agora} />
                ) : (
                  <TelaResumo canal={canal} ambientacao={ambientacao} />
                )}
              </div>
            </div>
          )}
        </Janela>
      )}
    </div>
  );
}

function IconeSino() {
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 8a5 5 0 0 1 10 0c0 4 1.6 5.5 1.6 5.5H3.4S5 12 5 8ZM8 16.4a2.2 2.2 0 0 0 4 0" />
    </svg>
  );
}
