/**
 * O que o editor e a prévia ao vivo (`/demo-preview`, dentro de um iframe)
 * dizem um ao outro por `postMessage`.
 */

/** Editor → prévia: o estado completo da demo. */
export const MSG_PREVIEW = "radar-demo-preview";
/** Prévia → editor: pode mandar o estado. */
export const MSG_PRONTO = "radar-demo-preview-pronto";
/** Prévia → editor: tocaram num texto ou foto que o painel edita. */
export const MSG_SLOT = "radar-demo-slot";
/**
 * Prévia → editor: qual seção está à vista, ou qual foi tocada. Só no modo
 * sorteio e na comparação, em que tocar escolhe a seção em vez do campo.
 */
export const MSG_SECAO = "radar-demo-secao";

/** Editor → prévia (`src`) e a resposta (`src`, `recortes`): em que caixas esta foto sai. */
export const MSG_RECORTES = "radar-demo-recortes";

/** Uma caixa em que a foto aparece na página, em px de tela. */
export interface RecorteDaPrevia {
  largura: number;
  altura: number;
  /** Canto da caixa (`50%` num círculo). */
  raio: string;
  /** Onde o template enquadra quando não há ponto marcado. */
  posicao: string;
}

/**
 * Como a prévia se comporta:
 * - `edicao`: tocar abre o campo;
 * - `sorteio`: tocar escolhe a seção;
 * - `leve`: só a abertura e as duas seções seguintes, sem efeito de fundo nem
 *   botão de WhatsApp (quem manda o tema já o manda sem animação).
 */
export type ModoPrevia = "edicao" | "sorteio" | "leve";

/** Página leve: some tudo depois da terceira seção. Também nas miniaturas de "A cara do seu site". */
export const SO_TRES = `${Array(3).fill("[data-d-secao]").join(" ~ ")} ~ * { display: none !important; }`;
