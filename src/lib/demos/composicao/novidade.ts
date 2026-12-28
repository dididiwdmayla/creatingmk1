import { ABERTURA, FECHO, formatoDe, formatosAprovados, valoresAprovados } from "./declaracao";
import {
  EIXOS_ACABAMENTO,
  type Acabamento,
  type Composicao,
  type ComposicaoDaSkin,
  type EixoAcabamento,
  type Impressao,
} from "./types";

/** Quão diferente uma demo é das últimas do mesmo template. */

export const HISTORICO_MAX = 40;
/** Parte da distância possível que separa "bem diferente" de "parecida". */
export const DISTANCIA_MINIMA = 0.45;
/** Quantas das últimas demos, no mínimo, a abertura não pode repetir. */
export const ABERTURAS_SEM_REPETIR = 2;
/** Com mais aberturas na skin, a volta é maior: dois terços delas passam antes de uma voltar. */
const PARTE_DA_VOLTA = 2 / 3;

const PESO_ABERTURA = 3;
const PESO_ALTO = 2;
const PESO_ACABAMENTO = 2;
/** Outra personalidade já é outra letra e outra cor. */
const PESO_PERSONALIDADE = 2;

export function pontoAlto(decl: ComposicaoDaSkin, formatos: Record<string, string>): string {
  for (const secao of Object.keys(decl.secoes)) {
    if (secao === ABERTURA || secao === FECHO) continue;
    const formato = formatoDe(decl, secao, formatos[secao]);
    if (formato?.peso === 3) return `${secao}:${formato.id}`;
  }
  return "";
}

export function impressaoDe(
  decl: ComposicaoDaSkin,
  personalidade: string,
  composicao: Pick<Composicao, "formatos" | "acabamento"> & { ordem?: readonly string[] },
): Impressao {
  return {
    personalidade,
    formatos: composicao.formatos,
    acabamento: composicao.acabamento,
    alto: pontoAlto(decl, composicao.formatos),
    ...(composicao.ordem && { rosto: composicao.ordem.slice(0, 2) }),
  };
}

function acabamentosDiferentes(a: Acabamento, b: Acabamento): number {
  return EIXOS_ACABAMENTO.filter((eixo) => a[eixo] !== b[eixo]).length / EIXOS_ACABAMENTO.length;
}

/** De 0 (iguais) a 1 (nada em comum); outra personalidade pode passar de 1. */
export function distancia(decl: ComposicaoDaSkin, a: Impressao, b: Impressao): number {
  const demais = Object.keys(decl.secoes).filter((id) => id !== ABERTURA);
  const total = PESO_ABERTURA + PESO_ALTO + PESO_ACABAMENTO + demais.length;
  let soma = 0;
  if (a.formatos[ABERTURA] !== b.formatos[ABERTURA]) soma += PESO_ABERTURA;
  if (a.alto !== b.alto) soma += PESO_ALTO;
  soma += PESO_ACABAMENTO * acabamentosDiferentes(a.acabamento, b.acabamento);
  for (const id of demais) if (a.formatos[id] !== b.formatos[id]) soma += 1;
  if (a.personalidade !== b.personalidade) soma += PESO_PERSONALIDADE;
  return soma / total;
}

/** A menor distância até o histórico (1 quando não há com o que comparar). */
export function distanciaMinima(
  decl: ComposicaoDaSkin,
  nova: Impressao,
  historico: readonly Impressao[],
): number {
  return historico.reduce((menor, antiga) => Math.min(menor, distancia(decl, nova, antiga)), 1);
}

/** Quanto a abertura pesa no rosto, diante de cada uma das duas seções seguintes. */
const ROSTO_ABERTURA = 2;

/**
 * Há quanto tempo o rosto não aparece, de 0 (na última demo) a 1 (já deu a
 * volta em todos os desenhos). A distância mede a página inteira, e duas
 * páginas distantes podem abrir iguais; é o começo que se vê lado a lado na
 * mesa. Só conta demo da mesma personalidade: outra já é outra letra e cor.
 */
export function frescor(
  decl: ComposicaoDaSkin,
  nova: Impressao,
  historico: readonly Impressao[],
): number {
  const irmas = historico.filter((h) => h.personalidade === nova.personalidade).reverse();
  const partes = [ABERTURA, ...(nova.rosto ?? [])].filter((id) => decl.secoes[id]);
  let soma = 0;
  let pesos = 0;
  for (const id of partes) {
    const volta = formatosAprovados(decl, id, nova.personalidade).length;
    const quando = irmas.findIndex(
      (h) =>
        h.formatos[id] === nova.formatos[id] && (id === ABERTURA || !h.rosto || h.rosto.includes(id)),
    );
    const peso = id === ABERTURA ? ROSTO_ABERTURA : 1;
    soma += peso * (quando < 0 ? 1 : Math.min(1, quando / Math.max(1, volta)));
    pesos += peso;
  }
  return pesos ? soma / pesos : 1;
}

/**
 * 2 = a abertura é a de uma das duas últimas demos; 1 = voltou antes de dar a
 * volta (só conta a mesma personalidade: outra já é outra letra e cor);
 * 0 = não repete. `historico` vem da mais antiga para a mais nova.
 */
export function repeteAbertura(
  decl: ComposicaoDaSkin,
  nova: Impressao,
  historico: readonly Impressao[],
): 0 | 1 | 2 {
  const igual = (antiga: Impressao) => antiga.formatos[ABERTURA] === nova.formatos[ABERTURA];
  if (historico.slice(-ABERTURAS_SEM_REPETIR).some(igual)) return 2;
  const aberturas = formatosAprovados(decl, ABERTURA, nova.personalidade).length;
  const volta = Math.floor(aberturas * PARTE_DA_VOLTA);
  const irmas = historico.filter((h) => h.personalidade === nova.personalidade);
  return volta > 0 && irmas.slice(-volta).some(igual) ? 1 : 0;
}

/** Parte dos eixos de acabamento que precisa mudar quando a abertura volta. */
const ACABAMENTO_QUE_MUDA = 0.6;

/**
 * A abertura sempre volta um dia. Quando volta, não volta com a mesma cara: a
 * seção logo abaixo é outra, a silhueta é outra (quem a muda é o canto ou, na
 * personalidade que não tem canto a escolher, a divisória), o botão é outro e
 * a maior parte do acabamento também. 2 = a cara da última vez; 1 = lembra a
 * penúltima, pela silhueta ou pelo conjunto (só dá para fugir dela quando há
 * três valores); 0 = outra cara.
 */
export function mesmaCara(
  decl: ComposicaoDaSkin,
  nova: Impressao,
  historico: readonly Impressao[],
): 0 | 1 | 2 {
  const irmas = historico
    .filter(
      (h) =>
        h.personalidade === nova.personalidade && h.formatos[ABERTURA] === nova.formatos[ABERTURA],
    )
    .slice(-2)
    .reverse();
  const [ultima, penultima] = irmas;
  if (!ultima) return 0;
  const seguinte = nova.rosto?.[0];
  if (
    seguinte &&
    irmas.some(
      (h) => h.rosto?.[0] === seguinte && h.formatos[seguinte] === nova.formatos[seguinte],
    )
  )
    return 2;
  const valores = (eixo: EixoAcabamento) => valoresAprovados(decl, eixo, nova.personalidade).length;
  const eixos = EIXOS_ACABAMENTO.filter((eixo) => valores(eixo) > 1);
  const mudou = (antiga: Impressao) =>
    eixos.filter((eixo) => antiga.acabamento[eixo] !== nova.acabamento[eixo]);
  const maioria = Math.ceil(eixos.length * ACABAMENTO_QUE_MUDA);
  const silhueta = eixos.includes("canto") ? "canto" : "divisoria";
  const daUltima = mudou(ultima);
  // A silhueta e o botão são o acabamento que se vê na primeira tela.
  if (([silhueta, "botao"] as const).some((eixo) => eixos.includes(eixo) && !daUltima.includes(eixo)))
    return 2;
  if (daUltima.length < maioria) return 2;
  if (!penultima) return 0;
  return penultima.acabamento[silhueta] === nova.acabamento[silhueta] ||
    mudou(penultima).length < maioria
    ? 1
    : 0;
}

export function ehNova(
  decl: ComposicaoDaSkin,
  nova: Impressao,
  historico: readonly Impressao[],
): boolean {
  return (
    repeteAbertura(decl, nova, historico) === 0 &&
    distanciaMinima(decl, nova, historico) >= DISTANCIA_MINIMA
  );
}
