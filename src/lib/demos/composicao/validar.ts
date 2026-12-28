import { formatoDe } from "./declaracao";
import {
  DIRECOES,
  EIXOS_ACABAMENTO,
  VERSAO_COMPOSICAO,
  type Composicao,
  type ComposicaoDaSkin,
} from "./types";

function mapa(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

const CHAVES = ["versao", "semente", "direcao", "formatos", "acabamento", "ordem", "travas"];

/**
 * Validação do campo `composicao` do PUT da demo. Só passa o que a skin
 * declara: o que se grava é o resultado, e ele precisa ser desenhável.
 * `null` é escolha legítima ("Original do template").
 */
export function validarComposicao(
  valor: unknown,
  decl: ComposicaoDaSkin | undefined,
  problemas: string[],
): Composicao | null | undefined {
  if (valor === undefined) return undefined;
  if (valor === null) return decl ? null : undefined;
  if (!decl) {
    problemas.push("composicao: esta skin não tem composição");
    return undefined;
  }
  if (!mapa(valor)) {
    problemas.push("composicao deve ser um objeto ou null");
    return undefined;
  }
  const antes = problemas.length;
  for (const chave of Object.keys(valor))
    if (!CHAVES.includes(chave)) problemas.push(`composicao.${chave} não é um campo conhecido`);
  if (valor.versao !== VERSAO_COMPOSICAO)
    problemas.push(`composicao.versao deve ser ${VERSAO_COMPOSICAO}`);
  if (typeof valor.semente !== "string" || !valor.semente || valor.semente.length > 200)
    problemas.push("composicao.semente deve ser texto (até 200 letras)");
  if (!(DIRECOES as readonly unknown[]).includes(valor.direcao))
    problemas.push(`composicao.direcao deve ser uma de: ${DIRECOES.join(", ")}`);
  else if (!(decl.direcoes as readonly unknown[]).includes(valor.direcao))
    problemas.push(`composicao.direcao: esta skin aceita ${decl.direcoes.join(", ")}`);

  const secoes = Object.keys(decl.secoes);
  if (!mapa(valor.formatos)) problemas.push("composicao.formatos deve ser um objeto");
  else {
    for (const [secao, id] of Object.entries(valor.formatos)) {
      if (!secoes.includes(secao)) problemas.push(`composicao.formatos.${secao} não é uma seção`);
      else if (typeof id !== "string" || !formatoDe(decl, secao, id))
        problemas.push(`composicao.formatos.${secao} deve ser um de: ${decl.secoes[secao].formatos.map((f) => f.id).join(", ")}`);
    }
    for (const secao of secoes)
      if (valor.formatos[secao] === undefined) problemas.push(`composicao.formatos.${secao} é obrigatório`);
  }

  if (!mapa(valor.acabamento)) problemas.push("composicao.acabamento deve ser um objeto");
  else
    for (const [eixo, id] of Object.entries(valor.acabamento)) {
      const valores = decl.acabamento[eixo as (typeof EIXOS_ACABAMENTO)[number]];
      if (!valores) problemas.push(`composicao.acabamento.${eixo} não existe nesta skin`);
      else if (!valores.some((v) => v.id === id))
        problemas.push(`composicao.acabamento.${eixo} deve ser um de: ${valores.map((v) => v.id).join(", ")}`);
    }

  for (const lista of ["ordem", "travas"] as const) {
    const itens = valor[lista];
    if (lista === "travas" && itens === undefined) continue;
    if (!Array.isArray(itens) || itens.length > secoes.length || itens.some((id) => !secoes.includes(id as string)))
      problemas.push(`composicao.${lista} deve ser uma lista de seções`);
  }
  return problemas.length > antes ? undefined : (valor as unknown as Composicao);
}
