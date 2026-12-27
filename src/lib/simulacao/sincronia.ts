import { aplicarEvento, eventoValido, novoIdEvento } from "./nucleo";
import { arquivosDaRota, arquivosNaMemoria, type ArquivosDoCanal } from "./arquivos";
import { cobrancaAberta } from "./modulos/pagamento";
import { comSite } from "./modulos/site";
import type {
  EstadoApresentacao,
  EventoEntrada,
  Fazendo,
  ModuloId,
  MotivoRecusa,
  PapelApresentacao,
  SinaisDoOutro,
  VisaoApresentacao,
} from "./tipos";

/**
 * O CANAL entre a tela e a apresentação. A tela não sabe se há servidor do
 * outro lado: o canal remoto (dois celulares) e o local (um celular só)
 * têm a mesma forma e rodam as mesmas regras puras.
 *
 * Sem React e sem timers globais presos no import: tudo o que é do navegador
 * entra por `Ambiente`, e os testes trocam por um de mentira.
 */

/** Consulta com gente na tela, e depois de 2 minutos sem ninguém mexer. */
export const CONSULTA_MS = 1_500;
export const CONSULTA_PARADA_MS = 5_000;
/** Com pagamento em aberto: os dois celulares mostram "aprovado" quase juntos. */
export const CONSULTA_COBRANCA_MS = 700;
export const PARADA_APOS_MS = 120_000;
/** Chegou novidade: a volta seguinte é quase já, para o outro ver "entregue". */
const CONSULTA_RECIBO_MS = 200;
const TEMPO_LIMITE_MS = 6_000;

export type SituacaoCanal = "ok" | "reconectando" | "encerrada";

/** Fotografia imutável do canal — a referência só troca quando algo muda. */
export interface InstantaneoCanal {
  /** Já com as ações que ainda não chegaram ao servidor. */
  estado: EstadoApresentacao;
  situacao: SituacaoCanal;
  /** O outro celular está por perto? */
  outro: boolean;
  /** Ids das ações guardadas, na ordem. */
  pendentes: readonly string[];
  /** Até onde o outro celular já buscou e leu, e se está escrevendo. */
  sinais: SinaisDoOutro;
}

/** O que esta ponta conta de si para o outro lado. */
export interface MeusSinais {
  /** A conversa está aberta na tela. */
  lendo: boolean;
  fazendo?: Fazendo;
}

const SEM_SINAIS: SinaisDoOutro = { recebido: 0, lido: 0 };

/** Uma linha só, para a consulta dizer o que já sabe e receber 204. */
export function resumoDosSinais({ recebido, lido, fazendo }: SinaisDoOutro): string {
  return `${recebido}.${lido}.${fazendo ?? ""}`;
}

export type ResultadoEnvio =
  | { tipo: "aplicado"; id: string }
  /** Sem sinal: ficou guardada e vai sozinha. */
  | { tipo: "guardado"; id: string }
  | { tipo: "recusado"; motivo: MotivoRecusa };

export interface CanalSimulacao {
  ler(): InstantaneoCanal;
  assinar(aviso: () => void): () => void;
  enviar(modulo: ModuloId, tipo: string, dados: Record<string, unknown>): Promise<ResultadoEnvio>;
  /** Alguém tocou na tela: a consulta volta ao ritmo rápido. */
  atividade(): void;
  /** Conta ao outro lado o que está acontecendo aqui, sem virar evento. */
  sinalizar(sinais: MeusSinais): void;
  /** Áudio e foto: sobem e descem por fora do diário de eventos. */
  arquivos: ArquivosDoCanal;
  /** Liga a consulta. Devolve o desligar. */
  iniciar(): () => void;
}

type Guarda = Pick<Storage, "getItem" | "setItem" | "removeItem">;

export interface Ambiente {
  agora(): number;
  buscar: typeof fetch;
  /** Ausente (navegação privada, bloqueado) = só na memória. */
  guarda?: Guarda;
  oculta(): boolean;
  semRede(): boolean;
  /** Avisa quando a tela aparece/some ou a rede volta/cai. */
  aoMudar(aviso: () => void): () => void;
}

/** `sessionStorage`/`localStorage` podem LANÇAR só de serem lidos. */
function guardaSegura(qual: "localStorage" | "sessionStorage"): Guarda | undefined {
  try {
    return window[qual];
  } catch {
    return undefined;
  }
}

export function ambienteDoNavegador(qual: "localStorage" | "sessionStorage"): Ambiente {
  return {
    agora: () => Date.now(),
    buscar: (...args) => fetch(...args),
    guarda: guardaSegura(qual),
    oculta: () => document.visibilityState === "hidden",
    semRede: () => navigator.onLine === false,
    aoMudar: (aviso) => {
      document.addEventListener("visibilitychange", aviso);
      window.addEventListener("online", aviso);
      window.addEventListener("offline", aviso);
      return () => {
        document.removeEventListener("visibilitychange", aviso);
        window.removeEventListener("online", aviso);
        window.removeEventListener("offline", aviso);
      };
    },
  };
}

function lerGuardado(guarda: Guarda | undefined, chave: string): unknown {
  try {
    return JSON.parse(guarda?.getItem(chave) ?? "null");
  } catch {
    return null;
  }
}

function guardar(guarda: Guarda | undefined, chave: string, valor: unknown): void {
  try {
    if (valor === undefined) guarda?.removeItem(chave);
    else guarda?.setItem(chave, JSON.stringify(valor));
  } catch {
    // Sem espaço ou bloqueado: continua valendo na memória desta aba.
  }
}

/** Assinantes + fotografia — o que os dois canais têm em comum. */
function criarQuadro(inicial: InstantaneoCanal) {
  let atual = inicial;
  const avisos = new Set<() => void>();
  return {
    ler: () => atual,
    trocar(novo: InstantaneoCanal) {
      atual = novo;
      for (const aviso of [...avisos]) aviso();
    },
    assinar(aviso: () => void) {
      avisos.add(aviso);
      return () => void avisos.delete(aviso);
    },
  };
}

/**
 * DOIS CELULARES. Consulta o servidor a cada 1,5 s (nada com a tela oculta),
 * mostra a ação na hora e a envia; sem sinal, guarda no aparelho e manda
 * quando a rede volta. Reenviar é seguro: o id do evento nasce aqui, e o
 * servidor conta cada id uma vez.
 */
export function criarCanalRemoto({
  segredo,
  papel,
  inicial,
  outro = false,
  ambiente,
  rota = "/api/demo-apresentacao",
}: {
  segredo: string;
  papel: PapelApresentacao;
  inicial: EstadoApresentacao;
  outro?: boolean;
  ambiente: Ambiente;
  rota?: string;
}): CanalSimulacao {
  // O fim do segredo separa sessões do mesmo negócio sem guardar o segredo.
  const chave = `radar-ap:${papel}:${segredo.slice(-10)}`;
  const guardada = lerGuardado(ambiente.guarda, chave);

  let confirmado = inicial;
  let situacao: SituacaoCanal = "ok";
  let outroAqui = outro;
  let sinais = SEM_SINAIS;
  let meus: MeusSinais = { lendo: false };
  let fila: EventoEntrada[] = Array.isArray(guardada) ? guardada.filter(eventoValido) : [];
  const respostas = new Map<string, (r: ResultadoEnvio) => void>();

  /** O que a tela mostra: o confirmado com as ações da fila por cima. */
  const montar = (): InstantaneoCanal => ({
    estado: comSite(fila.reduce((estado, evento) => {
      const r = aplicarEvento(estado, { ...evento, autor: papel, em: ambiente.agora() });
      return r.ok ? r.estado : estado;
    }, confirmado)),
    situacao,
    outro: outroAqui,
    pendentes: fila.map((e) => e.id),
    sinais,
  });
  const quadro = criarQuadro(montar());
  const publicar = () => quadro.trocar(montar());

  let ligado = false;
  let relogio: ReturnType<typeof setTimeout> | undefined;
  let consultando = false;
  let consultarDeNovo = false;
  let enviando = false;
  let falhas = 0;
  let ultimaAtividade = ambiente.agora();

  function receber(visao: VisaoApresentacao & { outro: boolean; sinais?: SinaisDoOutro }): void {
    falhas = 0;
    const eraRuim = situacao === "reconectando";
    if (eraRuim) situacao = "ok";
    const novidade = visao.seq > confirmado.seq;
    // Resposta atrasada (a consulta que saiu antes do envio) não volta no tempo.
    if (novidade) {
      confirmado = { ...confirmado, seq: visao.seq, modulos: visao.modulos, uso: visao.uso, zap: visao.zap };
      ultimaAtividade = ambiente.agora();
    }
    const mudouOutro = visao.outro !== outroAqui;
    outroAqui = visao.outro;
    const mudaramSinais = !!visao.sinais && resumoDosSinais(visao.sinais) !== resumoDosSinais(sinais);
    if (visao.sinais && mudaramSinais) sinais = visao.sinais;
    if (novidade || mudouOutro || mudaramSinais || eraRuim) publicar();
  }

  function respirou(): void {
    falhas = 0;
    if (situacao === "reconectando") {
      situacao = "ok";
      publicar();
    }
  }

  function falhou(): void {
    falhas += 1;
    // Uma falha solta é a rua; duas seguidas, ou o aparelho dizendo que está
    // sem rede, é "sem sinal".
    if (situacao === "ok" && (falhas >= 2 || ambiente.semRede())) {
      situacao = "reconectando";
      publicar();
    }
  }

  function encerrar(): void {
    if (situacao === "encerrada") return;
    situacao = "encerrada";
    fila = [];
    guardar(ambiente.guarda, chave, undefined);
    for (const [, responder] of respostas) responder({ tipo: "recusado", motivo: "encerrada" });
    respostas.clear();
    clearTimeout(relogio);
    publicar();
  }

  async function pedir(url: string, init: RequestInit): Promise<Response> {
    const controle = new AbortController();
    const limite = setTimeout(() => controle.abort(), TEMPO_LIMITE_MS);
    try {
      const res = await ambiente.buscar(url, { ...init, signal: controle.signal, cache: "no-store" });
      // 5xx e 429 são "tente de novo", como a falta de rede.
      if (res.status >= 500 || res.status === 429) throw new Error(`HTTP ${res.status}`);
      return res;
    } finally {
      clearTimeout(limite);
    }
  }

  function agendar(espera: number): void {
    clearTimeout(relogio);
    if (!ligado || situacao === "encerrada" || ambiente.oculta()) return;
    relogio = setTimeout(consultar, Math.max(0, espera));
  }

  async function consultar(): Promise<void> {
    if (consultando || !ligado || situacao === "encerrada") return;
    consultando = true;
    consultarDeNovo = false;
    const inicio = ambiente.agora();
    const seqAntes = confirmado.seq;
    try {
      const params = new URLSearchParams({
        visto: String(confirmado.seq),
        outro: outroAqui ? "1" : "0",
        sinais: resumoDosSinais(sinais),
        ...(meus.lendo && { lido: String(confirmado.seq) }),
        ...(meus.fazendo && { fazendo: meus.fazendo }),
      });
      const res = await pedir(`${rota}?${params}`, { headers: { "x-apresentacao": segredo } });
      if (res.status === 404 || res.status === 410) return encerrar();
      if (res.status === 204) respirou();
      else if (res.ok) receber(await res.json());
      else throw new Error(`HTTP ${res.status}`);
      void despachar();
    } catch {
      falhou();
    } finally {
      consultando = false;
      const parada = ambiente.agora() - ultimaAtividade > PARADA_APOS_MS;
      const ritmo = cobrancaAberta(confirmado, ambiente.agora())
        ? CONSULTA_COBRANCA_MS
        : parada
          ? CONSULTA_PARADA_MS
          : CONSULTA_MS;
      if (consultarDeNovo) agendar(0);
      else if (confirmado.seq > seqAntes) agendar(CONSULTA_RECIBO_MS);
      // Conta do INÍCIO da consulta: a demora da rede não soma ao intervalo.
      else agendar(ritmo - (ambiente.agora() - inicio));
    }
  }

  function tirarDaFila(id: string, resultado: ResultadoEnvio): void {
    fila = fila.filter((e) => e.id !== id);
    guardar(ambiente.guarda, chave, fila.length > 0 ? fila : undefined);
    respostas.get(id)?.(resultado);
    respostas.delete(id);
  }

  async function despachar(): Promise<void> {
    if (enviando || situacao === "encerrada") return;
    enviando = true;
    try {
      while (fila.length > 0) {
        const evento = fila[0];
        const res = await pedir(rota, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ segredo, evento }),
        });
        if (res.status === 404 || res.status === 410) return encerrar();
        if (res.ok || res.status === 409) {
          const corpo = await res.json();
          tirarDaFila(
            evento.id,
            corpo.ok ? { tipo: "aplicado", id: evento.id } : { tipo: "recusado", motivo: corpo.motivo },
          );
          receber(corpo.visao);
          publicar();
        } else {
          // 400/413: não há o que reenviar.
          tirarDaFila(evento.id, { tipo: "recusado", motivo: "invalido" });
          publicar();
        }
      }
    } catch {
      falhou();
      // Quem esperava resposta para de esperar: está guardada, vai depois.
      for (const [id, responder] of respostas) responder({ tipo: "guardado", id });
      respostas.clear();
    } finally {
      enviando = false;
    }
  }

  return {
    ler: quadro.ler,
    assinar: quadro.assinar,
    arquivos: arquivosDaRota({ segredo, rota: `${rota}/arquivo`, buscar: ambiente.buscar }),
    sinalizar(novos) {
      if (novos.lendo === meus.lendo && novos.fazendo === meus.fazendo) return;
      meus = novos;
      if (consultando) consultarDeNovo = true;
      else agendar(0);
    },
    atividade() {
      const estavaParada = ambiente.agora() - ultimaAtividade > PARADA_APOS_MS;
      ultimaAtividade = ambiente.agora();
      if (estavaParada) agendar(0);
    },
    enviar(modulo, tipo, dados) {
      const evento: EventoEntrada = { id: novoIdEvento(), modulo, tipo, dados };
      ultimaAtividade = ambiente.agora();
      // As regras dizem na hora o que já se sabe que não entra.
      const previa = aplicarEvento(quadro.ler().estado, {
        ...evento,
        autor: papel,
        em: ambiente.agora(),
      });
      if (situacao === "encerrada") {
        return Promise.resolve({ tipo: "recusado", motivo: "encerrada" });
      }
      if (!previa.ok) return Promise.resolve({ tipo: "recusado", motivo: previa.motivo });

      fila = [...fila, evento];
      guardar(ambiente.guarda, chave, fila);
      publicar();
      return new Promise((responder) => {
        respostas.set(evento.id, responder);
        void despachar();
      });
    },
    iniciar() {
      ligado = true;
      const desligar = ambiente.aoMudar(() => {
        if (ambiente.oculta()) {
          clearTimeout(relogio);
          return;
        }
        if (ambiente.semRede()) falhou();
        agendar(0);
      });
      agendar(0);
      return () => {
        ligado = false;
        clearTimeout(relogio);
        desligar();
      };
    },
  };
}

/**
 * UM CELULAR SÓ. Nenhuma rede: as mesmas regras, aplicadas aqui, com o
 * relógio do aparelho. Devolve as duas pontas sobre o mesmo estado, que
 * sobrevive a recarregar a aba (`sessionStorage`).
 */
export function criarCanalLocal({
  inicial,
  chave,
  ambiente,
}: {
  inicial: EstadoApresentacao;
  /** Uma por sessão: recomeçar não herda a agenda da anterior. */
  chave: string;
  ambiente: Pick<Ambiente, "agora" | "guarda">;
}): Record<PapelApresentacao, CanalSimulacao> {
  const chaveCheia = `radar-ap:um:${chave}`;
  const guardado = lerGuardado(ambiente.guarda, chaveCheia) as Pick<
    EstadoApresentacao,
    "seq" | "vistos" | "modulos" | "uso"
  > | null;
  const partida: EstadoApresentacao =
    guardado && typeof guardado === "object" && guardado.modulos ? { ...inicial, ...guardado } : inicial;

  // Cada ponta vê os sinais da outra: buscar é imediato (é o mesmo aparelho),
  // ler continua sendo abrir a conversa do outro lado.
  const sinais: Record<PapelApresentacao, MeusSinais & { lido: number }> = {
    cliente: { lendo: false, lido: 0 },
    painel: { lendo: false, lido: 0 },
  };
  const foto = (papel: PapelApresentacao, estado: EstadoApresentacao): InstantaneoCanal => {
    const outro = sinais[papel === "cliente" ? "painel" : "cliente"];
    return {
      estado: comSite(estado),
      situacao: "ok",
      outro: true,
      pendentes: [],
      sinais: { recebido: estado.seq, lido: outro.lido, ...(outro.fazendo && { fazendo: outro.fazendo }) },
    };
  };
  const quadros = {
    cliente: criarQuadro(foto("cliente", partida)),
    painel: criarQuadro(foto("painel", partida)),
  };
  function publicar(estado: EstadoApresentacao): void {
    for (const papel of ["cliente", "painel"] as const) {
      if (sinais[papel].lendo) sinais[papel].lido = estado.seq;
    }
    quadros.cliente.trocar(foto("cliente", estado));
    quadros.painel.trocar(foto("painel", estado));
  }

  const arquivos = arquivosNaMemoria({ onde: ambiente.guarda, chave: `radar-ap:foto:${chave}` });
  const ponta = (autor: PapelApresentacao): CanalSimulacao => ({
    ler: quadros[autor].ler,
    assinar: quadros[autor].assinar,
    arquivos,
    atividade: () => {},
    sinalizar({ lendo, fazendo }) {
      const meu = sinais[autor];
      if (meu.lendo === lendo && meu.fazendo === fazendo) return;
      meu.lendo = lendo;
      meu.fazendo = fazendo;
      publicar(quadros[autor].ler().estado);
    },
    iniciar: () => () => {},
    async enviar(modulo, tipo, dados) {
      const id = novoIdEvento();
      const r = aplicarEvento(quadros[autor].ler().estado, {
        id, modulo, tipo, dados, autor, em: ambiente.agora(),
      });
      if (!r.ok) return { tipo: "recusado", motivo: r.motivo };
      const { seq, vistos, modulos, uso } = r.estado;
      guardar(ambiente.guarda, chaveCheia, { seq, vistos, modulos, uso });
      publicar(r.estado);
      return { tipo: "aplicado", id };
    },
  });
  return { cliente: ponta("cliente"), painel: ponta("painel") };
}
