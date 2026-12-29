"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";

import { MODO_AGENDA_PADRAO } from "@/lib/demos/agendaPor";
import { foraDaVista } from "@/lib/simulacao/aVista";
import type { ToqueNoSite } from "@/lib/simulacao/itens";
import type { DadosDaApresentacao } from "@/lib/simulacao/pagina";
import {
  ambienteDoNavegador,
  criarCanalLocal,
  criarCanalRemoto,
  type CanalSimulacao,
} from "@/lib/simulacao/sincronia";
import type { ModuloId } from "@/lib/simulacao/tipos";
import { moduloDoToque } from "@/lib/simulacao/toque";
import { linkDaApresentacao } from "@/lib/simulacao/zap";

import { Janela, useAgoraDaSessao, useCanal, type Abertura, type Ambientacao, type Recado } from "./comum";
import { reveladorDo } from "./conversa/revelador";
import { avisosDoSite, FaixaDoSite } from "./FaixaDoSite";
import { Painel } from "./Painel";
import { useRecados } from "./recados";
import { useContarUsoLocal } from "./resumo/usoLocal";
import { SiteNaPagina } from "./site/NaPagina";
import { ativarSom, tocarChegada, tocarMensagem, vibrar } from "./som";
import { TELAS } from "./telas";
import { VistaEmDia } from "./VistaEmDia";

/** Tempo para a pessoa ler "Agendado" antes de a notificação descer. */
const NOTIFICA_APOS_MS = 1_100;
const AVISO_SOME_MS = 7_000;

interface FolhaAberta {
  n: number;
  modulo: ModuloId;
  abertura: Abertura;
}
type Notificacao = Recado & { modulo: ModuloId };

/**
 * A CAMADA por cima do site do cliente. Carregada sob demanda, e só quando a
 * página abriu com o segredo (ver ./CamadaApresentacao.tsx).
 *
 * As folhas se empilham: da conversa se abre a agenda, da agenda o
 * pagamento, e fechar volta uma de cada vez até o site.
 */
export default function Camada({ dados }: { dados: DadosDaApresentacao }) {
  return dados.ver ? <SoMostra dados={dados} /> : <CamadaDoCliente dados={dados} />;
}

/**
 * O dono olhando o site de dentro do painel: as mudanças aparecem, e botão
 * nenhum abre nada. Sem guardar nada no aparelho: a fila do painel, que é o
 * mesmo aparelho, não pode ser mandada por aqui também.
 */
function SoMostra({ dados }: { dados: DadosDaApresentacao }) {
  const [canal] = useState(() =>
    criarCanalRemoto({
      segredo: dados.segredo,
      papel: "painel",
      inicial: dados.estado,
      outro: dados.outro,
      ambiente: { ...ambienteDoNavegador("sessionStorage"), guarda: undefined },
    }),
  );
  useEffect(() => canal.iniciar(), [canal]);
  useEffect(() => {
    window.__radarAp?.(() => {});
    return () => window.__radarAp?.(null);
  }, []);
  return (
    <>
      <SiteAvisa canal={canal} />
      {dados.aVista && <VistaDaSessao canal={canal} minutos={dados.aVista} />}
      <SiteNaPagina canal={canal} dados={dados} />
    </>
  );
}

function CamadaDoCliente({ dados }: { dados: DadosDaApresentacao }) {
  const [canais] = useState(() => abrirCanais(dados));
  const { cliente, painel } = canais;
  const [pilha, setPilha] = useState<readonly FolhaAberta[]>([]);
  const [painelAberto, setPainelAberto] = useState(false);
  const [notificacao, setNotificacao] = useState<Recado>();
  const [resposta, setResposta] = useState<Notificacao>();
  const [meus, setMeus] = useState<readonly string[]>(() => lerMeus(dados.segredo));

  useContarUsoLocal(cliente, dados.segredo, dados.um);
  useEffect(() => {
    // A espera do automático conta desde que a mensagem chega, mesmo com o
    // aplicativo fechado.
    if (cliente.ler().estado.modulos.conversa) reveladorDo(cliente);
    return cliente.iniciar();
  }, [cliente]);

  useEffect(() => {
    const tocou = () => {
      cliente.atividade();
      // O som dos avisos precisa nascer de um toque; qualquer um serve.
      void ativarSom();
    };
    const rolou = () => cliente.atividade();
    window.addEventListener("pointerdown", tocou, { passive: true });
    window.addEventListener("scroll", rolou, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", tocou);
      window.removeEventListener("scroll", rolou);
    };
  }, [cliente]);

  const abrir = (modulo: ModuloId, abertura: Abertura) => {
    setResposta(undefined);
    setPilha((atual) =>
      // O segundo toque num botão do site não empilha a mesma folha.
      atual.some((f) => f.modulo === modulo) ? atual : [...atual, { n: Date.now(), modulo, abertura }],
    );
  };
  const aoTocarNoSite = useEffectEvent((toque: ToqueNoSite) => {
    if (pilha.length > 0) return;
    const { zap, config } = cliente.ler().estado;
    // O estado de agora: o dono pode ter trocado o modo no painel.
    const modulo = moduloDoToque(toque, config.modulos, config.agendaPor ?? MODO_AGENDA_PADRAO);
    if (zap && config.conversa && modulo === "conversa") {
      abrirAplicativo(linkDaApresentacao(zap, toque.pronta ?? "", config.conversa.idioma));
      void cliente.enviar("conversa", "zapAberto", {});
      return;
    }
    abrir(modulo, { toque });
  });

  // Os toques do site chegam pelo script inline — inclusive o que veio antes
  // de a camada existir.
  useEffect(() => {
    window.__radarAp?.((toque) => aoTocarNoSite(toque));
    return () => window.__radarAp?.(null);
  }, []);

  useRecados(cliente, "chegou", dados, (recado) => {
    if (!dados.um || recado.discreto) return;
    setTimeout(() => {
      setNotificacao(recado);
      tocarChegada();
      vibrar();
    }, NOTIFICA_APOS_MS);
  });
  // Quantas folhas há AGORA: a resposta pode chegar com atraso, e o que vale
  // é a tela no instante em que ela aparece.
  const abertas = useRef(0);
  useEffect(() => {
    abertas.current = pilha.length;
  }, [pilha]);
  const responderam = (recado: Notificacao) => {
    // Com uma folha aberta, ela mesma já mostra.
    if (abertas.current > 0) return;
    setResposta(recado);
    if (recado.mensagem) tocarMensagem();
    vibrar();
  };
  useRecados(cliente, "respondeu", dados, (recado, modulo) => {
    if (!recado.paraTodos && !meus.includes(recado.id)) return;
    const novo = { ...recado, modulo };
    if (recado.esperaMs) setTimeout(() => responderam(novo), recado.esperaMs);
    else responderam(novo);
  });

  useEffect(() => {
    // Com o painel na frente, o aviso espera a volta ao site.
    if (!resposta || painelAberto) return;
    const id = setTimeout(() => setResposta(undefined), AVISO_SOME_MS);
    return () => clearTimeout(id);
  }, [resposta, painelAberto]);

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
      <SiteAvisa canal={cliente} />
      {dados.aVista && <VistaDaSessao canal={cliente} minutos={dados.aVista} />}
      <SiteNaPagina canal={cliente} dados={dados} coberta={painelAberto || pilha.length > 0} />
      {pilha.map(({ n, modulo, abertura }, i) => {
        const Folha = TELAS[modulo].Folha;
        const naFrente = i === pilha.length - 1;
        return (
          Folha && (
            <Janela
              key={n}
              rotulo={textos.demonstracao}
              aoFechar={() => setPilha((atual) => atual.filter((f) => f.n !== n))}
            >
              {(fechar) => (
                <>
                  <div className="apx-veu" onClick={fechar} />
                  <Folha
                    canal={cliente}
                    ambientacao={dados}
                    abertura={abertura}
                    visivel={naFrente && !painelAberto}
                    aoRegistrar={(id) => {
                      const novos = [...meus, id];
                      setMeus(novos);
                      guardarMeus(dados.segredo, novos);
                    }}
                    aoAbrir={abrir}
                    aoFechar={fechar}
                  />
                  {naFrente && avisoDoDono}
                </>
              )}
            </Janela>
          )
        );
      })}
      {pilha.length === 0 && avisoDoDono}
      {resposta && pilha.length === 0 && !painelAberto && (
        <Aviso
          recado={resposta}
          quem={dados.negocio}
          aoTocar={() => abrir(resposta.modulo, { rever: resposta.id })}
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

function SiteAvisa({ canal }: { canal: CanalSimulacao }) {
  const { estado } = useCanal(canal);
  return <FaixaDoSite avisos={avisosDoSite(estado, useAgoraDaSessao(canal))} />;
}

/** Marcou aqui ou na conversa, no outro celular ou neste: o horário some da página. */
function VistaDaSessao({ canal, minutos }: { canal: CanalSimulacao; minutos: readonly number[] }) {
  const { config, modulos } = useCanal(canal).estado;
  const agora = useAgoraDaSessao(canal);
  if (!config.agendamento) return null;
  return <VistaEmDia fora={foraDaVista(minutos, config.agendamento, modulos.agendamento?.lista ?? [], agora)} />;
}

/** Aba nova, como o botão do site faria; barrada pelo navegador, vai nesta. */
function abrirAplicativo(url: string): void {
  const aba = (window.__radarAbrir ?? window.open)(url, "_blank");
  if (aba) aba.opener = null;
  else window.location.assign(url);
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
