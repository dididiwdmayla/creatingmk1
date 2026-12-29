import { comTextosDoSite } from "./variantes";
import { igualJson, montarPatch } from "./patch";
import { migrarPrecos } from "./precos";
import type { DemoData, DemoDataPatch, DemoSecao, SkinDefinition } from "./types";

/**
 * TROCAR DE VARIANTE com a demo aberta no editor (ver "Variante de skin" em
 * ARCHITECTURE.md).
 *
 * A variante é a camada de EXEMPLO, então trocá-la troca textos e ordem das
 * seções, não só a cor. O editor guarda o DemoData EFETIVO: sem refazê-lo,
 * os textos da variante anterior ficavam na tela e entravam no patch como
 * se fossem edição do operador.
 *
 * Módulo puro. A montagem vem de fora porque difere entre a demo de lead e
 * a avulsa (ver `ClienteDemo`, no editor).
 */
export interface MontagemDemo<R> {
  base(registro: R, skin: SkinDefinition, themeId?: string): DemoData;
  montar(registro: R, skin: SkinDefinition, patch?: DemoDataPatch, themeId?: string): DemoData;
}

/** Campos trocados por inteiro: a lista ou o objeto é uma edição só. */
const CAMPOS_INTEIROS = ["slogan", "servicos", "depoimentos", "lancheria", "ordemSecoes"] as const;

/** Serviço salvo antes de `precoValor` existir se compara já migrado, como a montagem o lê. */
function comparavel(campo: (typeof CAMPOS_INTEIROS)[number], dados: DemoDataPatch): unknown {
  return campo === "servicos" && dados.servicos ? migrarPrecos(dados.servicos) : dados[campo];
}

/**
 * O patch sem o que é TEXTO DE TEMPLATE: todo valor idêntico ao exemplo de
 * alguma variante da mesma skin, no mesmo campo, nas duas versões (a comum e
 * a de quem agenda pelo site). Identidade (nome, endereço,
 * contato), imagem e vídeo nunca saem, nem são comparados.
 */
export function semTextoDeTemplate(skin: SkinDefinition, patch: DemoDataPatch): DemoDataPatch {
  const exemplos = (
    skin.variantes?.map((v) => ({ id: v.id, exemplo: v.exemplo })) ?? [
      { id: skin.themeDefault.id, exemplo: skin.demoDataExemplo },
    ]
  ).flatMap(({ id, exemplo }) => {
    const noSite = skin.agenda?.[id];
    return noSite ? [exemplo, comTextosDoSite(exemplo, noSite)] : [exemplo];
  });
  const limpo: DemoDataPatch = { ...patch };

  for (const campo of CAMPOS_INTEIROS) {
    if (limpo[campo] === undefined) continue;
    const valor = comparavel(campo, limpo);
    if (exemplos.some((exemplo) => igualJson(valor, comparavel(campo, exemplo)))) {
      delete limpo[campo];
    }
  }

  if (limpo.secoes) {
    const secoes: Record<string, DemoSecao> = {};
    for (const [id, secao] of Object.entries(limpo.secoes)) {
      // `oculta: true` entra na mesma regra: se alguma variante já nasce com
      // a seção oculta, a ocultação é do arranjo dela.
      const restante = Object.fromEntries(
        Object.entries(secao).filter(
          ([campo, valor]) =>
            !exemplos.some((exemplo) => {
              const doExemplo = exemplo.secoes[id]?.[campo as keyof DemoSecao];
              return doExemplo !== undefined && igualJson(valor, doExemplo);
            }),
        ),
      ) as DemoSecao;
      if (Object.keys(restante).length > 0) secoes[id] = restante;
    }
    if (Object.keys(secoes).length > 0) limpo.secoes = secoes;
    else delete limpo.secoes;
  }

  if (limpo.imagensAlt) {
    const imagensAlt = Object.fromEntries(
      Object.entries(limpo.imagensAlt).filter(
        ([slot, alt]) => !exemplos.some((exemplo) => exemplo.imagensAlt?.[slot] === alt),
      ),
    );
    if (Object.keys(imagensAlt).length > 0) limpo.imagensAlt = imagensAlt;
    else delete limpo.imagensAlt;
  }

  return limpo;
}

/**
 * Os dados do editor refeitos na variante `para`: fica o que o operador
 * escreveu, o resto passa a ser o de `para`. Com `de === para`, tira de uma
 * demo os textos que são de outra variante.
 */
export function trocarVariante<R>({
  montagem,
  registro,
  skin,
  dados,
  de,
  para,
}: {
  montagem: MontagemDemo<R>;
  registro: R;
  skin: SkinDefinition;
  dados: DemoData;
  de: string;
  para: string;
}): DemoData {
  const patch = semTextoDeTemplate(
    skin,
    montarPatch(montagem.base(registro, skin, de), dados, skin),
  );
  return montagem.montar(registro, skin, comExibidas(patch, dados), para);
}

/**
 * Os dados do editor quando muda SÓ como o cliente agenda: outra base, o mesmo
 * patch. Ao contrário da troca de variante, nada do que está no patch sai.
 */
export function trocarAgenda<R>({
  antes,
  depois,
  registro,
  skin,
  dados,
  themeId,
}: {
  antes: MontagemDemo<R>;
  depois: MontagemDemo<R>;
  registro: R;
  skin: SkinDefinition;
  dados: DemoData;
  themeId: string;
}): DemoData {
  const patch = montarPatch(antes.base(registro, skin, themeId), dados, skin);
  return depois.montar(registro, skin, comExibidas(patch, dados), themeId);
}

/**
 * Seção que o operador mandou EXIBIR numa variante que a esconde: nas que já a
 * mostram isso não é diferença e some do patch. Sem levar a escolha adiante, ir
 * a outra variante e voltar esconderia a seção de novo.
 */
function comExibidas(patch: DemoDataPatch, dados: DemoData): DemoDataPatch {
  const secoes = { ...patch.secoes };
  for (const [id, secao] of Object.entries(dados.secoes)) {
    if (secao.oculta === false) secoes[id] = { ...secoes[id], oculta: false };
  }
  return Object.keys(secoes).length > 0 ? { ...patch, secoes } : patch;
}

/** O patch sem as ocultações, que são arranjo e não texto. */
function semOcultas(patch: DemoDataPatch): DemoDataPatch {
  const secoes = Object.entries(patch.secoes ?? {})
    .map(([id, secao]) => [id, { ...secao, oculta: undefined }] as const)
    .filter(([, secao]) => Object.values(secao).some((valor) => valor !== undefined));
  return { ...patch, secoes: secoes.length > 0 ? Object.fromEntries(secoes) : undefined };
}

/**
 * A demo tem texto que é de OUTRA variante? Acontece em demo salva antes de
 * `trocarVariante` existir. Quem escreveu tudo à mão não é acusado; ocultar
 * uma seção que outra variante também oculta, sozinho, também não.
 */
export function temTextoDeOutraVariante<R>({
  montagem,
  registro,
  skin,
  dados,
  themeId,
}: {
  montagem: MontagemDemo<R>;
  registro: R;
  skin: SkinDefinition;
  dados: DemoData;
  themeId: string;
}): boolean {
  const patch = montarPatch(montagem.base(registro, skin, themeId), dados, skin);
  return !igualJson(semOcultas(patch), semOcultas(semTextoDeTemplate(skin, patch)));
}
