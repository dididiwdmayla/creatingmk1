"use client";

import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { diaDe, minutoLocal } from "@/lib/simulacao/agenda";
import { emTextoPuro, type Opcao } from "@/lib/simulacao/atendente/responder";
import { falasDe } from "@/lib/simulacao/falas";
import { formatarDia, formatarHora } from "@/lib/simulacao/formato";
import { REACOES, type Mensagem } from "@/lib/simulacao/modulos/conversa";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";
import type { Fazendo, ModuloId, PapelApresentacao } from "@/lib/simulacao/tipos";

import { textoDaRecusa, useCanal, type Ambientacao } from "../comum";
import { Balao } from "./Balao";
import { Barra, type AcaoDeAnexo, type ControleDaBarra } from "./Barra";
import { Baixo, Fechar, Lista, Responder, Voltar } from "./icones";
import { reveladorDo } from "./revelador";
import { FotoDoContato } from "./Topo";

export interface PropsConversa {
  canal: CanalSimulacao;
  papel: PapelApresentacao;
  ambientacao: Ambientacao;
  contato: { nome: string; foto?: string };
  /** A conversa está mesmo na tela? É o que separa "entregue" de "lido". */
  visivel: boolean;
  /** Uma conversa de exemplo: só leitura, fora da sessão. */
  exemplo?: readonly Mensagem[];
  inicial?: string;
  anexos?: readonly AcaoDeAnexo[];
  /** Entre o topo e as mensagens. */
  faixa?: ReactNode;
  /** Acima da barra de escrever. */
  prontas?: (mandar: (texto: string) => void) => ReactNode;
  aoVoltar(): void;
  aoAbrirPerfil?(): void;
  /** Sem barra de escrever: quem responde faz isso em outro lugar. */
  soAcompanha?: boolean;
  /** Alguém começou a escrever aqui. */
  aoDigitar?(): void;
  /** Botões que abrem outra tela em vez de mandar mensagem. */
  aoAbrirAgenda?(): void;
  aoPagar?(agendamento: string): void;
  aoAbrirModulo?(modulo: ModuloId, item?: number): void;
}

const MESMO_GRUPO_MS = 3 * 60_000;
/** A esta distância do fim, mensagem nova puxa a rolagem. */
const PERTO_DO_FIM_PX = 90;
const TOSTA_MS = 3_200;

export function Conversa(props: PropsConversa) {
  const { canal, papel, ambientacao, contato, visivel, exemplo, faixa, aoVoltar, aoAbrirPerfil } = props;
  const { estado, situacao, outro, pendentes, sinais } = useCanal(canal);
  const { textos, idioma } = ambientacao;
  const config = estado.config.conversa!;
  const conversa = estado.modulos.conversa!;
  const falas = falasDe(config.idioma);
  const f = falas.app;

  const [revelador] = useState(() => reveladorDo(canal));
  useSyncExternalStore(revelador.assinar, revelador.versao, revelador.versao);
  const mensagens = exemplo ?? revelador.visiveis(conversa.mensagens);
  const autoDigitando = !exemplo && revelador.digitando(conversa.mensagens);

  const [fazendo, setFazendo] = useState<Fazendo>();
  const [respondendo, setRespondendo] = useState<string>();
  const [segurada, setSegurada] = useState<{ id: string; topo: number }>();
  const [lista, setLista] = useState<{ mensagem: string; opcoes: readonly Opcao[] }>();
  const [tosta, setTosta] = useState<string>();
  const barra = useRef<ControleDaBarra>(null);

  // Os sinais que o outro celular vê: conversa aberta aqui, e o que se faz.
  const lendo = visivel && !exemplo;
  useEffect(() => {
    canal.sinalizar({ lendo, fazendo: lendo ? fazendo : undefined });
  }, [canal, lendo, fazendo]);
  useEffect(() => () => canal.sinalizar({ lendo: false }), [canal]);

  useEffect(() => {
    if (!tosta) return;
    const id = setTimeout(() => setTosta(undefined), TOSTA_MS);
    return () => clearTimeout(id);
  }, [tosta]);

  async function enviar(tipo: string, dados: Record<string, unknown>) {
    const r = await canal.enviar("conversa", tipo, dados);
    if (r.tipo === "recusado") setTosta(r.motivo === "arquivo" ? f.arquivoFalhou : textoDaRecusa(r.motivo, textos, idioma));
  }
  function mandarTexto(texto: string) {
    void enviar("texto", { texto, ...(respondendo && { resposta: respondendo }) });
    setRespondendo(undefined);
    irAoFim();
  }

  // --- rolagem -------------------------------------------------------------
  const { ref: roloRef, aoRolar, irAoFim, longe, novas } = useRolagem(mensagens.length + (autoDigitando || sinais.fazendo ? 0.5 : 0), mensagens.at(-1)?.id);

  // --- o que cada balão precisa -------------------------------------------
  const offset = estado.config.agendamento?.offsetMin ?? 0;
  const itens = useMemo(() => estado.config.agendamento?.itens ?? [], [estado.config]);
  const [iniciais] = useState(() => new Set(mensagens.map((m) => m.id)));
  const ehMeu = (m: Mensagem) => (papel === "cliente") === (m.de === "cliente");
  const quem = (m: Mensagem) => (ehMeu(m) ? f.voce : contato.nome);
  const previa = (m: Mensagem | undefined) => m && previaDe(m, itens, f);

  const ultimaMinha = mensagens.findLast(ehMeu);
  const ultimasOpcoes = mensagens.findLast((m) => m.opcoes);
  const respondidaDepois =
    !!ultimasOpcoes && mensagens.indexOf(ultimasOpcoes) < mensagens.findLastIndex((m) => m.de === "cliente");
  const dias = new Map<number, string>();
  const nomeDoDia = (dia: number) => {
    let nome = dias.get(dia);
    if (!nome) {
      const hoje = diaDe(minutoLocal(mensagens.at(-1)?.em ?? 0, offset));
      nome =
        dia === hoje ? textos.hoje : dia === hoje - 1 ? f.ontem : formatarDia(dia, hoje, idioma, textos);
      dias.set(dia, nome);
    }
    return nome;
  };

  function estadoDa(m: Mensagem): string | undefined {
    if (exemplo || m !== ultimaMinha || m.via) return undefined;
    if (pendentes.some((id) => m.id.startsWith(id))) return f.enviando;
    if (sinais.lido >= m.seq) return f.lido;
    return sinais.recebido >= m.seq ? f.entregue : f.enviado;
  }

  function tocarOpcao(m: Mensagem, indice: number) {
    const { acao } = m.opcoes![indice];
    setLista(undefined);
    if (acao.t === "avaliar") return setTosta(falas.tempo.soTela);
    if (acao.t === "pagar") return props.aoPagar?.(acao.id);
    if (acao.t === "abrir") return props.aoAbrirModulo?.(acao.modulo, acao.item);
    void enviar("toque", { mensagem: m.id, opcao: indice });
    irAoFim();
  }
  const pago = (o: Opcao) =>
    o.acao.t === "pagar" &&
    !!estado.modulos.pagamento?.cobrancas.some(
      (c) => o.acao.t === "pagar" && c.agendamento === o.acao.id && c.status === "aprovado",
    );

  // `useEffectEvent` não serve para props de `memo`; estas duas são estáveis.
  const [aoResponder] = useState(() => (id: string) => {
    setRespondendo(id);
    barra.current?.focar();
  });
  const [aoSegurar] = useState(() => (id: string, linha: HTMLElement) => {
    const meio = linha.closest(".msg-meio");
    if (!meio) return;
    const topo = linha.getBoundingClientRect().top - meio.getBoundingClientRect().top;
    navigator.vibrate?.(12);
    setSegurada({ id, topo: Math.max(6, Math.min(topo - 58, meio.clientHeight - 118)) });
  });

  const seguro = segurada && mensagens.find((m) => m.id === segurada.id);
  const citada = respondendo ? mensagens.find((m) => m.id === respondendo) : undefined;
  const encerrada = situacao === "encerrada";
  const online = outro || (papel === "cliente" && conversa.modo === "auto");
  const doOutro = autoDigitando && papel === "cliente" ? "digitando" : sinais.fazendo;

  return (
    <>
      <div className="msg-topo">
        <button type="button" className="msg-ico" aria-label={f.voltar} onClick={aoVoltar}>
          <Voltar />
        </button>
        <button type="button" className="msg-quem" disabled={!aoAbrirPerfil} onClick={aoAbrirPerfil}>
          <FotoDoContato {...contato} />
          <span className="msg-nomes">
            <span className="msg-nome">{contato.nome}</span>
            {!exemplo && (doOutro || online) && (
              <span className="msg-sub" data-vivo={doOutro ? "" : undefined} role="status">
                {doOutro ? (doOutro === "gravando" ? f.gravando : f.digitando) : f.online}
              </span>
            )}
          </span>
        </button>
      </div>
      {situacao === "reconectando" && (
        <p className="msg-faixa" role="status">
          <span>{textos.painel.reconectando}</span>
        </p>
      )}
      {encerrada ? <p className="msg-faixa">{textos.encerradaTexto}</p> : faixa}

      <div className="msg-meio">
        <div className="msg-rolo" ref={roloRef} onScroll={aoRolar} role="log" aria-live="polite">
          {mensagens.map((m, i) => {
            const antes = mensagens[i - 1];
            const depois = mensagens[i + 1];
            const dia = diaDe(minutoLocal(m.em, offset));
            const outroDia = !antes || diaDe(minutoLocal(antes.em, offset)) !== dia;
            const junto = (a: Mensagem, b: Mensagem) =>
              a.de === b.de && Math.abs(a.em - b.em) < MESMO_GRUPO_MS && !a.opcoes;
            const primeira = outroDia || !junto(antes, m);
            const original = m.resposta ? mensagens.find((o) => o.id === m.resposta) : undefined;
            const comBotoes = m.opcoes && (m === ultimasOpcoes ? !respondidaDepois : false);
            return (
              <div key={m.id} style={{ display: "contents" }}>
                {outroDia && <span className="msg-dia">{nomeDoDia(dia)}</span>}
                <Balao
                  mensagem={m}
                  textoPuro={m.via && m.opcoes && emTextoPuro({ texto: m.texto ?? "", opcoes: m.opcoes }, config.idioma)}
                  meu={ehMeu(m)}
                  primeira={primeira}
                  ultima={!depois || !junto(m, depois)}
                  nova={!iniciais.has(m.id)}
                  hora={formatarHora(minutoLocal(m.em, offset), idioma)}
                  autor={papel === "painel" && m.de === "auto" && primeira ? f.automatico : undefined}
                  citadaDe={original && quem(original)}
                  citada={previa(original)}
                  estado={estadoDa(m)}
                  itens={itens}
                  endereco={m.local ? config.endereco : undefined}
                  arquivos={canal.arquivos}
                  falas={f}
                  aoResponder={exemplo || encerrada ? undefined : aoResponder}
                  aoSegurar={exemplo || encerrada ? undefined : aoSegurar}
                />
                {comBotoes && papel === "cliente" && (
                  <Opcoes
                    mensagem={m}
                    f={f}
                    desligada={encerrada}
                    pago={pago}
                    aoTocar={(n) => tocarOpcao(m, n)}
                    aoAbrirLista={() => setLista({ mensagem: m.id, opcoes: m.opcoes! })}
                    aoAbrirAgenda={props.aoAbrirAgenda}
                  />
                )}
              </div>
            );
          })}
          {doOutro && (
            <span className="msg-digita" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          )}
        </div>
        {longe && (
          <button type="button" className="msg-fim" aria-label={f.irParaFim} onClick={irAoFim}>
            <Baixo />
            {novas > 0 && <b>{novas}</b>}
          </button>
        )}
        {seguro && segurada && (
          <>
            <div className="msg-veu" onClick={() => setSegurada(undefined)} />
            <div className="msg-menu" data-meu={ehMeu(seguro) ? "" : undefined} style={{ top: segurada.topo }}>
              <div className="msg-reage" role="group" aria-label={f.reagir}>
                {REACOES.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-pressed={seguro.reacoes?.[papel] === emoji}
                    onClick={() => {
                      setSegurada(undefined);
                      void enviar("reagir", { mensagem: seguro.id, emoji });
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="msg-acao"
                onClick={() => {
                  setSegurada(undefined);
                  aoResponder(seguro.id);
                }}
              >
                <Responder />
                {f.responder}
              </button>
            </div>
          </>
        )}
      </div>

      {!exemplo && (
        <div className="msg-pe">
          {props.prontas?.(mandarTexto)}
          {!props.soAcompanha && (
          <Barra
            ref={barra}
            falas={f}
            inicial={props.inicial}
            desligada={encerrada}
            anexos={props.anexos}
            respondendo={citada && { quem: quem(citada), texto: previa(citada) ?? "" }}
            aoDesistirDaResposta={() => setRespondendo(undefined)}
            aoEnviarTexto={mandarTexto}
            aoEnviarArquivo={async (conteudo, segundos) => {
              const arquivo = await canal.arquivos.enviar(conteudo);
              if (!arquivo) return setTosta(f.arquivoFalhou);
              await enviar("anexo", {
                tipo: segundos === undefined ? "foto" : "audio",
                arquivo,
                ...(segundos !== undefined && { segundos }),
              });
              irAoFim();
            }}
            aoFazer={(novo) => {
              setFazendo(novo);
              if (novo) props.aoDigitar?.();
            }}
            aoFalhar={() => setTosta(f.arquivoFalhou)}
          />
          )}
        </div>
      )}

      {lista && (
        <FolhaDeLista
          titulo={f.opcoes}
          fechar={f.fechar}
          opcoes={lista.opcoes}
          aoFechar={() => setLista(undefined)}
          aoEscolher={(n) => {
            const m = mensagens.find((x) => x.id === lista.mensagem);
            if (m) tocarOpcao(m, n);
          }}
        />
      )}
      {tosta && (
        <p className="msg-tosta" role="status">
          {tosta}
        </p>
      )}
    </>
  );
}

/** Uma linha do que foi dito: na resposta citada e na lista de conversas. */
export function previaDe(
  { texto, anexo, servico, local }: Mensagem,
  itens: readonly { nome: string }[],
  f: { foto: string; audio: string; localizacao: string },
): string {
  if (anexo) return anexo.tipo === "foto" ? f.foto : f.audio;
  if (servico !== undefined) return itens[servico]?.nome ?? "";
  if (local && !texto) return f.localizacao;
  return (texto ?? "").replace(/\s*\n\s*/g, " ");
}

function Opcoes({
  mensagem,
  f,
  desligada,
  pago,
  aoTocar,
  aoAbrirLista,
  aoAbrirAgenda,
}: {
  mensagem: Mensagem;
  f: ReturnType<typeof falasDe>["app"];
  desligada: boolean;
  pago(o: Opcao): boolean;
  aoTocar(indice: number): void;
  aoAbrirLista(): void;
  aoAbrirAgenda?(): void;
}) {
  const opcoes = mensagem.opcoes!;
  if (mensagem.lista) {
    return (
      <div className="msg-opcoes">
        <button type="button" className="msg-opcao" disabled={desligada} onClick={aoAbrirLista}>
          <Lista />
          {f.opcoes}
        </button>
      </div>
    );
  }
  return (
    <div className="msg-opcoes">
      {opcoes.map((o, i) => (
        <button
          key={i}
          type="button"
          className="msg-opcao"
          data-cheia={o.acao.t === "pagar" && !pago(o) ? "" : undefined}
          disabled={desligada || pago(o)}
          onClick={() => aoTocar(i)}
        >
          {o.rotulo}
        </button>
      ))}
      {opcoes[0]?.acao.t === "horario" && aoAbrirAgenda && !desligada && (
        <button type="button" className="msg-solto" onClick={aoAbrirAgenda}>
          {f.todosHorarios}
        </button>
      )}
    </div>
  );
}

export function FolhaDeLista({
  titulo,
  fechar,
  opcoes,
  aoFechar,
  aoEscolher,
}: {
  titulo: string;
  fechar: string;
  opcoes: readonly { rotulo: string; detalhe?: string }[];
  aoFechar(): void;
  aoEscolher(indice: number): void;
}) {
  return (
    <>
      <div className="msg-veu" onClick={aoFechar} />
      <div className="msg-baixo" role="dialog" aria-label={titulo}>
        <header>
          {titulo}
          <button type="button" className="msg-ico" aria-label={fechar} onClick={aoFechar}>
            <Fechar />
          </button>
        </header>
        <ul>
          {opcoes.map((o, i) => (
            <li key={i}>
              <button type="button" className="msg-escolha" onClick={() => aoEscolher(i)}>
                <b>{o.rotulo}</b>
                {o.detalhe && <span>{o.detalhe}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/**
 * Para no lugar certo: quem está no fim acompanha a conversa (inclusive
 * quando o teclado sobe e encolhe a área); quem subiu para ler não é puxado,
 * e ganha um botão com o que chegou.
 */
function useRolagem(tamanho: number, ultima: string | undefined) {
  const ref = useRef<HTMLDivElement>(null);
  const noFim = useRef(true);
  const [longe, setLonge] = useState(false);
  const [vistas, setVistas] = useState(Math.floor(tamanho));

  const irAoFim = () => {
    noFim.current = true;
    setLonge(false);
    const el = ref.current;
    if (el) el.scrollTop = el.scrollHeight;
  };
  const seguir = useEffectEvent(() => {
    if (noFim.current) irAoFim();
  });
  useLayoutEffect(() => seguir(), [tamanho, ultima]);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const olho = new ResizeObserver(() => seguir());
    olho.observe(el);
    return () => olho.disconnect();
  }, []);
  // Foto que termina de carregar também estica a conversa.
  useEffect(() => {
    const el = ref.current;
    const carregou = () => seguir();
    el?.addEventListener("load", carregou, true);
    return () => el?.removeEventListener("load", carregou, true);
  }, []);

  return {
    ref,
    irAoFim: () => {
      setVistas(Math.floor(tamanho));
      irAoFim();
    },
    longe,
    novas: longe ? Math.max(0, Math.floor(tamanho) - vistas) : 0,
    aoRolar() {
      const el = ref.current;
      if (!el) return;
      const perto = el.scrollHeight - el.scrollTop - el.clientHeight < PERTO_DO_FIM_PX;
      noFim.current = perto;
      if (perto === longe) {
        setLonge(!perto);
        setVistas(Math.floor(tamanho));
      }
    },
  };
}
