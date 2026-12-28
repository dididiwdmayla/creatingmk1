import {
  ABERTURA,
  direcaoAceita,
  existeNa,
  formatoDe,
  originalDaSecao,
} from "./declaracao";
import { ordemCompleta } from "./motor";
import {
  EIXOS_ACABAMENTO,
  VERSAO_COMPOSICAO,
  type Acabamento,
  type Composicao,
  type ComposicaoDaSkin,
  type ComposicaoNoTema,
  type EixoAcabamento,
} from "./types";

/**
 * Da composição gravada ao que a página usa. Formato que saiu do registro
 * cai no original daquela seção: demo publicada nunca quebra por causa disso.
 * Formato REPROVADO depois continua valendo em quem já o usa.
 */
export function normalizarComposicao(
  decl: ComposicaoDaSkin,
  personalidade: string,
  composicao: Composicao,
): Composicao {
  const formatos: Record<string, string> = {};
  for (const secao of Object.keys(decl.secoes)) {
    const pedido = formatoDe(decl, secao, composicao.formatos?.[secao]);
    const formato =
      pedido && existeNa(pedido, personalidade)
        ? pedido
        : originalDaSecao(decl, secao, personalidade);
    if (formato) formatos[secao] = formato.id;
  }
  const acabamento: Acabamento = {};
  for (const eixo of EIXOS_ACABAMENTO) {
    const valor = composicao.acabamento?.[eixo];
    if (valor && decl.acabamento[eixo]?.some((v) => v.id === valor)) acabamento[eixo] = valor;
  }
  const travas = (composicao.travas ?? []).filter((id) => decl.secoes[id]);
  return {
    versao: VERSAO_COMPOSICAO,
    semente: composicao.semente,
    direcao: direcaoAceita(decl, composicao.direcao),
    formatos,
    acabamento,
    ordem: ordemCompleta(decl, composicao.ordem ?? []),
    ...(travas.length > 0 && { travas }),
  };
}

export function composicaoNoTema(composicao: Composicao): ComposicaoNoTema {
  return { formatos: composicao.formatos, acabamento: composicao.acabamento };
}

/** Fontes extras que os formatos em uso pedem (só elas são carregadas). */
export function fontesDaComposicao(
  decl: ComposicaoDaSkin,
  { formatos, acabamento }: ComposicaoNoTema,
): string[] {
  const dosFormatos = Object.keys(decl.secoes).map(
    (secao) => formatoDe(decl, secao, formatos[secao])?.fonte,
  );
  const doAcabamento = EIXOS_ACABAMENTO.map(
    (eixo) => decl.acabamento[eixo]?.find((v) => v.id === acabamento[eixo])?.fonte,
  );
  return [...new Set([...dosFormatos, ...doAcabamento].filter((f) => f !== undefined))];
}

/**
 * O que cada seção à vista leva no marcador (`SecaoMarcada`): eixo e fundo do
 * formato, para a divisória cair no eixo do texto e não riscar bloco de cor, e
 * a faixa de fundo alternado.
 */
export function marcasDasSecoes(
  decl: ComposicaoDaSkin,
  noTema: ComposicaoNoTema | undefined,
  visiveis: readonly string[],
): Record<string, Record<`data-cp-${string}`, string>> {
  if (!noTema) return {};
  const faixas = secoesComFaixa(decl, noTema, visiveis);
  return Object.fromEntries(
    visiveis.map((id) => [
      id,
      {
        "data-cp-eixo": formatoDe(decl, id, noTema.formatos[id])?.eixo ?? "esquerda",
        "data-cp-fundo": formatoDe(decl, id, noTema.formatos[id])?.fundo ?? "pagina",
        ...(faixas.includes(id) && { "data-cp-faixa": "" }),
      },
    ]),
  );
}

/** Espaços de imagem que os formatos em uso não mostram, e a seção de cada um. */
export function imagensOcultasPor(
  decl: ComposicaoDaSkin,
  formatos: Record<string, string>,
): Record<string, { modo: "nenhum" | "so-titulo"; secao: string }> {
  const saida: Record<string, { modo: "nenhum" | "so-titulo"; secao: string }> = {};
  for (const secao of Object.keys(decl.secoes)) {
    const ocultas = formatoDe(decl, secao, formatos[secao])?.semImagens ?? {};
    for (const [espaco, modo] of Object.entries(ocultas)) saida[espaco] = { modo, secao };
  }
  return saida;
}

/**
 * Seções que recebem a faixa de fundo alternado, quando a divisória é essa.
 * Uma sim, uma não, sem encostar em seção que já tem fundo próprio.
 */
export function secoesComFaixa(
  decl: ComposicaoDaSkin,
  noTema: ComposicaoNoTema | undefined,
  visiveis: readonly string[],
): string[] {
  if (noTema?.acabamento.divisoria !== "faixa") return [];
  const fundo = (id: string | undefined) =>
    id === undefined ? "pagina" : (formatoDe(decl, id, noTema.formatos[id])?.fundo ?? "pagina");
  const saida: string[] = [];
  visiveis.forEach((id, i) => {
    if (id === ABERTURA || fundo(id) !== "pagina") return;
    if (saida.includes(visiveis[i - 1])) return;
    if (fundo(visiveis[i - 1]) === "alto" || fundo(visiveis[i + 1]) === "alto") return;
    saida.push(id);
  });
  return saida;
}

/**
 * Atributos na raiz da skin: `data-cp` (há composição) e o acabamento
 * (`data-cp-canto="reto"`…). Sem composição, nenhum: é por eles que a folha
 * conserta um formato sem tocar na demo que já existe.
 */
export function atributosDoAcabamento(
  noTema: ComposicaoNoTema | undefined,
): Partial<Record<"data-cp" | `data-cp-${EixoAcabamento}`, string>> {
  if (!noTema) return {};
  return {
    "data-cp": "",
    ...Object.fromEntries(
      EIXOS_ACABAMENTO.flatMap((eixo) => {
        const valor = noTema.acabamento[eixo];
        return valor ? [[`data-cp-${eixo}`, valor]] : [];
      }),
    ),
  };
}
