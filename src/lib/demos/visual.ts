import {
  composicaoNoTema,
  fontesDaComposicao,
  ladoDaAbertura,
  normalizarComposicao,
  type Composicao,
} from "./composicao";
import { igualJson } from "./patch";
import { getTheme } from "./registry";
import { aplicarTema } from "./tema";
import type { ModoAgenda } from "./agendaPor";
import type { DemoData, SkinDefinition, TemaPatch, Theme } from "./types";
import { exemploDaSkin, idThemeAtual } from "./variantes";

/** O que uma demo escolheu de aparência: personalidade, ajustes de tema e composição. */
export interface EscolhasVisuais {
  themeId: string | undefined;
  tema?: TemaPatch;
  composicao?: Composicao | null;
  agendaPor?: ModoAgenda;
}

export interface VisualResolvido {
  theme: Theme;
  /** Camada de exemplo da montagem, já com a ordem da composição (abaixo do patch). */
  exemplo: DemoData;
  /** Só quando a skin aceita e a demo tem: já sem formato que saiu do registro. */
  composicao?: Composicao;
  /** Fontes extras que os formatos em uso pedem (ver `SkinDefinition.fontesVariante`). */
  fontesExtras: string[];
}

/**
 * Tema MAIS composição, resolvidos num lugar só: página pública, prévia do
 * link, editor, harness e apresentação passam todos por aqui.
 *
 * A composição entra DEPOIS de `aplicarTema` (que retorna cedo sem patch e
 * tem um ramo próprio para a lancheria). Sem ela, o tema é o de sempre, o
 * mesmo objeto.
 */
export function resolverVisual(skin: SkinDefinition, escolhas: EscolhasVisuais): VisualResolvido {
  const base = aplicarTema(
    getTheme(skin, escolhas.themeId),
    escolhas.tema,
    skin.heroEscalaLimites,
  );
  const decl = skin.composicao;
  if (!decl || !escolhas.composicao)
    return {
      theme: base,
      exemplo: exemploDaSkin(skin, escolhas.themeId, undefined, escolhas.agendaPor),
      fontesExtras: [],
    };

  const composicao = normalizarComposicao(decl, base.id, escolhas.composicao);
  const noTema = composicaoNoTema(composicao);
  // Raio escolhido na aba Tema é da pessoa: o canto do acabamento sai da frente.
  if (escolhas.tema?.raio) noTema.acabamento = { ...noTema.acabamento, canto: undefined };
  // O alinhamento do título é do FORMATO da abertura; o que a pessoa escolheu
  // na aba Tema vence.
  const alinhamento =
    escolhas.tema?.heroTitulo?.alinhamento ?? ladoDaAbertura(decl, base.id, composicao);
  const comComposicao: Theme = {
    ...base,
    composicao: noTema,
    ...(alinhamento && { heroTitulo: { ...base.heroTitulo, alinhamento } }),
  };
  return {
    theme: skin.comporTema?.(comComposicao) ?? comComposicao,
    exemplo: exemploDaSkin(skin, escolhas.themeId, composicao, escolhas.agendaPor),
    composicao,
    fontesExtras: fontesDaComposicao(decl, composicao),
  };
}

/** Classes das fontes da personalidade, mais as que os formatos em uso pedem. */
export async function fontesDaDemo(
  skin: SkinDefinition,
  themeId: string | undefined,
  fontesExtras: readonly string[],
): Promise<string> {
  // Id antigo passa pelo apelido antes: sem isso a demo abre na variante
  // certa com a fonte da default.
  if (!skin.fontesVariante) return "";
  const id = idThemeAtual(skin, themeId);
  return fontesExtras.length ? skin.fontesVariante(id, fontesExtras) : skin.fontesVariante(id);
}

/**
 * O conteúdo aberto no editor quando a BASE troca de ordem (outra composição):
 * quem estava na ordem da base acompanha; quem arrumou à mão fica.
 */
export function seguirOrdem(dados: DemoData, antes: DemoData, depois: DemoData): DemoData {
  return igualJson(dados.ordemSecoes, antes.ordemSecoes)
    ? { ...dados, ordemSecoes: depois.ordemSecoes }
    : dados;
}
