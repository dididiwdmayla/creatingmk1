"use client";

import { useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import {
  editavel,
  itensDoSite,
  MAX_AVISO,
  MAX_NOME_ITEM,
  mudouAlgo,
  VALOR_ITEM,
  type ConfigSite,
  type EstadoSite,
} from "@/lib/simulacao/modulos/site";

import { textoDaRecusa, useCanal, type PropsPainelModulo } from "../comum";
import { useArquivo } from "./envios";
import { Fotos } from "./Fotos";
import { lerValor, valorParaDigitar } from "./valor";
import { Vitrine } from "./Vitrine";

type Mandar = (tipo: string, dados?: Record<string, unknown>) => Promise<boolean>;
type FalasSite = ReturnType<typeof falasDe>["site"];

/**
 * A ABA "SITE": o dono cuida do site dele daqui, e o celular do cliente muda
 * junto. De cima para baixo: como está, o que vale agora, e o que ele vende.
 */
export function TelaSite({ canal, ambientacao, aoVerSite }: PropsPainelModulo & { aoVerSite?(): void }) {
  const { estado } = useCanal(canal);
  const config = estado.config.site!;
  const site = estado.modulos.site!;
  const f = falasDe(config.idioma).site;
  const [recusa, setRecusa] = useState<string>();

  const mandar: Mandar = async (tipo, dados = {}) => {
    setRecusa(undefined);
    const r = await canal.enviar("site", tipo, dados);
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, ambientacao.textos, config.idioma));
    return r.tipo !== "recusado";
  };
  const mudou = mudouAlgo(site);
  const capa = useArquivo(canal, site.fotos?.hero);

  return (
    <>
      <Vitrine estado={estado} ambientacao={ambientacao} foto={capa ?? ambientacao.foto} aoVerSite={aoVerSite} />
      <p className="apx-det">
        {f.dica} {f.soAqui}
      </p>
      {recusa && (
        <p className="apx-alerta" role="status">
          {recusa}
        </p>
      )}
      <Agora site={site} f={f} mandar={mandar} />
      <Fotos canal={canal} ambientacao={ambientacao} config={config} site={site} mandar={mandar} />
      <Itens config={config} site={site} f={f} mandar={mandar} />
      <button type="button" className="apx-botao" data-leve="" disabled={!mudou} onClick={() => mandar("desfazer")}>
        {mudou ? f.desfazer : f.comoEra}
      </button>
    </>
  );
}

/** Aberto ou fechado, e o aviso no alto do site. */
function Agora({ site, f, mandar }: { site: EstadoSite; f: FalasSite; mandar: Mandar }) {
  const [aviso, setAviso] = useState(site.aviso ?? "");
  // Tirado por fora daqui (Desfazer tudo), o campo esvazia junto.
  const [noAr, setNoAr] = useState(site.aviso);
  if (noAr !== site.aviso) {
    setNoAr(site.aviso);
    setAviso(site.aviso ?? "");
  }
  const situacoes = [
    { rotulo: f.aberto, valor: true },
    { rotulo: f.fechado, valor: false },
    { rotulo: f.automatico, valor: undefined },
  ];
  return (
    <section aria-label={f.agora}>
      <h2 className="apx-h2">{f.agora}</h2>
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
      <div className="apx-pilha apx-bloco-aviso">
        <h3 className="apx-rotulo">{f.avisoTitulo}</h3>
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
        {aviso.trim() && aviso.trim() !== site.aviso && (
          <button type="button" className="apx-botao" onClick={() => mandar("aviso", { texto: aviso })}>
            {f.publicar}
          </button>
        )}
        {site.aviso && (
          <div className="apx-links">
            <span className="apx-det">{f.noAr}</span>
            <button type="button" onClick={() => mandar("aviso", { texto: "" })}>
              {f.tirarAviso}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

/** O que ele oferece: nome, preço e o que já saiu. */
function Itens({ config, site, f, mandar }: { config: ConfigSite; site: EstadoSite; f: FalasSite; mandar: Mandar }) {
  const [aberto, setAberto] = useState<number>();
  const itens = itensDoSite(config, site);
  const visiveis = config.itens.flatMap((original, i) => (editavel(original) ? [{ i, original, agora: itens[i] }] : []));
  if (visiveis.length === 0) return null;
  return (
    <section aria-label={f.itens}>
      <h2 className="apx-h2">{visiveis.some(({ original }) => original.valorCent) ? f.itens : f.soNomes}</h2>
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
  f: FalasSite;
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
