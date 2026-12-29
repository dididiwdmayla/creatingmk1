"use client";

import { useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import { itemDoToque, itensNaOrdem } from "@/lib/simulacao/itens";
import { mensagemDeTriagem } from "@/lib/simulacao/mensagemPublica";
import { LUGARES, URGENCIAS, type Ficha, type Lugar, type Urgencia } from "@/lib/simulacao/modulos/triagem";
import { preencher } from "@/lib/simulacao/texto";

import { useNome } from "../CampoNome";
import { FolhaEncerrada, TopoDaFolha, textoDaRecusa, useCanal, type PropsFolha } from "../comum";
import { Confirmar } from "../publico/Confirmar";
import { nomeDoLugar } from "./pecas";

const OUTRO = -1;

/** Três perguntas, três toques. O terceiro já envia: só a página pública tem um botão a mais, o do contato. */
export function FolhaTriagem({ canal, ambientacao, abertura, aoRegistrar, aoAbrir, aoFechar }: PropsFolha) {
  const { estado, situacao } = useCanal(canal);
  const nome = useNome(estado, ambientacao.idioma);
  const { textos, saida } = ambientacao;
  const config = estado.config.triagem!;
  const { itens } = estado.config.agendamento!;
  const falas = falasDe(config.idioma);
  const f = falas.tri;
  const [registro, setRegistro] = useState("rever" in abertura ? abertura.rever : undefined);
  const [assunto, setAssunto] = useState<number | undefined>(() =>
    "toque" in abertura ? itemDoToque(abertura.toque, itens) : undefined,
  );
  const [cidade, setCidade] = useState<Lugar>();
  /** Só na página pública, onde o terceiro toque escolhe e o contato é que envia. */
  const [prazo, setPrazo] = useState<Urgencia>();
  const [enviando, setEnviando] = useState(false);
  const [recusa, setRecusa] = useState<string>();

  if (situacao === "encerrada") return <FolhaEncerrada ambientacao={ambientacao} aoFechar={aoFechar} />;
  const meu = estado.modulos.triagem!.fichas.find((x) => x.id === registro);
  const nomeDo = (a: number | undefined) => (a === undefined || a === OUTRO ? f.outro : itens[a].nome);
  if (meu) {
    return (
      <Enviada
        ficha={meu}
        assunto={nomeDo(meu.assunto)}
        canal={canal}
        ambientacao={ambientacao}
        aoAgendar={
          estado.modulos.agendamento &&
          (() => aoAbrir("agendamento", { toque: { mensagem: meu.assunto === undefined ? "" : nomeDo(meu.assunto), entorno: "" } }))
        }
        aoOutra={() => {
          setRegistro(undefined);
          setAssunto(undefined);
          setCidade(undefined);
        }}
        aoFechar={aoFechar}
      />
    );
  }

  async function enviar(urgencia: Urgencia) {
    if (!nome.conferir()) return;
    setEnviando(true);
    setRecusa(undefined);
    const dados = { ...(assunto !== undefined && assunto !== OUTRO && { assunto }), cidade, urgencia, ...nome.dados };
    const r = await canal.enviar("triagem", "enviar", dados);
    setEnviando(false);
    if (r.tipo === "recusado") return setRecusa(textoDaRecusa(r.motivo, textos, config.idioma));
    setRegistro(r.id);
    aoRegistrar(r.id);
  }

  const passo = assunto === undefined ? 1 : cidade === undefined ? 2 : 3;
  const opcoes: { rotulo: string; aoTocar(): void; escolhido?: boolean }[] =
    passo === 1
      ? [...itensNaOrdem(itens).map(({ item, i }) => ({ rotulo: item.nome, aoTocar: () => setAssunto(i) })), { rotulo: f.outro, aoTocar: () => setAssunto(OUTRO) }]
      : passo === 2
        ? LUGARES.map((l) => ({ rotulo: nomeDoLugar(l, config, f), aoTocar: () => setCidade(l) }))
        : URGENCIAS.map((u) =>
            saida
              ? { rotulo: f[u], aoTocar: () => setPrazo(u), escolhido: prazo === u }
              : { rotulo: f[u], aoTocar: () => void enviar(u) },
          );
  const pergunta = [f.assunto, f.cidade, f.urgencia][passo - 1];

  return (
    <div className="apx-folha">
      <TopoDaFolha titulo={pergunta} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo" key={passo}>
        <div className="apx-passos" aria-label={preencher(f.passo, { n: passo })} role="img">
          {[1, 2, 3].map((n) => (
            <i key={n} data-feito={n <= passo ? "" : undefined} />
          ))}
        </div>
        {passo > 1 && (
          <p className="apx-det">{[nomeDo(assunto), cidade && nomeDoLugar(cidade, config, f)].filter(Boolean).join(" · ")}</p>
        )}
        {passo === 3 && nome.campo}
        <ul className="apx-lista" aria-label={pergunta}>
          {opcoes.map((o) => (
            <li key={o.rotulo}>
              <button
                type="button"
                className="apx-item"
                data-escolhido={o.escolhido ? "" : undefined}
                aria-pressed={o.escolhido}
                disabled={enviando}
                onClick={o.aoTocar}
              >
                <b>{o.rotulo}</b>
              </button>
            </li>
          ))}
        </ul>
        {recusa && (
          <p className="apx-alerta" role="status">
            {recusa}
          </p>
        )}
        <div className="apx-links">
          {passo > 1 && (
            <button type="button" onClick={() => (passo === 3 ? setCidade(undefined) : setAssunto(undefined))}>
              {f.voltar}
            </button>
          )}
          {estado.config.conversa && (
            <button
              type="button"
              onClick={() =>
                aoAbrir("conversa", "toque" in abertura ? abertura : { toque: { mensagem: "", entorno: "" } })
              }
            >
              {falas.ped.conversar}
            </button>
          )}
        </div>
      </div>
      {saida && passo === 3 && (
        <div className="apx-pe apx-pilha">
          <Confirmar
            saida={saida}
            idioma={config.idioma}
            negocio={ambientacao.negocio}
            conferir={nome.conferir}
            mensagem={
              prazo &&
              mensagemDeTriagem(config.idioma, {
                assunto: assunto === OUTRO ? undefined : nomeDo(assunto),
                lugar: nomeDoLugar(cidade!, config, f),
                prazo: f[prazo],
                nome: nome.dados.nome,
              })
            }
          />
        </div>
      )}
    </div>
  );
}

function Enviada({
  ficha,
  assunto,
  canal,
  ambientacao,
  aoAgendar,
  aoOutra,
  aoFechar,
}: Pick<PropsFolha, "canal" | "ambientacao" | "aoFechar"> & {
  ficha: Ficha;
  assunto: string;
  aoAgendar?: () => void;
  aoOutra(): void;
}) {
  const { estado, pendentes, situacao } = useCanal(canal);
  const { textos } = ambientacao;
  const config = estado.config.triagem!;
  const f = falasDe(config.idioma).tri;
  const guardado = pendentes.includes(ficha.id) && situacao === "reconectando";
  return (
    <div className="apx-folha" data-curta="">
      <TopoDaFolha titulo={f.enviado} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <div className="apx-cartao apx-pilha">
          <p className="apx-oque">{assunto}</p>
          <p className="apx-det">{[nomeDoLugar(ficha.cidade, config, f), f[ficha.urgencia]].join(" · ")}</p>
        </div>
        <p role="status">{guardado ? textos.guardado : ficha.lida ? f.foiLida : f.enviadoTexto}</p>
      </div>
      <div className="apx-pe apx-pilha">
        {aoAgendar && (
          <button type="button" className="apx-botao" onClick={aoAgendar}>
            {f.agendar}
          </button>
        )}
        <div className="apx-botoes">
          <button type="button" className="apx-botao" data-leve="" onClick={aoOutra}>
            {f.outra}
          </button>
          <button type="button" className="apx-botao" data-leve="" onClick={aoFechar}>
            {textos.voltarAoSite}
          </button>
        </div>
      </div>
    </div>
  );
}
