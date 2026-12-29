"use client";

import { useRef, useState } from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarQuando } from "@/lib/simulacao/formato";
import { itemDoToque, itemUnico, itensNaOrdem } from "@/lib/simulacao/itens";
import { mensagemDeOrcamento } from "@/lib/simulacao/mensagemPublica";
import { MAX_SERVICOS, PORTES, type Orcamento, type Porte } from "@/lib/simulacao/modulos/orcamento";

import { useNome } from "../CampoNome";
import { FolhaEncerrada, TopoDaFolha, textoDaRecusa, useAgoraDaSessao, useCanal, type PropsFolha } from "../comum";
import { prepararFoto } from "../conversa/foto";
import { emDinheiro } from "../pagamento/pecas";
import { PrecoDoItem } from "../PrecoDoItem";
import { Confirmar } from "../publico/Confirmar";
import { Foto, nomeDoPorte } from "./pecas";

/** O pedido de orçamento: serviços, tamanho e uma foto. A resposta chega aqui. */
export function FolhaOrcamento(props: PropsFolha) {
  const { canal, ambientacao, abertura, aoRegistrar, aoAbrir, aoFechar } = props;
  const { estado, situacao } = useCanal(canal);
  const { orcamentos } = estado.modulos.orcamento!;
  const [registro, setRegistro] = useState<string | undefined>(() =>
    "rever" in abertura
      ? abertura.rever
      : // Um pedido em aberto: o botão do site volta para ele.
        orcamentos.findLast((o) => o.status === "pedido" || o.status === "respondido")?.id,
  );
  const meu = orcamentos.find((o) => o.id === registro);
  if (situacao === "encerrada") return <FolhaEncerrada ambientacao={ambientacao} aoFechar={aoFechar} />;
  if (meu) {
    return (
      <Resposta
        orcamento={meu}
        canal={canal}
        ambientacao={ambientacao}
        aoVer={(id) => aoAbrir("agendamento", { rever: id })}
        aoOutro={() => setRegistro(undefined)}
        aoFechar={aoFechar}
      />
    );
  }
  return (
    <Pedir
      {...props}
      aoRegistrar={(id) => {
        setRegistro(id);
        aoRegistrar(id);
      }}
    />
  );
}

function Pedir({ canal, ambientacao, abertura, aoRegistrar, aoAbrir, aoFechar }: PropsFolha) {
  const { estado } = useCanal(canal);
  const nome = useNome(estado, ambientacao.idioma);
  const { textos, saida } = ambientacao;
  const config = estado.config.orcamento!;
  const { itens } = estado.config.agendamento!;
  const falas = falasDe(config.idioma);
  const f = falas.orc;
  const [servicos, setServicos] = useState<readonly number[]>(() => {
    const unico = itemUnico(itens);
    if (unico !== undefined) return [unico];
    const citado = "toque" in abertura ? itemDoToque(abertura.toque, itens) : undefined;
    return citado === undefined ? [] : [citado];
  });
  const [porte, setPorte] = useState<Porte>();
  const [foto, setFoto] = useState<string>();
  const [subindo, setSubindo] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [recusa, setRecusa] = useState<string>();
  const campo = useRef<HTMLInputElement>(null);
  const tituloFoto = config.medida === "tamanho" ? f.tamanhoFoto : f.foto;

  async function escolherFoto(arquivo: File | undefined) {
    if (!arquivo) return;
    setSubindo(true);
    setRecusa(undefined);
    // Reduzida no aparelho, antes de sair dele.
    const pronta = await prepararFoto(arquivo);
    const id = pronta && (await canal.arquivos.enviar(pronta));
    setSubindo(false);
    if (id) setFoto(id);
    else setRecusa(falas.app.arquivoFalhou);
  }
  async function pedir() {
    if (!nome.conferir()) return;
    setEnviando(true);
    setRecusa(undefined);
    const r = await canal.enviar("orcamento", "pedir", { servicos, porte, ...(foto && { foto }), ...nome.dados });
    if (r.tipo !== "recusado") return aoRegistrar(r.id);
    setEnviando(false);
    setRecusa(textoDaRecusa(r.motivo, textos, config.idioma));
  }

  return (
    <div className="apx-folha">
      <TopoDaFolha titulo={f.chamada} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <section className="apx-secao" role="group" aria-label={f[config.medida]}>
          <h3 className="apx-rotulo">{f[config.medida]}</h3>
          <div className="apx-tres">
            {PORTES.map((p) => (
              <button key={p} type="button" className="apx-opcao" aria-pressed={porte === p} onClick={() => setPorte(p)}>
                {nomeDoPorte(p, config, f)}
              </button>
            ))}
          </div>
        </section>
        {/* Na página pública não há para onde subir a foto: ela vai na conversa. */}
        {!saida && (
          <section className="apx-secao">
            <h3 className="apx-rotulo">{tituloFoto}</h3>
            {foto && <Foto id={foto} arquivos={canal.arquivos} falas={falas} />}
            {/* Não é um campo de texto: abre a câmera ou a galeria. */}
            <input
              ref={campo}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                void escolherFoto(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button type="button" className="apx-botao" data-leve="" disabled={subindo} onClick={() => campo.current?.click()}>
              {subindo ? f.preparando : foto ? f.trocar : f.adicionar}
            </button>
            {foto ? (
              <div className="apx-links">
                <button type="button" onClick={() => setFoto(undefined)}>
                  {f.tirar}
                </button>
              </div>
            ) : (
              <p className="apx-det">{f.opcional}</p>
            )}
          </section>
        )}
        <section className="apx-secao" role="group" aria-label={f.servicos}>
          <h3 className="apx-rotulo">{f.servicos}</h3>
          <ul className="apx-lista">
            {itensNaOrdem(itens).map(({ item, i }) => {
              const dentro = servicos.includes(i);
              return (
                <li key={i}>
                  <button
                    type="button"
                    className="apx-item"
                    data-escolhido={dentro ? "" : undefined}
                    aria-pressed={dentro}
                    disabled={itemUnico(itens) !== undefined || !!item.vendido || (!dentro && servicos.length >= MAX_SERVICOS)}
                    onClick={() => setServicos(dentro ? servicos.filter((s) => s !== i) : [...servicos, i])}
                  >
                    <b>{item.nome}</b>
                    <PrecoDoItem item={item} idioma={config.idioma} />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
        {nome.campo}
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
        <div aria-live="polite">
          {recusa ? (
            <p className="apx-alerta">{recusa}</p>
          ) : (
            <p className="apx-resumo">
              {[porte !== undefined && nomeDoPorte(porte, config, f), ...servicos.map((i) => itens[i].nome)]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
        {saida ? (
          <Confirmar
            saida={saida}
            idioma={config.idioma}
            negocio={ambientacao.negocio}
            conferir={nome.conferir}
            mensagem={
              porte === undefined || servicos.length === 0
                ? undefined
                : mensagemDeOrcamento(config.idioma, {
                    servicos: servicos.map((i) => itens[i].nome),
                    medida: f[config.medida],
                    porte: nomeDoPorte(porte, config, f),
                    nome: nome.dados.nome,
                  })
            }
          />
        ) : (
          <button
            type="button"
            className="apx-botao"
            disabled={porte === undefined || servicos.length === 0 || subindo || enviando}
            onClick={pedir}
          >
            {enviando ? textos.enviando : f.enviar}
          </button>
        )}
      </div>
    </div>
  );
}

function Resposta({
  orcamento,
  canal,
  ambientacao,
  aoVer,
  aoOutro,
  aoFechar,
}: Pick<PropsFolha, "canal" | "ambientacao" | "aoFechar"> & {
  orcamento: Orcamento;
  aoVer(agendamento: string): void;
  aoOutro(): void;
}) {
  const { estado, pendentes, situacao } = useCanal(canal);
  const agora = useAgoraDaSessao(canal);
  const { textos, idioma } = ambientacao;
  const config = estado.config.orcamento!;
  const { itens, offsetMin } = estado.config.agendamento!;
  const falas = falasDe(config.idioma);
  const f = falas.orc;
  const [enviando, setEnviando] = useState(false);
  const [recusa, setRecusa] = useState<string>();
  const { id, status, valorCent, inicio, foto } = orcamento;
  const guardado = pendentes.includes(id) && situacao === "reconectando";

  async function responder(tipo: "aceitar" | "recusar") {
    setEnviando(true);
    setRecusa(undefined);
    const r = await canal.enviar("orcamento", tipo, { id, ...(tipo === "aceitar" && { valorCent, inicio }) });
    setEnviando(false);
    if (r.tipo === "recusado") setRecusa(textoDaRecusa(r.motivo, textos, config.idioma));
  }

  const titulo = { pedido: f.enviado, respondido: f.resposta, aceito: f.aceito, recusado: f.recusado }[status];
  return (
    <div className="apx-folha" data-curta="">
      <TopoDaFolha titulo={titulo} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        {valorCent !== undefined && inicio !== undefined && status !== "recusado" && (
          <div className="apx-cartao apx-pilha apx-muda" key={`${valorCent}${inicio}`}>
            <p className="apx-valor">{emDinheiro(valorCent, config)}</p>
            <p className="apx-quando">
              {formatarQuando(inicio, diaDe(minutoLocal(agora, offsetMin)), idioma, textos)}
            </p>
          </div>
        )}
        <div className="apx-pilha">
          <p className="apx-oque">{orcamento.servicos.map((i) => itens[i].nome).join(" + ")}</p>
          <p className="apx-det">{nomeDoPorte(orcamento.porte, config, f)}</p>
        </div>
        {foto && status === "pedido" && <Foto id={foto} arquivos={canal.arquivos} falas={falas} />}
        {status === "pedido" && (
          <p role="status">{guardado ? textos.guardado : f.espera}</p>
        )}
        {status === "recusado" && <p role="status">{f.recusadoTexto}</p>}
      </div>
      <div className="apx-pe apx-pilha">
        {recusa && (
          <p className="apx-alerta" role="status">
            {recusa}
          </p>
        )}
        {status === "respondido" ? (
          <>
            <button type="button" className="apx-botao" disabled={enviando} onClick={() => responder("aceitar")}>
              {enviando ? textos.enviando : f.aceitar}
            </button>
            <button type="button" className="apx-botao" data-leve="" disabled={enviando} onClick={() => responder("recusar")}>
              {f.recusar}
            </button>
          </>
        ) : (
          <>
            {status === "aceito" && (
              <button type="button" className="apx-botao" onClick={() => aoVer(orcamento.agendamento!)}>
                {f.ver}
              </button>
            )}
            {status !== "pedido" && (
              <button type="button" className="apx-botao" data-leve="" onClick={aoOutro}>
                {f.outro}
              </button>
            )}
            <button type="button" className="apx-botao" data-leve="" onClick={aoFechar}>
              {textos.voltarAoSite}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
