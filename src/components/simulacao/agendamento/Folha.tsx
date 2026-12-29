"use client";

import { useEffect, useRef, useState } from "react";

import { diaDe, minutoLocal, situacaoDoHorario, vagaEm } from "@/lib/simulacao/agenda";
import { formatarQuando } from "@/lib/simulacao/formato";
import { itemDoToque, itemUnico, itensNaOrdem } from "@/lib/simulacao/itens";
import { mensagemDeHorario, type Periodo } from "@/lib/simulacao/mensagemPublica";
import { clienteDoHorario, nomeDoHorario, ocupaHorario, type Agendamento } from "@/lib/simulacao/modulos/agendamento";
import { preencher } from "@/lib/simulacao/texto";

import { FolhaEncerrada, TopoDaFolha, textoDaRecusa, useAgoraDaSessao, useCanal, type PropsFolha } from "../comum";
import { useNome } from "../CampoNome";
import { PrecoDoItem } from "../PrecoDoItem";
import { Confirmar } from "../publico/Confirmar";
import { diaDoPedido, SeletorPeriodo } from "../publico/SeletorPeriodo";
import { precoDoHorario } from "./preco";
import { sinalDe, type SinalDoHorario } from "./sinal";
import { SeletorHorario } from "./SeletorHorario";
import { textoDoStatus } from "./situacao";

/**
 * A folha do cliente. Uma tela só, sem passo a passo: do botão do site até
 * "Agendado" são no máximo quatro toques (serviço, dia, horário, agendar), e
 * dois quando o botão já dizia o serviço. Só o nome é digitado, uma vez.
 */
export function FolhaAgendamento({ canal, ambientacao, abertura, aoRegistrar, aoAbrir, aoFechar }: PropsFolha) {
  const { estado, situacao, pendentes } = useCanal(canal);
  const agora = useAgoraDaSessao(canal);
  const config = estado.config.agendamento!;
  const { lista } = estado.modulos.agendamento!;

  const [registro, setRegistro] = useState("rever" in abertura ? abertura.rever : null);
  const [item, setItem] = useState<number | null>(() => {
    const unico = itemUnico(config.itens);
    if (unico !== undefined) return unico;
    return "toque" in abertura ? (itemDoToque(abertura.toque, config.itens) ?? null) : null;
  });

  const meu = registro ? lista.find((a) => a.id === registro) : undefined;
  if (situacao === "encerrada") {
    return <FolhaEncerrada ambientacao={ambientacao} aoFechar={aoFechar} />;
  }
  if (meu) {
    return (
      <Confirmacao
        meu={meu}
        guardado={pendentes.includes(meu.id) && situacao === "reconectando"}
        agora={agora}
        ambientacao={ambientacao}
        config={config}
        status={textoDoStatus(estado, meu, ambientacao)}
        sinal={sinalDe(estado, meu)}
        preco={precoDoHorario(estado, meu)}
        aoPagar={() => aoAbrir("pagamento", { rever: meu.id })}
        aoFechar={aoFechar}
        aoRepetir={() => {
          // Recusado: mesmo serviço, só falta o horário. Outro: do começo.
          setItem(!ocupaHorario(meu) || itemUnico(config.itens) !== undefined ? meu.item : null);
          setRegistro(null);
        }}
      />
    );
  }
  return (
    <Escolha
      item={item}
      setItem={setItem}
      minuto={"toque" in abertura ? abertura.toque.minuto : undefined}
      canal={canal}
      agora={agora}
      ambientacao={ambientacao}
      aoFechar={aoFechar}
      aoAgendar={(id) => {
        setRegistro(id);
        aoRegistrar(id);
      }}
    />
  );
}

function Escolha({
  item,
  setItem,
  minuto,
  canal,
  agora,
  ambientacao,
  aoFechar,
  aoAgendar,
}: Pick<PropsFolha, "canal" | "ambientacao" | "aoFechar"> & {
  item: number | null;
  setItem(item: number | null): void;
  /** O horário tocado na agenda à vista: já chega escolhido. */
  minuto?: number;
  agora: number;
  aoAgendar(id: string): void;
}) {
  const { estado } = useCanal(canal);
  const { textos, idioma, saida } = ambientacao;
  const config = estado.config.agendamento!;
  // Enquanto envia, a agenda fica como estava no toque: o pedido já ocupa o
  // horário no estado local, e ele sumiria da grade antes da resposta.
  const [noToque, setNoToque] = useState<readonly Agendamento[] | null>(null);
  const enviando = noToque !== null;
  const lista = noToque ?? estado.modulos.agendamento!.lista;
  const { itens, profissionais, vocabulario } = config;
  const palavras = textos.vocabulario[vocabulario];

  const [pedido, setPedido] = useState<number | undefined>(undefined);
  // Tocado e já tomado (ou passado): entra assim mesmo, e a folha diz por quê.
  const [tocado] = useState(() =>
    minuto !== undefined && situacaoDoHorario(config, minuto, agora) !== "invalido" ? minuto : null,
  );
  const [dia, setDia] = useState<number | null>(tocado === null ? null : diaDe(tocado));
  const [escolhida, setEscolhida] = useState<number | null>(tocado);
  // Comércio sem horário conhecido: a pessoa diz o dia e o período, e ninguém promete vaga.
  const semHoras = saida?.horas === false;
  const [periodo, setPeriodo] = useState<Periodo>();
  const [recusa, setRecusa] = useState<string | null>(null);
  const nome = useNome(estado, idioma);
  const lugarDoNome = useRef<HTMLDivElement>(null);
  // Escolhido o horário, só falta o nome: ele sobe para a vista sozinho.
  const mostrarNome = nome.falta && (escolhida !== null || periodo !== undefined);
  useEffect(() => {
    if (mostrarNome) lugarDoNome.current?.scrollIntoView?.({ behavior: "smooth", block: "nearest" });
  }, [mostrarNome]);

  // O horário escolhido pode ser tomado no outro celular enquanto a pessoa
  // olha a tela: ele deixa de valer sozinho, e a folha diz por quê.
  const tomado =
    escolhida !== null && !enviando && vagaEm(config, lista, escolhida, { pedido }) === undefined;
  const passou = escolhida !== null && escolhida <= minutoLocal(agora, config.offsetMin);
  const hora = tomado || passou ? null : escolhida;
  const alerta = tomado ? textos.preenchido : passou ? textos.passou : recusa;

  const quando = semHoras
    ? periodo && { dia: diaDoPedido(dia, agora, config.offsetMin), periodo }
    : hora === null
      ? undefined
      : { minuto: hora };

  const resumo = [
    item === null ? undefined : itens[item].nome,
    hora === null
      ? undefined
      : formatarQuando(hora, diaDe(minutoLocal(agora, config.offsetMin)), idioma, textos),
  ].filter(Boolean);

  async function agendar() {
    if (item === null || hora === null || enviando || !nome.conferir()) return;
    setNoToque(lista);
    setRecusa(null);
    const r = await canal.enviar("agendamento", "agendar", {
      item,
      inicio: hora,
      ...(pedido !== undefined && { profissional: pedido }),
      ...nome.dados,
    });
    if (r.tipo !== "recusado") return aoAgendar(r.id);
    setNoToque(null);
    setEscolhida(null);
    setRecusa(textoDaRecusa(r.motivo, textos, idioma));
  }

  return (
    <div className="apx-folha">
      <TopoDaFolha titulo={palavras.titulo} ambientacao={ambientacao} aoFechar={aoFechar} />
      <div className="apx-corpo">
        <section className="apx-secao" role="group" aria-label={palavras.item}>
          <h3 className="apx-rotulo">{palavras.item}</h3>
          <ul className="apx-lista">
            {itensNaOrdem(itens).map(({ item: opcao, i }) =>
              item === null || item === i ? (
                <li key={i}>
                  <button
                    type="button"
                    className="apx-item"
                    data-escolhido={item === i ? "" : undefined}
                    aria-pressed={item === i}
                    disabled={itemUnico(itens) !== undefined || opcao.vendido}
                    // Escolhido, a lista se recolhe; tocar nele abre de novo.
                    onClick={() => setItem(item === i ? null : i)}
                  >
                    <b>{opcao.nome}</b>
                    <PrecoDoItem item={opcao} idioma={idioma} />
                  </button>
                </li>
              ) : null,
            )}
          </ul>
        </section>

        {profissionais.length > 0 && (
          <section className="apx-secao" role="group" aria-label={textos.profissional}>
            <h3 className="apx-rotulo">{textos.profissional}</h3>
            <div className="apx-trilho">
              {[textos.qualquerProfissional, ...profissionais].map((nome, i) => {
                const valor = i === 0 ? undefined : i - 1;
                return (
                  <button
                    key={i}
                    type="button"
                    className="apx-opcao"
                    aria-pressed={pedido === valor}
                    onClick={() => setPedido(valor)}
                  >
                    {nome}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {semHoras ? (
          <SeletorPeriodo
            agora={agora}
            offsetMin={config.offsetMin}
            dia={dia}
            periodo={periodo}
            aoEscolherDia={setDia}
            aoEscolherPeriodo={setPeriodo}
            textos={textos}
            idioma={idioma}
          />
        ) : (
          <SeletorHorario
            config={config}
            lista={lista}
            agora={agora}
            dia={dia}
            hora={hora}
            filtro={{ pedido }}
            aoEscolherDia={(novo) => {
              setDia(novo);
              setEscolhida(null);
              setRecusa(null);
            }}
            aoEscolherHora={(nova) => {
              setEscolhida(nova);
              setRecusa(null);
            }}
            textos={textos}
            idioma={idioma}
          />
        )}
        <div ref={lugarDoNome}>{nome.campo}</div>
      </div>
      <div className={saida ? "apx-pe apx-pilha" : "apx-pe"}>
        <div aria-live="polite">
          {alerta ? (
            <p className="apx-alerta">{alerta}</p>
          ) : (
            <p className="apx-resumo">{resumo.join(" · ")}</p>
          )}
        </div>
        {saida ? (
          <Confirmar
            saida={saida}
            idioma={idioma}
            negocio={ambientacao.negocio}
            conferir={nome.conferir}
            mensagem={
              item === null || !quando
                ? undefined
                : mensagemDeHorario(idioma, {
                    vocabulario,
                    // O item que só existe porque a demo não tem lista não se diz.
                    item: itens[item].nome === textos.atendimento ? undefined : itens[item].nome,
                    quem: pedido === undefined ? undefined : profissionais[pedido],
                    quando,
                    nome: nome.dados.nome,
                  })
            }
          />
        ) : (
          <button
            type="button"
            className="apx-botao"
            disabled={item === null || hora === null || enviando}
            onClick={agendar}
          >
            {enviando ? textos.enviando : palavras.acao}
          </button>
        )}
      </div>
    </div>
  );
}

function Confirmacao({
  meu,
  guardado,
  agora,
  ambientacao,
  config,
  status,
  sinal,
  preco,
  aoPagar,
  aoFechar,
  aoRepetir,
}: Pick<PropsFolha, "ambientacao" | "aoFechar"> & {
  meu: Agendamento;
  guardado: boolean;
  agora: number;
  config: NonNullable<ReturnType<PropsFolha["canal"]["ler"]>["estado"]["config"]["agendamento"]>;
  /** "Confirmado", "Confirma quando pagar"… */
  status: string;
  sinal: SinalDoHorario | undefined;
  preco: string | undefined;
  aoPagar(): void;
  aoRepetir(): void;
}) {
  const { textos, idioma } = ambientacao;
  const palavras = textos.vocabulario[config.vocabulario];
  const hoje = diaDe(minutoLocal(agora, config.offsetMin));
  const quando = (minuto: number) => formatarQuando(minuto, hoje, idioma, textos);
  const recusado = meu.status === "recusado";
  const perdido = !ocupaHorario(meu);
  const cobrar = sinal && !sinal.pago && !perdido && !guardado ? sinal : undefined;
  const quem = meu.profissional === undefined ? undefined : config.profissionais[meu.profissional];

  return (
    <div className="apx-folha" data-curta="">
      <TopoDaFolha
        titulo={perdido ? textos[meu.status] : palavras.feito}
        ambientacao={ambientacao}
        aoFechar={aoFechar}
      />
      <div className="apx-corpo">
        <div className="apx-cartao apx-bilhete">
          <div className="apx-pilha">
            <p className="apx-quando">{quando(meu.inicio)}</p>
            {meu.antes !== undefined && (
              <p className="apx-det">{preencher(textos.painel.antes, { quando: quando(meu.antes) })}</p>
            )}
            <p className="apx-oque">
              {[nomeDoHorario(config, meu), quem].filter(Boolean).join(" · ")}
            </p>
            <p className="apx-det">
              {[preco, preencher(textos.emNomeDe, { nome: clienteDoHorario(config, meu) })]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <div aria-live="polite">
            <p key={`${meu.status}${guardado}`} className="apx-status apx-muda" data-s={meu.status}>
              <i />
              {guardado ? textos.guardado : status}
            </p>
            {sinal && !perdido && <p className="apx-det apx-sinal">{sinal.rotulo}</p>}
          </div>
        </div>
        {recusado && <p>{textos.recusadoTexto}</p>}
      </div>
      <div className="apx-pe apx-pilha">
        {cobrar && (
          <button type="button" className="apx-botao" onClick={aoPagar}>
            {cobrar.acao}
          </button>
        )}
        <button
          type="button"
          className="apx-botao"
          data-leve={cobrar ? "" : undefined}
          onClick={perdido ? aoRepetir : aoFechar}
        >
          {perdido ? textos.escolherOutro : textos.voltarAoSite}
        </button>
        <button
          type="button"
          className="apx-botao"
          data-leve=""
          onClick={perdido ? aoFechar : aoRepetir}
        >
          {perdido ? textos.voltarAoSite : textos.agendarOutro}
        </button>
      </div>
    </div>
  );
}
