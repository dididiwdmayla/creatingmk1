"use client";

import { useState } from "react";

import { minutoLocal } from "@/lib/simulacao/agenda";
import { contextoDaSessao } from "@/lib/simulacao/atendente/atalhos";
import { conversasDeExemplo } from "@/lib/simulacao/atendente/exemplos";
import { respostasProntas } from "@/lib/simulacao/atendente/prontas";
import { comoChamar } from "@/lib/simulacao/clientes";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarHora } from "@/lib/simulacao/formato";
import { resolvidoSemNinguem, type Mensagem } from "@/lib/simulacao/modulos/conversa";
import { etiquetaDoCliente } from "@/lib/simulacao/modulos/etiquetas";
import type { EstadoApresentacao } from "@/lib/simulacao/tipos";
import { itensNaOrdem } from "@/lib/simulacao/itens";

import { Janela, useCanal, type PropsPainelModulo } from "../comum";
import { Conversa, FolhaDeLista, previaDe } from "./Conversa";
import { ESTILO_CONVERSA } from "./estilo";
import { Etiqueta, Lugar, Voltar } from "./icones";
import { PlanoB } from "../zap/PlanoB";
import { Aplicativo, FaixaDoAplicativo, FotoDoContato } from "./Topo";

/** As conversas no painel do negócio: o resumo na página, e o aplicativo. */
export function PainelConversa(props: PropsPainelModulo) {
  const { canal, ambientacao } = props;
  const { estado } = useCanal(canal);
  const [aberto, setAberto] = useState<"lista" | "cliente">();
  const [lidas, setLidas] = useState(0);
  const conversa = estado.modulos.conversa!;
  const falas = falasDe(estado.config.conversa!.idioma);
  const f = falas.app;
  const temMensagem = conversa.mensagens.length > 0;

  return (
    <section aria-label={falas.equipe.conversas}>
      <div className="msg">
        <style dangerouslySetInnerHTML={{ __html: ESTILO_CONVERSA }} />
        <div className="apx-conversas">
          <FaixaDoAplicativo nome={f.nome} demonstracao={ambientacao.textos.demonstracao} />
          {temMensagem ? (
            <ContatoDaSessao
              estado={estado}
              naoLidas={naoLidas(conversa.mensagens, lidas)}
              idioma={ambientacao.idioma}
              aoAbrir={() => setAberto("cliente")}
            />
          ) : (
            !estado.zap && <p className="msg-vazio">{falas.equipe.vazio}</p>
          )}
          {estado.zap && !aberto && <PlanoB canal={canal} />}
          <button type="button" className="msg-escolha" onClick={() => setAberto("lista")}>
            <b>{falas.equipe.abrir}</b>
          </button>
        </div>
      </div>
      {aberto && (
        <JanelaDaConversa
          {...props}
          comecarNoCliente={aberto === "cliente"}
          lidas={lidas}
          aoLer={setLidas}
          aoFechar={() => setAberto(undefined)}
        />
      )}
    </section>
  );
}

/** O aplicativo aberto por cima do painel, de qualquer aba. */
export function JanelaDaConversa({
  aoFechar,
  comecarNoCliente = true,
  lidas = 0,
  aoLer = () => undefined,
  ...props
}: PropsPainelModulo & {
  comecarNoCliente?: boolean;
  lidas?: number;
  aoLer?(seq: number): void;
  aoFechar(): void;
}) {
  const { textos, idioma } = props.ambientacao;
  const { nome } = falasDe(idioma).app;
  return (
    <Janela rotulo={nome} aoFechar={aoFechar}>
      {(fechar) => (
        <Aplicativo nome={nome} demonstracao={textos.demonstracao}>
          <AppDoNegocio
            {...props}
            comecarNoCliente={comecarNoCliente}
            lidas={lidas}
            aoLer={aoLer}
            aoFechar={fechar}
          />
        </Aplicativo>
      )}
    </Janela>
  );
}

function naoLidas(mensagens: readonly Mensagem[], lidas: number): number {
  return mensagens.filter((m) => m.de === "cliente" && m.seq > lidas).length;
}

function AppDoNegocio({
  canal,
  ambientacao,
  agora,
  comecarNoCliente,
  lidas,
  aoLer,
  aoFechar,
}: PropsPainelModulo & {
  comecarNoCliente: boolean;
  lidas: number;
  aoLer(seq: number): void;
  aoFechar(): void;
}) {
  const { estado } = useCanal(canal);
  const [aberta, setAberta] = useState<string | undefined>(comecarNoCliente ? "cliente" : undefined);
  const config = estado.config.conversa!;
  const conversa = estado.modulos.conversa!;
  const falas = falasDe(config.idioma);
  const { idioma } = ambientacao;
  const nomeCliente = comoChamar(estado) || ambientacao.textos.clienteTeste;
  const [exemplos] = useState(() =>
    conversasDeExemplo(contextoDaSessao(estado), agora),
  );

  if (aberta === "cliente") {
    return (
      <ConversaDoCliente
        canal={canal}
        ambientacao={ambientacao}
        agora={agora}
        nome={nomeCliente}
        aoVoltar={() => {
          aoLer(estado.seq);
          setAberta(undefined);
        }}
      />
    );
  }
  const exemplo = exemplos.find((e) => e.id === aberta);
  if (exemplo) {
    return (
      <Conversa
        canal={canal}
        papel="painel"
        ambientacao={ambientacao}
        contato={{ nome: exemplo.nome }}
        visivel
        exemplo={exemplo.mensagens}
        faixa={
          <p className="msg-faixa">
            <span>
              {ambientacao.textos.painel.exemplo} · {falas.equipe.resolvido}
            </span>
          </p>
        }
        aoVoltar={() => setAberta(undefined)}
      />
    );
  }

  return (
    <>
      <div className="msg-topo">
        <button type="button" className="msg-ico" aria-label={falas.app.voltar} onClick={aoFechar}>
          <Voltar />
        </button>
        <h2 className="msg-titulo" style={{ paddingInlineStart: 4 }}>
          {falas.equipe.conversas}
        </h2>
      </div>
      <div className="msg-lista">
        {conversa.mensagens.length > 0 ? (
          <ContatoDaSessao
            estado={estado}
            naoLidas={naoLidas(conversa.mensagens, lidas)}
            idioma={idioma}
            aoAbrir={() => setAberta("cliente")}
          />
        ) : (
          <p className="msg-vazio">{falas.equipe.vazio}</p>
        )}
        {exemplos.map((e) => (
          <Contato
            key={e.id}
            nome={e.nome}
            ultima={e.mensagens.at(-1)!}
            estado={estado}
            idioma={idioma}
            etiquetas={[{ tipo: "exemplo", texto: falas.equipe.exemplo }]}
            aoAbrir={() => setAberta(e.id)}
          />
        ))}
      </div>
    </>
  );
}

function ContatoDaSessao({
  estado,
  naoLidas: quantas,
  idioma,
  aoAbrir,
}: {
  estado: EstadoApresentacao;
  naoLidas: number;
  idioma: string;
  aoAbrir(): void;
}) {
  const { equipe } = falasDe(estado.config.conversa!.idioma);
  const conversa = estado.modulos.conversa!;
  const etiqueta = etiquetaDoCliente(estado);
  return (
    <Contato
      nome={comoChamar(estado)}
      ultima={conversa.mensagens.at(-1)!}
      estado={estado}
      idioma={idioma}
      naoLidas={quantas}
      etiquetas={[
        { tipo: etiqueta, texto: equipe[etiqueta] },
        ...(resolvidoSemNinguem(conversa) ? [{ tipo: "resolvido", texto: equipe.resolvido }] : []),
      ]}
      aoAbrir={aoAbrir}
    />
  );
}

function Contato({
  nome,
  ultima,
  estado,
  idioma,
  naoLidas: quantas = 0,
  etiquetas,
  aoAbrir,
}: {
  nome: string;
  ultima: Mensagem;
  estado: EstadoApresentacao;
  idioma: string;
  naoLidas?: number;
  etiquetas: readonly { tipo: string; texto: string }[];
  aoAbrir(): void;
}) {
  const agenda = estado.config.agendamento;
  const { app } = falasDe(estado.config.conversa!.idioma);
  return (
    <button type="button" className="msg-contato" onClick={aoAbrir}>
      <FotoDoContato nome={nome} />
      <span className="msg-resumo">
        <span>
          <b className="msg-nome">{nome}</b>
          <time>{formatarHora(minutoLocal(ultima.em, agenda?.offsetMin ?? 0), idioma)}</time>
        </span>
        <span>
          <span className="msg-previa">{previaDe(ultima, agenda?.itens ?? [], app)}</span>
          {quantas > 0 && <b className="msg-conta">{quantas}</b>}
        </span>
        <span className="msg-tags">
          {etiquetas.map((e) => (
            <span key={e.tipo} className="msg-tag" data-t={e.tipo}>
              {e.texto}
            </span>
          ))}
        </span>
      </span>
    </button>
  );
}

/** A conversa da apresentação, com quem está no painel no comando. */
function ConversaDoCliente({
  canal,
  ambientacao,
  agora,
  nome,
  aoVoltar,
}: PropsPainelModulo & { nome: string; aoVoltar(): void }) {
  const { estado } = useCanal(canal);
  const [servicos, setServicos] = useState(false);
  const config = estado.config.conversa!;
  const conversa = estado.modulos.conversa!;
  const agenda = estado.config.agendamento;
  const { app, equipe } = falasDe(config.idioma);
  const auto = conversa.modo === "auto";
  const mandar = (tipo: string, dados: Record<string, unknown> = {}) =>
    void canal.enviar("conversa", tipo, dados);

  const texto = !auto
    ? equipe.comVoce
    : conversa.chamou
      ? equipe.chamando
      : resolvidoSemNinguem(conversa)
        ? equipe.resolvido
        : equipe.automaticoAtivo;

  return (
    <>
      <Conversa
        canal={canal}
        papel="painel"
        ambientacao={ambientacao}
        contato={{ nome }}
        visivel
        faixa={
          <div className="msg-faixa" data-alerta={auto && conversa.chamou ? "" : undefined} role="status">
            <span>{texto}</span>
            <button type="button" className="msg-chapa" onClick={() => mandar(auto ? "assumir" : "devolver")}>
              {auto ? equipe.assumir : equipe.devolver}
            </button>
          </div>
        }
        // Com o aplicativo de verdade, quem assume responde por lá.
        soAcompanha={!!estado.zap}
        prontas={(mandarTexto) => estado.zap ? <PlanoB canal={canal} /> : (
          <div className="msg-prontas" role="group" aria-label={equipe.prontas}>
            {respostasProntas({ ...contextoDaSessao(estado), agora }).map((p) => (
              <button key={p.titulo} type="button" className="msg-pronta" onClick={() => mandarTexto(p.texto)}>
                {p.titulo}
              </button>
            ))}
          </div>
        )}
        anexos={[
          ...(agenda
            ? [{ rotulo: app.servico, icone: <Etiqueta />, aoTocar: () => setServicos(true) }]
            : []),
          ...(config.endereco
            ? [{ rotulo: app.localizacao, icone: <Lugar />, aoTocar: () => mandar("localizacao") }]
            : []),
        ]}
        // A primeira tecla já é assumir: o automático não atropela quem digita.
        aoDigitar={() => {
          if (canal.ler().estado.modulos.conversa?.modo === "auto") mandar("assumir");
        }}
        aoVoltar={aoVoltar}
      />
      {servicos && agenda && (
        <FolhaDeLista
          titulo={equipe.mandarServico}
          fechar={app.fechar}
          opcoes={itensNaOrdem(agenda.itens).map(({ item }) => ({ rotulo: item.nome, ...(item.preco && { detalhe: item.preco }) }))}
          aoFechar={() => setServicos(false)}
          aoEscolher={(n) => {
            setServicos(false);
            mandar("cartao", { item: itensNaOrdem(agenda.itens)[n].i });
          }}
        />
      )}
    </>
  );
}
