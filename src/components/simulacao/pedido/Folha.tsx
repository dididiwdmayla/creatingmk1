"use client";

import { useState } from "react";

import { falasDe } from "@/lib/simulacao/falas";
import { itemDoToque, itensNaOrdem, linhasDoCarrinho, type LinhaDoCarrinho } from "@/lib/simulacao/itens";
import { mensagemDePedido } from "@/lib/simulacao/mensagemPublica";
import { cobrancaAprovada } from "@/lib/simulacao/modulos/pagamento";
import {
  etapasDo,
  MAX_LINHAS,
  MAX_QTD,
  MODOS_PEDIDO,
  pedidoVivo,
  pedivel,
  type ConfigPedido,
  type ModoPedido,
  type Pedido,
} from "@/lib/simulacao/modulos/pedido";
import { preencher } from "@/lib/simulacao/texto";

import { useNome } from "../CampoNome";
import { FolhaEncerrada, TopoDaFolha, textoDaRecusa, useCanal, type Abertura, type PropsFolha } from "../comum";
import { emDinheiro } from "../pagamento/pecas";
import { Confirmar } from "../publico/Confirmar";
import { nomeDoStatus } from "./pecas";

/** Quantos de cada item do cardápio, e os lanches que vieram montados do carrinho da skin. */
interface Carrinho {
  qtd: Record<number, number>;
  montados: Exclude<LinhaDoCarrinho, { item: number }>[];
}

function carrinhoDe(abertura: Abertura, itens: Parameters<typeof itemDoToque>[1]): Carrinho {
  const vazio: Carrinho = { qtd: {}, montados: [] };
  if (!("toque" in abertura)) return vazio;
  const { toque } = abertura;
  if (toque.formulario) {
    for (const linha of linhasDoCarrinho(toque.mensagem, itens).slice(0, MAX_LINHAS)) {
      if (!("item" in linha)) vazio.montados.push(linha);
      else if (pedivel(itens[linha.item])) {
        vazio.qtd[linha.item] = Math.min(MAX_QTD, (vazio.qtd[linha.item] ?? 0) + linha.qtd);
      }
    }
    return vazio;
  }
  const item = itemDoToque(toque, itens);
  if (item !== undefined && pedivel(itens[item])) vazio.qtd[item] = 1;
  return vazio;
}

/**
 * O pedido no celular do cliente: cardápio, como receber, e o acompanhamento
 * da cozinha na mesma folha. Nada é digitado, nem o endereço.
 */
export function FolhaPedido({ canal, ambientacao, abertura, aoRegistrar, aoAbrir, aoFechar }: PropsFolha) {
  const { estado, situacao } = useCanal(canal);
  const itens = estado.config.agendamento!.itens;
  const { pedidos } = estado.modulos.pedido!;
  const [inicial] = useState(() => carrinhoDe(abertura, itens));
  const [registro, setRegistro] = useState<string | undefined>(() => {
    if ("rever" in abertura) return abertura.rever;
    // Tocou de novo num botão qualquer com o pedido andando: mostra onde ele está.
    const escolheu = Object.keys(inicial.qtd).length + inicial.montados.length > 0;
    return escolheu ? undefined : pedidos.findLast(pedidoVivo)?.id;
  });
  const meu = pedidos.find((p) => p.id === registro);

  if (situacao === "encerrada") return <FolhaEncerrada ambientacao={ambientacao} aoFechar={aoFechar} />;
  if (meu) {
    return (
      <Acompanhar
        pedido={meu}
        canal={canal}
        ambientacao={ambientacao}
        aoPagar={() => aoAbrir("pagamento", { rever: meu.id })}
        aoOutro={() => setRegistro(undefined)}
        aoFechar={aoFechar}
      />
    );
  }
  return (
    <Montar
      inicial={registro === undefined ? inicial : { qtd: {}, montados: [] }}
      modoInicial={"toque" in abertura ? MODOS_PEDIDO.find((m) => abertura.toque.marcados?.includes(m)) : undefined}
      canal={canal}
      ambientacao={ambientacao}
      aoConversar={
        estado.config.conversa &&
        (() => aoAbrir("conversa", "toque" in abertura ? abertura : { toque: { mensagem: "", entorno: "" } }))
      }
      aoFechar={aoFechar}
      aoPedir={(id) => {
        setRegistro(id);
        aoRegistrar(id);
      }}
    />
  );
}

function Montar({
  inicial,
  modoInicial,
  canal,
  ambientacao,
  aoConversar,
  aoFechar,
  aoPedir,
}: Pick<PropsFolha, "canal" | "ambientacao" | "aoFechar"> & {
  inicial: Carrinho;
  modoInicial?: ModoPedido;
  aoConversar?: () => void;
  aoPedir(id: string): void;
}) {
  const { estado } = useCanal(canal);
  const { textos, saida } = ambientacao;
  const config = estado.config.pedido!;
  const { itens, aberto } = estado.config.agendamento!;
  const falas = falasDe(config.idioma);
  const f = falas.ped;
  const espera = estado.modulos.site?.espera;
  const [qtd, setQtd] = useState(inicial.qtd);
  const [montados, setMontados] = useState(inicial.montados);
  // O carrinho do site já escolheu os itens: começa direto em como receber.
  const [fechando, setFechando] = useState(modoInicial !== undefined);
  const [modo, setModo] = useState<ModoPedido>(modoInicial ?? "entrega");
  const [enviando, setEnviando] = useState(false);
  const [recusa, setRecusa] = useState<string>();

  const doCardapio = itensNaOrdem(itens).flatMap(({ item, i }) => (pedivel(item) ? [{ ...item, i }] : []));
  // O que o botão do site já dizia vem primeiro: é o que a pessoa foi buscar.
  const lista = [...doCardapio].sort((a, b) => (inicial.qtd[b.i] ? 1 : 0) - (inicial.qtd[a.i] ? 1 : 0));
  const escolhidos = lista.filter((x) => qtd[x.i]);
  const total =
    escolhidos.reduce((t, x) => t + x.valorCent * qtd[x.i], 0) + montados.reduce((t, m) => t + m.valorCent * m.qtd, 0);
  const pausado = !!estado.modulos.pedido!.pausado;
  const parado = pausado ? f.pausadoTexto : aberto === false ? f.fechadoTexto : undefined;
  const vazio = total === 0;
  const etapaFinal = fechando && !vazio;

  const nome = useNome(estado, config.idioma);
  async function pedir() {
    if (!nome.conferir()) return;
    setEnviando(true);
    setRecusa(undefined);
    const linhas = [...escolhidos.map((x) => ({ item: x.i, qtd: qtd[x.i] })), ...montados];
    const r = await canal.enviar("pedido", "pedir", { linhas, modo, ...nome.dados });
    if (r.tipo !== "recusado") return aoPedir(r.id);
    setEnviando(false);
    setRecusa(textoDaRecusa(r.motivo, textos, config.idioma));
  }

  const passo = (nome: string, n: number, mudar: (n: number) => void) => (
    <div className="apx-passo">
      <button type="button" aria-label={preencher(f.menos, { item: nome })} disabled={n === 0} onClick={() => mudar(n - 1)}>
        −
      </button>
      <b aria-live="polite">{n}</b>
      <button type="button" aria-label={preencher(f.mais, { item: nome })} disabled={n >= MAX_QTD} onClick={() => mudar(n + 1)}>
        +
      </button>
    </div>
  );

  return (
    <div className="apx-folha">
      <TopoDaFolha titulo={etapaFinal ? f.como : f.titulo} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo" key={etapaFinal ? "fim" : "itens"}>
        {etapaFinal ? (
          <>
            <div className="apx-botoes" role="group" aria-label={f.como}>
              {MODOS_PEDIDO.map((m) => (
                <button key={m} type="button" className="apx-opcao apx-metade" aria-pressed={m === modo} onClick={() => setModo(m)}>
                  {f[m]}
                </button>
              ))}
            </div>
            {modo === "entrega" && saida && <p className="apx-det">{falas.pub.endereco}</p>}
            {modo === "entrega" && !saida && (
              <div className="apx-cartao apx-pilha">
                <p className="apx-det">{f.enderecoNota}</p>
                <p className="apx-oque">{f.endereco}</p>
              </div>
            )}
            {nome.campo}
            <Linhas
              config={config}
              linhas={[...escolhidos.map((x) => ({ nome: x.nome, valorCent: x.valorCent, qtd: qtd[x.i] })), ...montados]}
            />
          </>
        ) : (
          <>
            <ul className="apx-cardapio">
              {montados.map((m, n) => (
                <li key={`m${n}`}>
                  <div>
                    <p className="apx-oque">{m.nome}</p>
                    <p className="apx-det">{[emDinheiro(m.valorCent, config), m.obs].filter(Boolean).join(" · ")}</p>
                  </div>
                  {passo(m.nome, m.qtd, (novo) =>
                    setMontados(montados.flatMap((x) => (x !== m ? [x] : novo > 0 ? [{ ...m, qtd: novo }] : []))),
                  )}
                </li>
              ))}
              {lista.map((x) => (
                <li key={x.i}>
                  <div>
                    <p className="apx-oque">{x.nome}</p>
                    <p className="apx-det">
                      {x.precoAntes && <s>{x.precoAntes}</s>} {x.preco}
                    </p>
                  </div>
                  {passo(x.nome, qtd[x.i] ?? 0, (novo) => setQtd({ ...qtd, [x.i]: novo }))}
                </li>
              ))}
            </ul>
            {aoConversar && (
              <div className="apx-links">
                <button type="button" onClick={aoConversar}>
                  {f.conversar}
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <div className={etapaFinal && saida ? "apx-pe apx-pilha" : "apx-pe"}>
        <div aria-live="polite">
          {(parado || recusa) && <p className="apx-alerta">{parado ?? recusa}</p>}
          {espera && !parado && <p className="apx-det">{falas.gestor.esperaFaixa.replace("{n}", String(espera))}</p>}
          <p className="apx-soma">
            <span>{f.total}</span>
            <b>{emDinheiro(total, config)}</b>
          </p>
        </div>
        {etapaFinal && saida ? (
          <>
            <Confirmar
              saida={saida}
              idioma={config.idioma}
              negocio={ambientacao.negocio}
              conferir={nome.conferir}
              mensagem={mensagemDePedido(config.idioma, {
                linhas: [...escolhidos.map((x) => ({ nome: x.nome, qtd: qtd[x.i] })), ...montados],
                total: emDinheiro(total, config),
                modo: f[modo],
                nome: nome.dados.nome,
              })}
            />
            <button type="button" className="apx-botao" data-leve="" onClick={() => setFechando(false)}>
              {f.mudar}
            </button>
          </>
        ) : etapaFinal ? (
          <div className="apx-botoes">
            <button type="button" className="apx-botao" data-leve="" onClick={() => setFechando(false)}>
              {f.mudar}
            </button>
            <button type="button" className="apx-botao" disabled={enviando || !!parado} onClick={pedir}>
              {enviando ? textos.enviando : f.fechar}
            </button>
          </div>
        ) : (
          <button type="button" className="apx-botao" disabled={vazio || !!parado} onClick={() => setFechando(true)}>
            {f.continuar}
          </button>
        )}
      </div>
    </div>
  );
}

function Linhas({
  linhas,
  config,
}: {
  linhas: readonly { nome: string; valorCent: number; qtd: number; obs?: string }[];
  config: ConfigPedido;
}) {
  return (
    <ul className="apx-conta">
      {linhas.map((l, i) => (
        <li key={i}>
          <span>
            {l.qtd}× {l.nome}
            {l.obs && <small>{l.obs}</small>}
          </span>
          <b>{emDinheiro(l.valorCent * l.qtd, config)}</b>
        </li>
      ))}
    </ul>
  );
}

function Acompanhar({
  pedido,
  canal,
  ambientacao,
  aoPagar,
  aoOutro,
  aoFechar,
}: Pick<PropsFolha, "canal" | "ambientacao" | "aoFechar"> & {
  pedido: Pedido;
  aoPagar(): void;
  aoOutro(): void;
}) {
  const { estado, pendentes, situacao } = useCanal(canal);
  const { textos } = ambientacao;
  const config = estado.config.pedido!;
  const f = falasDe(config.idioma).ped;
  const pago = !!cobrancaAprovada(estado, pedido.id);
  const guardado = pendentes.includes(pedido.id) && situacao === "reconectando";
  const recusado = pedido.status === "recusado";
  const cobrar = !!estado.modulos.pagamento && !pago && !recusado && !guardado;
  const etapas = etapasDo(pedido);
  const onde = etapas.indexOf(pedido.status);

  return (
    <div className="apx-folha" data-curta="">
      <TopoDaFolha titulo={nomeDoStatus(pedido, f)} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <p className="apx-det" role="status">
          {preencher(f.numero, { n: pedido.numero })}
          {guardado && ` · ${textos.guardado}`}
          {pago && ` · ${f.pago}`}
        </p>
        {recusado ? (
          <p>{f.recusadoTexto}</p>
        ) : (
          <ol className="apx-etapas" aria-live="polite">
            {etapas.map((etapa, i) => (
              <li key={etapa} data-feita={i <= onde ? "" : undefined} aria-current={i === onde ? "step" : undefined}>
                {nomeDoStatus({ status: etapa, modo: pedido.modo }, f)}
              </li>
            ))}
          </ol>
        )}
        <Linhas config={config} linhas={pedido.linhas} />
        <p className="apx-det">
          {pedido.modo === "entrega" ? `${f.entrega}: ${f.endereco} (${f.enderecoNota.toLowerCase()})` : f.retirada}
        </p>
      </div>
      <div className="apx-pe apx-pilha">
        {cobrar && (
          <>
            <button type="button" className="apx-botao" onClick={aoPagar}>
              {preencher(f.pagarAgora, { valor: emDinheiro(pedido.totalCent, config) })}
            </button>
            <p className="apx-det">{f.pagarDepois}</p>
          </>
        )}
        <div className="apx-botoes">
          <button type="button" className="apx-botao" data-leve="" onClick={aoOutro}>
            {f.outro}
          </button>
          <button type="button" className="apx-botao" data-leve="" onClick={aoFechar}>
            {textos.voltarAoSite}
          </button>
        </div>
      </div>
    </div>
  );
}
