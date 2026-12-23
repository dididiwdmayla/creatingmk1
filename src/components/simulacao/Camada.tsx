"use client";

import { useEffect, useState } from "react";

import type { ToqueNoSite } from "@/lib/simulacao/itens";
import type { DadosDaApresentacao } from "@/lib/simulacao/pagina";
import {
  ambienteDoNavegador,
  criarCanalLocal,
  criarCanalRemoto,
  type CanalSimulacao,
} from "@/lib/simulacao/sincronia";

import { Janela, type Ambientacao, type Recado } from "./comum";
import { Painel } from "./Painel";
import { useRecados } from "./recados";
import { ativarSom, tocarChegada, vibrar } from "./som";
import { TELAS } from "./telas";

/** Tempo para a pessoa ler "Agendado" antes de a notificação descer. */
const NOTIFICA_APOS_MS = 1_100;
const AVISO_SOME_MS = 7_000;

/**
 * A CAMADA por cima do site do cliente. Carregada sob demanda, e só quando a
 * página abriu com o segredo (ver ./CamadaApresentacao.tsx).
 */
export default function Camada({ dados }: { dados: DadosDaApresentacao }) {
  const [canais] = useState(() => abrirCanais(dados));
  const { cliente, painel } = canais;
  const [aberta, setAberta] = useState<{ n: number; toque: ToqueNoSite } | { n: number; rever: string }>();
  const [painelAberto, setPainelAberto] = useState(false);
  const [notificacao, setNotificacao] = useState<Recado>();
  const [resposta, setResposta] = useState<Recado>();
  const [meus, setMeus] = useState<readonly string[]>(() => lerMeus(dados.segredo));

  useEffect(() => cliente.iniciar(), [cliente]);

  useEffect(() => {
    const tocou = () => cliente.atividade();
    window.addEventListener("pointerdown", tocou, { passive: true });
    window.addEventListener("scroll", tocou, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", tocou);
      window.removeEventListener("scroll", tocou);
    };
  }, [cliente]);

  // Os toques do site chegam pelo script inline — inclusive o que veio antes
  // de a camada existir.
  useEffect(() => {
    window.__radarAp?.((toque) => {
      setResposta(undefined);
      setAberta((atual) => atual ?? { n: Date.now(), toque });
    });
    return () => window.__radarAp?.(null);
  }, []);

  useRecados(cliente, "chegou", dados, (recado) => {
    if (!dados.um) return;
    setTimeout(() => {
      setNotificacao(recado);
      tocarChegada();
      vibrar();
    }, NOTIFICA_APOS_MS);
  });
  useRecados(cliente, "respondeu", dados, (recado) => {
    // Só o que é desta pessoa, e só com a folha fechada: aberta, ela já mostra.
    if (aberta || !meus.includes(recado.id)) return;
    setResposta(recado);
    vibrar();
  });

  useEffect(() => {
    // Com o painel na frente, o aviso espera a volta ao site.
    if (!resposta || painelAberto) return;
    const id = setTimeout(() => setResposta(undefined), AVISO_SOME_MS);
    return () => clearTimeout(id);
  }, [resposta, painelAberto]);

  const Folha = TELAS[dados.estado.config.modulos[0]].Folha;
  const { textos } = dados;

  const avisoDoDono = notificacao && !painelAberto && (
    <Aviso
      recado={notificacao}
      quem={textos.notificacao}
      acao={textos.notificacaoToque}
      aoTocar={() => {
        setNotificacao(undefined);
        setPainelAberto(true);
      }}
    />
  );

  return (
    <>
      {aberta && (
        <Janela
          key={aberta.n}
          rotulo={textos.demonstracao}
          aoFechar={() => setAberta(undefined)}
        >
          {(fechar) => (
            <>
              <div className="apx-veu" onClick={fechar} />
              <Folha
                canal={cliente}
                ambientacao={dados}
                abertura={aberta}
                aoRegistrar={(id) => {
                  const novos = [...meus, id];
                  setMeus(novos);
                  guardarMeus(dados.segredo, novos);
                  // O som da notificação precisa nascer de um toque; é este.
                  if (dados.um) void ativarSom();
                }}
                aoFechar={fechar}
              />
              {avisoDoDono}
            </>
          )}
        </Janela>
      )}
      {!aberta && avisoDoDono}
      {resposta && !aberta && !painelAberto && (
        <Aviso
          recado={resposta}
          quem={dados.negocio}
          aoTocar={() => {
            setResposta(undefined);
            setAberta({ n: Date.now(), rever: resposta.id });
          }}
        />
      )}
      {painelAberto && painel && (
        <Janela rotulo={dados.negocio} aoFechar={() => setPainelAberto(false)}>
          {(fechar) => (
            <div className="apx-tela">
              <Painel canal={painel} ambientacao={dados} aoVoltar={fechar} />
            </div>
          )}
        </Janela>
      )}
      <Aquecimento />
    </>
  );
}

/**
 * Quais registros são DESTA aba: com dois celulares no site, cada um só ouve
 * a resposta do que ele mesmo marcou — e recarregar não o faz esquecer.
 */
const chaveMeus = (segredo: string) => `radar-ap:meus:${segredo.slice(-10)}`;

function lerMeus(segredo: string): string[] {
  try {
    const guardado: unknown = JSON.parse(sessionStorage.getItem(chaveMeus(segredo)) ?? "[]");
    return Array.isArray(guardado) ? guardado.map(String) : [];
  } catch {
    return [];
  }
}

function guardarMeus(segredo: string, meus: readonly string[]): void {
  try {
    sessionStorage.setItem(chaveMeus(segredo), JSON.stringify(meus));
  } catch {
    // Armazenamento bloqueado: vale enquanto a aba não recarregar.
  }
}

function abrirCanais(dados: DadosDaApresentacao): {
  cliente: CanalSimulacao;
  painel?: CanalSimulacao;
} {
  if (dados.um) {
    return criarCanalLocal({
      inicial: dados.estado,
      chave: dados.segredo.slice(-10),
      ambiente: ambienteDoNavegador("sessionStorage"),
    });
  }
  return {
    cliente: criarCanalRemoto({
      segredo: dados.segredo,
      papel: "cliente",
      inicial: dados.estado,
      outro: dados.outro,
      ambiente: ambienteDoNavegador("localStorage"),
    }),
  };
}

function Aviso({
  recado,
  quem,
  acao,
  aoTocar,
}: {
  recado: Recado;
  quem: Ambientacao["negocio"];
  acao?: string;
  aoTocar(): void;
}) {
  return (
    <button type="button" className="apx-aviso" onClick={aoTocar}>
      <span className="apx-aviso-q">{quem}</span>
      <span className="apx-aviso-t">{recado.titulo}</span>
      <span className="apx-aviso-d">{recado.texto}</span>
      {acao && <span className="apx-aviso-a">{acao}</span>}
    </button>
  );
}

/**
 * As fontes do tema só descem quando algum texto as usa. Estas linhas
 * invisíveis as trazem junto com a página, para a folha não abrir na fonte
 * errada nem ficar sem ela com a internet desligada.
 */
function Aquecimento() {
  return (
    <div className="apx-aquece" aria-hidden="true">
      <span style={{ fontFamily: "var(--titulo)", fontWeight: "var(--peso)" }}>Aá0</span>
      <span style={{ fontFamily: "var(--medida)" }}>Aá0</span>
      {[400, 500, 600].map((peso) => (
        <span key={peso} style={{ fontWeight: peso }}>
          Aá0
        </span>
      ))}
    </div>
  );
}
