"use client";

import { useState } from "react";

import { formatarPrecoServico } from "@/lib/demos/precos";
import { falasDe } from "@/lib/simulacao/falas";
import {
  editavel,
  itensDoSite,
  MAX_NOME_ITEM,
  novosNoSite,
  VALOR_ITEM,
  type ConfigSite,
  type EdicaoDeItem,
  type EstadoSite,
} from "@/lib/simulacao/modulos/site";
import type { Marca } from "@/lib/simulacao/ramos";

import type { Mandar } from "./Tela";
import { lerValor, valorParaDigitar } from "./valor";

interface Linha {
  i: number;
  nome: string;
  preco?: string;
  valorCent?: number;
  edicao: EdicaoDeItem | undefined;
  novo: boolean;
}

/** O que ele oferece: nome, preço, oferta e o que não se escolhe hoje. O novo primeiro. */
export function Itens({ config, site, mandar }: { config: ConfigSite; site: EstadoSite; mandar: Mandar }) {
  const { site: f, gestor: g } = falasDe(config.idioma);
  const [aberto, setAberto] = useState<number>();
  const escrever = (cent: number) => formatarPrecoServico({ preco: "", precoValor: cent / 100 }, config.idioma, config.moeda);
  const agora = itensDoSite(config, site);
  const linhas: Linha[] = [
    ...novosNoSite(site).map(({ k, novo }): Linha => {
      const { nome, valorCent } = novo;
      return { i: config.itens.length + k, nome, valorCent, ...(valorCent && { preco: escrever(valorCent) }), edicao: novo, novo: true };
    }),
    ...config.itens.flatMap((original, i): Linha[] => {
      const { nome, preco, valorCent } = agora[i];
      return editavel(original) ? [{ i, nome, preco, valorCent, edicao: site.itens[i], novo: false }] : [];
    }),
  ];
  if (linhas.length === 0) return null;

  const situacao = ({ edicao, novo }: Linha) =>
    edicao?.vendido
      ? g.marcas[edicao.marca ?? "vendido"]
      : edicao?.antesCent && config.ramo?.oferta
        ? g.ofertas[config.ramo.oferta]
        : novo
          ? g.novo
          : edicao && f.mudado;

  return (
    <section aria-label={f.itens}>
      <h2 className="apx-h2">{linhas.some((l) => l.valorCent) ? f.itens : f.soNomes}</h2>
      <ul className="apx-lista">
        {linhas.map((linha) => {
          const { i, nome, preco, edicao, novo } = linha;
          const dito = situacao(linha);
          return (
            <li key={i}>
              <button
                type="button"
                className="apx-item"
                aria-expanded={aberto === i}
                data-escolhido={aberto === i ? "" : undefined}
                onClick={() => setAberto(aberto === i ? undefined : i)}
              >
                <b>
                  {nome}
                  {dito && <small>{dito}</small>}
                </b>
                {preco && (
                  <span>
                    {edicao?.antesCent && <s>{escrever(edicao.antesCent)}</s>} {preco}
                  </span>
                )}
              </button>
              {aberto === i && (
                <EditarItem
                  // Desfazer tudo com a linha aberta traz os campos de volta.
                  key={JSON.stringify(edicao ?? 0)}
                  linha={linha}
                  config={config}
                  escrever={escrever}
                  aoSalvar={async (dados) => {
                    if (await mandar("editar", { item: i, ...dados })) setAberto(undefined);
                  }}
                  aoMarcar={(marca, vendido) => mandar("vender", { item: i, vendido, marca })}
                  aoTirar={
                    novo
                      ? () => {
                          setAberto(undefined);
                          void mandar("remover", { item: i });
                        }
                      : undefined
                  }
                />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function EditarItem({
  linha: { nome: nomeAtual, valorCent, edicao = {} },
  config: { idioma, ramo, catalogo },
  escrever,
  aoSalvar,
  aoMarcar,
  aoTirar,
}: {
  linha: Linha;
  config: ConfigSite;
  escrever(cent: number): string;
  aoSalvar(dados: { nome?: string; valorCent?: number; promo?: true }): void;
  aoMarcar(marca: Marca, vendido: boolean): void;
  aoTirar?(): void;
}) {
  const { site: f, gestor: g } = falasDe(idioma);
  const [nome, setNome] = useState(nomeAtual);
  const [preco, setPreco] = useState(() => (valorCent ? valorParaDigitar(valorCent, idioma) : ""));
  const [emOferta, setEmOferta] = useState(false);
  const novoValor = valorCent === undefined ? undefined : lerValor(preco);
  const antes = edicao.antesCent ?? valorCent;
  const naFaixa = novoValor !== undefined && novoValor >= VALOR_ITEM.min && novoValor <= VALOR_ITEM.max;
  const valorServe = valorCent === undefined || (naFaixa && (!emOferta || novoValor < antes!));
  const mudou = nome.trim() !== nomeAtual || (valorCent !== undefined && novoValor !== valorCent);
  const marcas: readonly Marca[] = ramo?.marcas ?? (catalogo ? ["vendido"] : []);
  const marcaAtual = edicao.vendido && (edicao.marca ?? "vendido");
  const oferta = valorCent !== undefined && ramo?.oferta;

  return (
    <form
      className="apx-editar"
      onSubmit={(e) => {
        e.preventDefault();
        if (!nome.trim() || !valorServe || !mudou) return;
        aoSalvar({
          nome: nome.trim(),
          ...(novoValor !== undefined && { valorCent: novoValor }),
          ...(emOferta && { promo: true }),
        });
      }}
    >
      <label>
        <span className="apx-rotulo">{f.nome}</span>
        <input className="apx-campo" value={nome} maxLength={MAX_NOME_ITEM} onChange={(e) => setNome(e.target.value)} />
      </label>
      {valorCent !== undefined && (
        <label>
          <span className="apx-rotulo">{emOferta ? g.precoNovo : f.preco}</span>
          <input
            className="apx-campo"
            inputMode="decimal"
            value={preco}
            maxLength={16}
            aria-invalid={!valorServe && (!emOferta || mudou)}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setPreco(e.target.value)}
          />
        </label>
      )}
      {oferta && (
        <div className="apx-pilha">
          <div className="apx-trilho">
            <button type="button" className="apx-opcao" aria-pressed={emOferta} onClick={() => setEmOferta(!emOferta)}>
              {g.ofertas[oferta]}
            </button>
            {edicao.antesCent && (
              <button type="button" className="apx-opcao" onClick={() => aoSalvar({ valorCent: edicao.antesCent })}>
                {g.voltarPreco.replace("{antes}", escrever(edicao.antesCent))}
              </button>
            )}
          </div>
          {emOferta && antes && <p className="apx-det">{g.ofertaMenor.replace("{antes}", escrever(antes))}</p>}
        </div>
      )}
      <button type="submit" className="apx-botao" disabled={!nome.trim() || !valorServe || !mudou}>
        {f.salvar}
      </button>
      {marcas.map((marca) => (
        <button key={marca} type="button" className="apx-botao" data-leve="" onClick={() => aoMarcar(marca, marcaAtual !== marca)}>
          {marcaAtual === marca ? g.desmarcar[marca] : g.marcar[marca]}
        </button>
      ))}
      {aoTirar && (
        <button type="button" className="apx-botao" data-leve="" onClick={aoTirar}>
          {g.tirarDoSite}
        </button>
      )}
    </form>
  );
}
