"use client";

import { useState } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarDia } from "@/lib/simulacao/formato";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";

import { Janela, Tarja, TopoDaFolha, useAgoraDaSessao, useCanal, type Ambientacao } from "./comum";
import { useRecados } from "./recados";
import { TelaResumo } from "./resumo/Tela";
import { ativarSom, tocarChegada, tocarMensagem, vibrar } from "./som";
import { TELAS } from "./telas";

/**
 * O PAINEL DO DONO: a moldura (nome, conexão, som, falta de sinal) e uma
 * seção por módulo. É o mesmo na página própria, no segundo celular, e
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

  const offset = estado.config.agendamento?.offsetMin ?? -new Date(agora).getTimezoneOffset();
  const hoje = diaDe(minutoLocal(agora, offset));

  return (
    <div className="apx-painel">
      <Tarja />
      <header className="apx-topo">
        <div className="apx-barra">
          <span className="apx-etiqueta">{textos.demonstracao}</span>
          {embutido && (
            <button type="button" className="apx-volta" onClick={aoVoltar}>
              {textos.voltarAoSite}
            </button>
          )}
        </div>
        <h1 className="apx-titulo">{negocio}</h1>
        {!embutido && (
          <p className="apx-conexao" data-on={outro ? "" : undefined} role="status">
            <i />
            {outro ? painel.conectado : painel.desconectado}
          </p>
        )}
      </header>
      {situacao === "reconectando" && (
        <p className="apx-faixa" role="status">
          <b>{painel.reconectando}</b>
          {pendentes.length > 0 && <> · {painel.guardadas}</>}
        </p>
      )}
      <main className="apx-miolo">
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
        {estado.config.modulos.includes("site") && (
          <div className="apx-atalhos">
            <button type="button" className="apx-botao" data-leve="" onClick={() => setTela("site")}>
              {falas.site.titulo}
            </button>
            <button type="button" className="apx-botao" data-leve="" onClick={() => setTela("resumo")}>
              {falas.res.botao}
            </button>
          </div>
        )}
        {estado.config.modulos.map((id) => {
          // "Meu site" é uma tela à parte, não uma seção do dia.
          if (id === "site") return null;
          const Modulo = TELAS[id].Painel;
          return <Modulo key={id} canal={canal} ambientacao={ambientacao} agora={agora} />;
        })}
      </main>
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
