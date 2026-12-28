import { encaixeDoFormato, oQueFalta } from "./atende";
import {
  ABERTURA,
  FECHO,
  direcaoAceita,
  existeNa,
  formatoDe,
  formatosAprovados,
  motivoReprovado,
  parReprovado,
  originalDaSecao,
  valoresAprovados,
} from "./declaracao";
import { nota } from "./nota";
import {
  distanciaMinima,
  ehNova,
  frescor,
  impressaoDe,
  mesmaCara,
  repeteAbertura,
} from "./novidade";
import {
  ALTURA_MAX,
  ALTURA_MIN,
  REGRAS_QUE_CEDEM,
  alturaDaPagina,
  brigamPorTipo,
  ordemServe,
  pagina,
  regrasFeridas,
  type Candidata,
  type Regra,
} from "./regras";
import { embaralhar, sortear, sorteioDe, type Sorteio } from "./sorteio";
import {
  EIXOS_ACABAMENTO,
  VERSAO_COMPOSICAO,
  type Acabamento,
  type Composicao,
  type ComposicaoDaSkin,
  type Direcao,
  type Fatos,
  type FormatoSecao,
  type Impressao,
} from "./types";

/**
 * O motor: sorteia muito, mostra pouco. Da semente e dos fatos do comércio
 * monta ~200 candidatas, descarta as que ferem uma regra, dá nota às outras
 * e entrega a melhor. Mesma entrada, mesma saída.
 */

export const CANDIDATAS = 200;
/** Passos de busca por candidata: teto para dados impossíveis não travarem a tela. */
const PASSOS = 2500;

export interface PedidoComposicao {
  decl: ComposicaoDaSkin;
  personalidade: string;
  fatos: Fatos;
  semente: string;
  direcao?: Direcao;
  /** Impressões das últimas demos do template, da mais antiga para a mais nova. */
  historico?: readonly Impressao[];
  /** Composição de onde vêm os formatos travados. */
  atual?: Pick<Composicao, "formatos" | "travas">;
}

export interface ResultadoComposicao {
  composicao: Composicao;
  validas: number;
  /** Bem diferente de todas as do histórico? Senão, é a mais distante que havia. */
  nova: boolean;
  distancia: number;
  /** Regras que cederam porque nada passava (seções travadas que brigam, dados extremos). */
  cedeu: Regra[];
}

interface Contexto {
  decl: ComposicaoDaSkin;
  personalidade: string;
  fatos: Fatos;
  direcao: Direcao;
  opcoes: Record<string, FormatoSecao[]>;
  alturaOriginal: number | undefined;
  cede: ReadonlySet<Regra>;
  historico: readonly Impressao[];
}

function opcoesDaSecao(
  { decl, personalidade, fatos, direcao }: Omit<Contexto, "opcoes" | "alturaOriginal" | "cede" | "historico">,
  secao: string,
  travado: string | undefined,
): FormatoSecao[] {
  const preso = formatoDe(decl, secao, travado);
  if (preso && existeNa(preso, personalidade)) return [preso];
  const aprovados = formatosAprovados(decl, secao, personalidade);
  const servem = aprovados.filter((f) => !oQueFalta(secao, f, fatos));
  const naDirecao = servem.filter((f) => !f.direcoes || f.direcoes.includes(direcao));
  if (naDirecao.length) return naDirecao;
  if (servem.length) return servem;
  // Nada atende (não deveria acontecer: a declaração é testada para isto).
  const original = originalDaSecao(decl, secao, personalidade);
  return original ? [original] : aprovados;
}

function sortearAcabamento(ctx: Contexto, sorteio: Sorteio): Acabamento {
  const acabamento: Acabamento = {};
  for (const eixo of EIXOS_ACABAMENTO) {
    const naDirecao = valoresAprovados(ctx.decl, eixo, ctx.personalidade, ctx.direcao);
    const valores = naDirecao.length
      ? naDirecao
      : valoresAprovados(ctx.decl, eixo, ctx.personalidade);
    if (valores.length) acabamento[eixo] = sortear(sorteio, valores).id;
  }
  return acabamento;
}

/** Uma página inteira, seção a seção, voltando atrás quando uma regra fecha a porta. */
function montarCandidata(
  ctx: Contexto,
  ordem: readonly string[],
  sorteio: Sorteio,
): Candidata | undefined {
  const { decl, personalidade, fatos, opcoes, cede } = ctx;
  const secoes = pagina(ordem, fatos);
  const fim = secoes.includes(FECHO) ? secoes.length - 1 : secoes.length;
  const sorteadas = secoes.map((id) =>
    embaralhar(sorteio, opcoes[id], (f) => 0.4 + encaixeDoFormato(id, decl.secoes[id], f, fatos)),
  );
  // Há ponto alto possível desta posição em diante?
  const podeAlto = secoes.map((_, i) => i > 1 && i < fim - 1 && sorteadas[i].some((f) => f.peso === 3));
  const altoAdiante = podeAlto.map((_, i) => podeAlto.slice(i).some(Boolean));

  const escolhidos: FormatoSecao[] = [];
  const ocultas = Object.fromEntries(
    Object.keys(decl.secoes)
      .filter((id) => !secoes.includes(id) && opcoes[id]?.length)
      .map((id) => [id, sortear(sorteio, opcoes[id]).id]),
  );
  let passos = 0;
  let pronta: Candidata | undefined;

  const descer = (i: number, altos: number): boolean => {
    if (++passos > PASSOS) return false;
    if (i === secoes.length) {
      if (!cede.has("pontoAlto") && altos !== 1) return false;
      const formatos = {
        ...ocultas,
        ...Object.fromEntries(secoes.map((id, k) => [id, escolhidos[k].id])),
      };
      if (!cede.has("altura") && ctx.alturaOriginal) {
        const altura = alturaDaPagina(decl, personalidade, formatos, fatos);
        const razao = (altura ?? ctx.alturaOriginal) / ctx.alturaOriginal;
        if (razao < ALTURA_MIN || razao > ALTURA_MAX) return false;
      }
      // O acabamento é o que tira a cara da irmã: vale tentar outro antes de largar a página.
      let menor = 3;
      for (let tentativa = 0; tentativa < 12 && menor > 0; tentativa++) {
        const acabamento = sortearAcabamento(ctx, sorteio);
        if (parReprovado(decl, personalidade, formatos, acabamento)) continue;
        const candidata = { formatos, acabamento, ordem };
        const cara = mesmaCara(decl, impressaoDe(decl, personalidade, candidata), ctx.historico);
        if (cara < menor) [pronta, menor] = [candidata, cara];
      }
      return menor < 3;
    }
    if (!cede.has("pontoAlto") && altos === 0 && !altoAdiante[i]) return false;
    const antes = escolhidos[i - 1];
    const anteontem = escolhidos[i - 2];
    for (const formato of sorteadas[i]) {
      const alto = formato.peso === 3 && i > 0 && i < fim;
      if (alto && !cede.has("pontoAlto") && (altos > 0 || i === 1 || i === fim - 1)) continue;
      if (antes) {
        if (!cede.has("vizinhas") && brigamPorTipo(antes, formato)) continue;
        if (!cede.has("respiro") && antes.densa && formato.densa) continue;
        if (
          !cede.has("centro") &&
          anteontem?.eixo === "centro" &&
          antes.eixo === "centro" &&
          formato.eixo === "centro"
        )
          continue;
      }
      escolhidos[i] = formato;
      if (descer(i + 1, altos + (alto ? 1 : 0))) return true;
      escolhidos.length = i;
      if (passos > PASSOS) return false;
    }
    return false;
  };
  return descer(0, 0) ? pronta : undefined;
}

/** Conjuntos de regras que podem ceder, do menor para o maior. */
function concessoes(): Regra[][] {
  const n = REGRAS_QUE_CEDEM.length;
  return Array.from({ length: 2 ** n }, (_, mapa) =>
    REGRAS_QUE_CEDEM.filter((_, i) => mapa & (1 << i)),
  ).sort((a, b) => a.length - b.length);
}

/** Toda ordem precisa trazer todas as seções da skin, com o fecho no fim. */
export function ordemCompleta(decl: ComposicaoDaSkin, ordem: readonly string[]): string[] {
  const todas = Object.keys(decl.secoes).filter((id) => id !== ABERTURA);
  const lista = ordem.filter((id, i) => todas.includes(id) && ordem.indexOf(id) === i);
  for (const id of todas) {
    if (lista.includes(id)) continue;
    const fecho = lista.indexOf(FECHO);
    lista.splice(fecho >= 0 && id !== FECHO ? fecho : lista.length, 0, id);
  }
  return lista;
}

export function compor(pedido: PedidoComposicao): ResultadoComposicao {
  const { decl, personalidade, fatos, semente, historico = [], atual } = pedido;
  const direcao = direcaoAceita(decl, pedido.direcao);
  const travas = (atual?.travas ?? []).filter((id) => decl.secoes[id]);
  const base = { decl, personalidade, fatos, direcao };
  const opcoes = Object.fromEntries(
    Object.keys(decl.secoes).map((id) => [
      id,
      opcoesDaSecao(base, id, travas.includes(id) ? atual?.formatos[id] : undefined),
    ]),
  );
  const original = decl.original[personalidade];
  const alturaOriginal = original && alturaDaPagina(decl, personalidade, original, fatos);
  const sorteio = sorteioDe(`${semente}|${direcao}|${personalidade}`);

  const montarTodas = (cede: ReadonlySet<Regra>, quantas: number): Candidata[] => {
    const ordens = fatos.ordemDaPessoa
      ? [fatos.ordemDaPessoa]
      : decl.ordens.filter((o) => cede.has("ordem") || ordemServe(decl, o, fatos));
    if (!ordens.length) return [];
    const ctx: Contexto = { ...base, opcoes, alturaOriginal, cede, historico };
    const saida: Candidata[] = [];
    for (let i = 0; i < quantas; i++) {
      const candidata = montarCandidata(ctx, sortear(sorteio, ordens), sorteio);
      if (candidata) saida.push(candidata);
      // Nada passou nas primeiras: a porta está fechada, é hora de ceder.
      else if (!saida.length && i >= 11) return [];
    }
    return saida;
  };

  let candidatas: Candidata[] = [];
  let cedeu: Regra[] = [];
  for (const concessao of concessoes()) {
    candidatas = montarTodas(new Set(concessao), CANDIDATAS);
    cedeu = concessao;
    if (candidatas.length) break;
  }

  const avaliadas = candidatas.map((candidata) => {
    const impressao = impressaoDe(decl, personalidade, candidata);
    const dist = distanciaMinima(decl, impressao, historico);
    return {
      candidata,
      dist,
      nova: ehNova(decl, impressao, historico),
      repete: repeteAbertura(decl, impressao, historico),
      cara: mesmaCara(decl, impressao, historico),
      nota: nota(decl, candidata, fatos, direcao, (dist + frescor(decl, impressao, historico)) / 2),
    };
  });
  const todasNovas = avaliadas.filter((a) => a.nova);
  const menorCara = Math.min(...todasNovas.map((a) => a.cara));
  const novas = todasNovas.filter((a) => a.cara === menorCara);
  // Sem nenhuma nova, ainda vale a que repete menos: primeiro a abertura,
  // depois a cara, e entre as que sobram a mais distante.
  const pior = (a: (typeof avaliadas)[number]) => a.repete * 3 + a.cara;
  const melhor = novas.length
    ? novas.reduce((m, a) => (a.nota > m.nota ? a : m))
    : avaliadas.reduce((m, a) => {
        if (pior(a) !== pior(m)) return pior(a) < pior(m) ? a : m;
        return a.dist > m.dist || (a.dist === m.dist && a.nota > m.nota) ? a : m;
      });

  const { candidata } = melhor;
  return {
    composicao: {
      versao: VERSAO_COMPOSICAO,
      semente,
      direcao,
      formatos: candidata.formatos,
      acabamento: candidata.acabamento,
      ordem: ordemCompleta(decl, fatos.ordemDaPessoa ? decl.ordens[0] : candidata.ordem),
      ...(travas.length > 0 && { travas }),
    },
    validas: candidatas.length,
    nova: melhor.nova,
    distancia: melhor.dist,
    cedeu,
  };
}

/** Quanto pior o vizinho, menor a nota: usada nas trocas de uma seção só. */
function notaDaTroca(
  decl: ComposicaoDaSkin,
  personalidade: string,
  composicao: Composicao,
  secao: string,
  formato: FormatoSecao,
  fatos: Fatos,
): number {
  const candidata: Candidata = {
    formatos: { ...composicao.formatos, [secao]: formato.id },
    acabamento: composicao.acabamento,
    ordem: fatos.ordemDaPessoa ?? composicao.ordem,
  };
  return (
    encaixeDoFormato(secao, decl.secoes[secao], formato, fatos) -
    regrasFeridas(decl, personalidade, candidata, fatos).length
  );
}

/** Formatos possíveis de uma seção, do que cai melhor na página ao que cai pior. */
export function alternativasDaSecao(
  decl: ComposicaoDaSkin,
  personalidade: string,
  composicao: Composicao,
  secao: string,
  fatos: Fatos,
): FormatoSecao[] {
  return formatosAprovados(decl, secao, personalidade)
    .map((formato, i) => ({
      formato,
      i,
      nota:
        notaDaTroca(decl, personalidade, composicao, secao, formato, fatos) -
        (oQueFalta(secao, formato, fatos) ? 10 : 0),
    }))
    .sort((a, b) => b.nota - a.nota || a.i - b.i)
    .map(({ formato }) => formato);
}

/** "Trocar só esta": o próximo formato da seção, dando a volta na lista. */
export function trocarSecao(
  decl: ComposicaoDaSkin,
  personalidade: string,
  composicao: Composicao,
  secao: string,
  fatos: Fatos,
): Composicao {
  const servem = formatosAprovados(decl, secao, personalidade).filter(
    (f) => !oQueFalta(secao, f, fatos),
  );
  const lista = servem.length ? servem : formatosAprovados(decl, secao, personalidade);
  if (!lista.length) return composicao;
  const atual = lista.findIndex((f) => f.id === composicao.formatos[secao]);
  const proximo = lista[(atual + 1) % lista.length];
  return { ...composicao, formatos: { ...composicao.formatos, [secao]: proximo.id } };
}

export interface TrocaDeFormato {
  secao: string;
  de: string;
  para: string;
  motivo: string;
}

/**
 * A mesma composição em outra personalidade: fica o que serve nela, troca só
 * o reprovado. Quem chama avisa a pessoa com `trocados`.
 */
export function adaptarComposicao(
  decl: ComposicaoDaSkin,
  personalidade: string,
  composicao: Composicao,
  fatos: Fatos,
): { composicao: Composicao; trocados: TrocaDeFormato[] } {
  let atual: Composicao = { ...composicao, formatos: { ...composicao.formatos } };
  const trocados: TrocaDeFormato[] = [];
  const acabamento: Acabamento = {};
  for (const eixo of EIXOS_ACABAMENTO) {
    const valor = composicao.acabamento[eixo];
    if (!valor) continue;
    const aprovados = valoresAprovados(decl, eixo, personalidade);
    acabamento[eixo] = aprovados.some((v) => v.id === valor) ? valor : aprovados[0]?.id;
    if (!acabamento[eixo]) delete acabamento[eixo];
  }
  atual = { ...atual, acabamento };
  for (const secao of Object.keys(decl.secoes)) {
    const formato = formatoDe(decl, secao, atual.formatos[secao]);
    const serve =
      formato && existeNa(formato, personalidade) && !motivoReprovado(formato, personalidade);
    if (serve) continue;
    const novo = alternativasDaSecao(decl, personalidade, atual, secao, fatos)[0];
    if (!novo) continue;
    trocados.push({
      secao,
      de: formato?.nome ?? "",
      para: novo.nome,
      motivo: (formato && motivoReprovado(formato, personalidade)) ?? "não existe nesta personalidade",
    });
    atual = { ...atual, formatos: { ...atual.formatos, [secao]: novo.id } };
  }
  return { composicao: atual, trocados };
}
