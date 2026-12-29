"use client";

import { useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import { itemDoToque, itensNaOrdem } from "@/lib/simulacao/itens";
import { mensagemDeProposta } from "@/lib/simulacao/mensagemPublica";
import { limitesDaProposta, naMesa, negociavel, vezDe, type Negociacao } from "@/lib/simulacao/modulos/proposta";
import { preencher } from "@/lib/simulacao/texto";

import { useNome } from "../CampoNome";
import { FolhaEncerrada, TopoDaFolha, textoDaRecusa, useCanal, type PropsFolha } from "../comum";
import { diferencaEmTexto, emDinheiroRedondo, EscolherValor } from "../EscolherValor";
import { PrecoDoItem } from "../PrecoDoItem";
import { Confirmar } from "../publico/Confirmar";
import { Lances, Responder } from "./Mesa";

/**
 * O item que chamou a atenção, e as duas coisas que a pessoa quer fazer com
 * ele: marcar a visita ou dizer quanto paga. A negociação segue aqui mesmo.
 */
export function FolhaProposta({ canal, ambientacao, abertura, aoRegistrar, aoAbrir, aoFechar }: PropsFolha) {
  const { estado, situacao } = useCanal(canal);
  const nome = useNome(estado, ambientacao.idioma);
  const { textos, saida } = ambientacao;
  const config = estado.config.proposta!;
  const { itens, vocabulario } = estado.config.agendamento!;
  const { negociacoes } = estado.modulos.proposta!;
  const falas = falasDe(config.idioma);
  const f = falas.prop;
  const [registro, setRegistro] = useState("rever" in abertura ? abertura.rever : undefined);
  const [item, setItem] = useState(() => {
    if (!("toque" in abertura)) return undefined;
    const citado = itemDoToque(abertura.toque, itens);
    return citado !== undefined && negociavel(itens[citado]) ? citado : undefined;
  });
  const [valor, setValor] = useState<number>();
  const [enviando, setEnviando] = useState(false);
  const [recusa, setRecusa] = useState<string>();

  if (situacao === "encerrada") return <FolhaEncerrada ambientacao={ambientacao} aoFechar={aoFechar} />;
  const agenda = estado.modulos.agendamento && textos.vocabulario[vocabulario];
  const marcar = (qual: number | undefined) =>
    aoAbrir("agendamento", { toque: { mensagem: qual === undefined ? "" : itens[qual].nome, entorno: "" } });

  const meu =
    negociacoes.find((n) => n.id === registro) ??
    // Voltou ao mesmo carro com a proposta na mesa: continua de onde parou.
    negociacoes.find((n) => n.item === item && n.status === "aberta");
  if (meu) {
    return (
      <Andamento
        negociacao={meu}
        canal={canal}
        ambientacao={ambientacao}
        acaoAgendar={agenda?.acao}
        aoAgendar={() => marcar(meu.item)}
        aoOutra={() => {
          setItem(meu.item);
          setValor(undefined);
          setRegistro(undefined);
        }}
        aoFechar={aoFechar}
      />
    );
  }

  const alvo = item === undefined ? undefined : itens[item];
  const anunciado = alvo?.valorCent;
  const cent = valor ?? anunciado ?? 0;

  async function propor() {
    if (!nome.conferir()) return;
    setEnviando(true);
    setRecusa(undefined);
    const r = await canal.enviar("proposta", "propor", { item, valorCent: cent, ...nome.dados });
    setEnviando(false);
    if (r.tipo === "recusado") return setRecusa(textoDaRecusa(r.motivo, textos, config.idioma));
    setRegistro(r.id);
    aoRegistrar(r.id);
  }

  return (
    <div className="apx-folha">
      <TopoDaFolha titulo={f.titulo} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <section className="apx-secao" role="group" aria-label={f.qual}>
          <h3 className="apx-rotulo">{f.qual}</h3>
          <ul className="apx-lista">
            {itensNaOrdem(itens).map(({ item: opcao, i }) =>
              item === undefined || item === i ? (
                <li key={i}>
                  <button
                    type="button"
                    className="apx-item"
                    data-escolhido={item === i ? "" : undefined}
                    aria-pressed={item === i}
                    disabled={!negociavel(opcao)}
                    onClick={() => {
                      setItem(item === i ? undefined : i);
                      setValor(undefined);
                    }}
                  >
                    <b>{opcao.nome}</b>
                    <PrecoDoItem item={opcao} idioma={config.idioma} />
                  </button>
                </li>
              ) : null,
            )}
          </ul>
        </section>
        {anunciado !== undefined && (
          <EscolherValor
            cent={cent}
            aoMudar={setValor}
            limites={limitesDaProposta(anunciado)}
            anunciado={anunciado}
            moeda={config}
            f={f}
          />
        )}
        {anunciado !== undefined && nome.campo}
        {estado.config.conversa && (
          <div className="apx-links">
            <button
              type="button"
              onClick={() =>
                aoAbrir("conversa", "toque" in abertura ? abertura : { toque: { mensagem: "", entorno: "" } })
              }
            >
              {falas.ped.conversar}
            </button>
          </div>
        )}
      </div>
      <div className="apx-pe apx-pilha">
        {recusa && (
          <p className="apx-alerta" role="status">
            {recusa}
          </p>
        )}
        {saida ? (
          <Confirmar
            saida={saida}
            idioma={config.idioma}
            negocio={ambientacao.negocio}
            conferir={nome.conferir}
            mensagem={
              alvo?.preco && anunciado
                ? mensagemDeProposta(config.idioma, {
                    item: alvo.nome,
                    preco: alvo.preco,
                    valor: emDinheiroRedondo(cent, config),
                    nome: nome.dados.nome,
                  })
                : undefined
            }
          />
        ) : (
          <button type="button" className="apx-botao" disabled={!anunciado || enviando} onClick={propor}>
            {enviando ? textos.enviando : f.enviar}
          </button>
        )}
        {agenda && (
          <button type="button" className="apx-botao" data-leve="" onClick={() => marcar(item)}>
            {agenda.acao}
          </button>
        )}
      </div>
    </div>
  );
}

function Andamento({
  negociacao,
  canal,
  ambientacao,
  acaoAgendar,
  aoAgendar,
  aoOutra,
  aoFechar,
}: Pick<PropsFolha, "canal" | "ambientacao" | "aoFechar"> & {
  negociacao: Negociacao;
  acaoAgendar?: string;
  aoAgendar(): void;
  aoOutra(): void;
}) {
  const { estado, pendentes, situacao } = useCanal(canal);
  const { textos } = ambientacao;
  const config = estado.config.proposta!;
  const f = falasDe(config.idioma).prop;
  const alvo = estado.config.agendamento!.itens[negociacao.item];
  const valor = naMesa(negociacao).valorCent;
  const guardado = pendentes.includes(negociacao.id) && situacao === "reconectando";
  const minhaVez = vezDe(negociacao) === "cliente";
  const { status } = negociacao;
  const titulo =
    status === "aceita" ? f.aceita : status === "recusada" ? f.recusada : minhaVez ? f.contra : f.enviada;

  return (
    <div className="apx-folha" data-curta="">
      <TopoDaFolha titulo={titulo} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <div className="apx-pilha">
          <p className="apx-oque">{alvo.nome}</p>
          {alvo.preco && <p className="apx-det">{preencher(f.anunciado, { valor: alvo.preco })}</p>}
        </div>
        <Lances
          negociacao={negociacao}
          papel="cliente"
          nomes={{ cliente: f.voce, painel: ambientacao.negocio }}
          canal={canal}
        />
        <p role="status" className="apx-det">
          {guardado
            ? textos.guardado
            : status === "aceita"
              ? preencher(f.aceitaTexto, { valor: emDinheiroRedondo(valor, config) })
              : status === "recusada"
                ? f.recusadaTexto
                : minhaVez
                  ? alvo.valorCent && diferencaEmTexto(valor, alvo.valorCent, f, config.idioma)
                  : f.espera}
        </p>
      </div>
      <div className="apx-pe apx-pilha">
        {minhaVez && <Responder negociacao={negociacao} papel="cliente" canal={canal} ambientacao={ambientacao} />}
        {!minhaVez && acaoAgendar && status !== "recusada" && (
          <button type="button" className="apx-botao" data-leve={status === "aceita" ? undefined : ""} onClick={aoAgendar}>
            {acaoAgendar}
          </button>
        )}
        {status === "recusada" && negociavel(alvo) && (
          <button type="button" className="apx-botao" onClick={aoOutra}>
            {f.outra}
          </button>
        )}
        {!minhaVez && (
          <button type="button" className="apx-botao" data-leve="" onClick={aoFechar}>
            {textos.voltarAoSite}
          </button>
        )}
      </div>
    </div>
  );
}
