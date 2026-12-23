"use client";

import { useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import { MAX_AVISO, MAX_NOME_ITEM, editavel, itensDoSite, mudouAlgo, VALOR_ITEM } from "@/lib/simulacao/modulos/site";

import { textoDaRecusa, useCanal, type PropsPainelModulo } from "../comum";
import { lerValor, valorParaDigitar } from "./valor";

/** "Meu site": o dono muda, e o celular do cliente muda junto. */
export function TelaSite({ canal, ambientacao }: Omit<PropsPainelModulo, "agora">) {
  const { estado } = useCanal(canal);
  const config = estado.config.site!;
  const site = estado.modulos.site!;
  const f = falasDe(config.idioma).site;
  const [aviso, setAviso] = useState(site.aviso ?? "");
  const [aberto, setAberto] = useState<number>();
  const [recusa, setRecusa] = useState<string>();

  async function mandar(tipo: string, dados: Record<string, unknown> = {}): Promise<boolean> {
    setRecusa(undefined);
    const r = await canal.enviar("site", tipo, dados);
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, ambientacao.textos, config.idioma));
    return r.tipo !== "recusado";
  }

  const itens = itensDoSite(config, site);
  const visiveis = config.itens.flatMap((original, i) => (editavel(original) ? [{ i, original, agora: itens[i] }] : []));
  const situacoes = [
    { rotulo: f.aberto, valor: true },
    { rotulo: f.fechado, valor: false },
    { rotulo: f.automatico, valor: undefined },
  ];
  const mudou = mudouAlgo(site);

  return (
    <>
      <p className="apx-det">
        {f.dica} {f.soAqui}
      </p>
      {recusa && (
        <p className="apx-alerta" role="status">
          {recusa}
        </p>
      )}
      <section aria-label={f.agora}>
        <h2 className="apx-rotulo">{f.agora}</h2>
        <div className="apx-tres">
          {situacoes.map(({ rotulo, valor }) => (
            <button
              key={rotulo}
              type="button"
              className="apx-opcao"
              aria-pressed={site.aberto === valor}
              onClick={() => mandar("aberto", valor === undefined ? {} : { valor })}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </section>

      <section aria-label={f.avisoTitulo} className="apx-pilha">
        <h2 className="apx-rotulo">{f.avisoTitulo}</h2>
        <input
          className="apx-campo"
          value={aviso}
          maxLength={MAX_AVISO}
          placeholder={f.avisoCampo}
          aria-label={f.avisoCampo}
          enterKeyHint="done"
          onChange={(e) => setAviso(e.target.value)}
        />
        <div className="apx-trilho">
          {[f.avisoFecha, f.avisoVaga, f.avisoFeriado].map((pronto) => (
            <button key={pronto} type="button" className="apx-opcao" aria-pressed={aviso === pronto} onClick={() => setAviso(pronto)}>
              {pronto}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="apx-botao"
          disabled={!aviso.trim() || aviso.trim() === site.aviso}
          onClick={() => mandar("aviso", { texto: aviso })}
        >
          {site.aviso && aviso.trim() === site.aviso ? f.noAr : f.publicar}
        </button>
        {site.aviso && (
          <div className="apx-links">
            <button
              type="button"
              onClick={() => {
                setAviso("");
                void mandar("aviso", { texto: "" });
              }}
            >
              {f.tirarAviso}
            </button>
          </div>
        )}
      </section>

      {visiveis.length > 0 && (
        <section aria-label={f.itens}>
          <h2 className="apx-rotulo">{visiveis.some(({ original }) => original.valorCent) ? f.itens : f.soNomes}</h2>
          <ul className="apx-lista">
            {visiveis.map(({ i, original, agora }) => (
              <li key={i}>
                <button
                  type="button"
                  className="apx-item"
                  aria-expanded={aberto === i}
                  data-escolhido={aberto === i ? "" : undefined}
                  onClick={() => setAberto(aberto === i ? undefined : i)}
                >
                  <b>
                    {agora.nome}
                    {site.itens[i] && <small>{agora.vendido ? falasDe(config.idioma).prop.vendido : f.mudado}</small>}
                  </b>
                  {agora.preco && <span>{agora.preco}</span>}
                </button>
                {aberto === i && (
                  <EditarItem
                    // Desfazer tudo com a linha aberta traz os campos de volta.
                    key={JSON.stringify(site.itens[i] ?? 0)}
                    nome={agora.nome}
                    valorCent={original.valorCent && agora.valorCent}
                    vendido={config.catalogo && !!agora.vendido}
                    f={f}
                    idioma={config.idioma}
                    aoSalvar={async (dados) => {
                      if (await mandar("editar", { item: i, ...dados })) setAberto(undefined);
                    }}
                    aoVender={(vendido) => mandar("vender", { item: i, vendido })}
                  />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <button
        type="button"
        className="apx-botao"
        data-leve=""
        disabled={!mudou}
        onClick={async () => {
          if (await mandar("desfazer")) setAviso("");
        }}
      >
        {mudou ? f.desfazer : f.comoEra}
      </button>
    </>
  );
}

function EditarItem({
  nome: nomeAtual,
  valorCent,
  vendido,
  f,
  idioma,
  aoSalvar,
  aoVender,
}: {
  nome: string;
  valorCent: number | undefined;
  /** `undefined`: esta skin não é catálogo. */
  vendido: boolean | undefined;
  f: ReturnType<typeof falasDe>["site"];
  idioma: string;
  aoSalvar(dados: { nome?: string; valorCent?: number }): void;
  aoVender(vendido: boolean): void;
}) {
  const [nome, setNome] = useState(nomeAtual);
  const [preco, setPreco] = useState(() => (valorCent ? valorParaDigitar(valorCent, idioma) : ""));
  const novoValor = valorCent === undefined ? undefined : lerValor(preco);
  const valorServe =
    valorCent === undefined || (novoValor !== undefined && novoValor >= VALOR_ITEM.min && novoValor <= VALOR_ITEM.max);
  const mudou = nome.trim() !== nomeAtual || (valorCent !== undefined && novoValor !== valorCent);

  return (
    <form
      className="apx-editar"
      onSubmit={(e) => {
        e.preventDefault();
        if (nome.trim() && valorServe && mudou) {
          aoSalvar({ nome: nome.trim(), ...(novoValor !== undefined && { valorCent: novoValor }) });
        }
      }}
    >
      <label>
        <span className="apx-rotulo">{f.nome}</span>
        <input className="apx-campo" value={nome} maxLength={MAX_NOME_ITEM} onChange={(e) => setNome(e.target.value)} />
      </label>
      {valorCent !== undefined && (
        <label>
          <span className="apx-rotulo">{f.preco}</span>
          <input
            className="apx-campo"
            inputMode="decimal"
            value={preco}
            maxLength={16}
            aria-invalid={!valorServe}
            onFocus={(e) => e.target.select()}
            onChange={(e) => setPreco(e.target.value)}
          />
        </label>
      )}
      <button type="submit" className="apx-botao" disabled={!nome.trim() || !valorServe || !mudou}>
        {f.salvar}
      </button>
      {vendido !== undefined && (
        <button type="button" className="apx-botao" data-leve="" onClick={() => aoVender(!vendido)}>
          {vendido ? f.voltarVenda : f.vender}
        </button>
      )}
    </form>
  );
}
