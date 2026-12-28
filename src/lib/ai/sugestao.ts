import { reserveQuota, type UsageCounts } from "@/lib/costs";
import { fontesPorPapel } from "@/lib/demos/fontes";
import { idiomaEfetivoDemo } from "@/lib/demos/idioma";
import { HEX_RE } from "@/lib/demos/tema";
import { agendaPeloSite, type ModoAgenda } from "@/lib/demos/agendaPor";
import { comTextosDoSite, temaCalibrado } from "@/lib/demos/variantes";
import {
  ANIMACOES,
  type Animacao,
  type DemoItem,
  type DemoLancheria,
  type SkinDefinition,
} from "@/lib/demos/types";
import type { UsageDb } from "@/lib/firestore-like";
import { IDIOMA_PADRAO, idiomaLabel } from "@/lib/idioma";
import type { Lead } from "@/lib/leads/types";
import { type CtxIA, reserveQuotaOptsIA } from "./ctx";
import { AiError, gerarJson } from "./gemini";
import { linhasAgendaNoSite, linhasRegrasSugestao } from "./regrasTexto";
import { NIVEL_IA_PADRAO, type NivelIA } from "./nivel";

/**
 * Sugestão de demo gerada pelo Gemini: um ponto de partida de tema + textos
 * para a Forja, calibrado pelo nicho e pelos dados públicos já salvos do
 * lead. O modelo NUNCA escreve direto na demo — a rota devolve a sugestão
 * validada e o editor mostra preview com aplicar/descartar; mesmo aplicada,
 * nada persiste sem o "Salvar" normal do editor.
 *
 * Tudo que a sugestão referencia fica DENTRO do que o sistema de demos já
 * valida: preset do tema entre os da skin (paleta dentro dos tokens do
 * Theme), `destaque` como o único token de cor patchável (TemaPatch),
 * fonte da lista curada (papel display), nível de animação de ANIMACOES e
 * títulos apenas para seções do contrato da skin.
 */

/** Limites dos textos curtos (clamp na validação — não motivo de retry). */
const SLOGAN_MAX = 120;
const DESCRICAO_MAX = 400;
const TITULO_MAX = 80;
const ROTULO_MAX = 40;
const CTA_MAX = 60;

/** Título/subtítulo/detalhe/texto de UM item de `DemoSecao.itens` (nível "completo"). */
export interface SugestaoItem {
  titulo: string;
  subtitulo?: string;
  detalhe?: string;
  texto?: string;
}

/** Textos de UMA seção não-fixa no nível "completo" (ver textosSecoes). */
export interface SugestaoSecaoTexto {
  rotulo?: string;
  titulo?: string;
  texto?: string;
  cta?: string;
  ctaSecundaria?: string;
  /**
   * `DemoSecao.itens` da seção, na MESMA ordem/quantidade do exemplo
   * (`skin.demoDataExemplo.secoes[id].itens` — nunca inventa nem remove
   * item, mesmo critério de `servicos`/`depoimentos`). Presente (e
   * obrigatório) só quando a seção tem itens de exemplo.
   */
  itens?: SugestaoItem[];
}

/** Nome/descrição de UM serviço no nível "completo" (ver `servicos`). Preço NUNCA entra — é dado, não conteúdo. */
export interface SugestaoServico {
  nome: string;
  descricao?: string;
}

/** Autor/texto de UM depoimento no nível "completo" (ver `depoimentos`). */
export interface SugestaoDepoimento {
  autor: string;
  texto: string;
}

export interface SugestaoDemo {
  /** Preset de tema da skin (paleta/base dentro dos tokens do Theme) — numa skin com `variantes`, o id da variante. */
  themeId: string;
  /**
   * Cor primária #rrggbb por cima do preset (TemaPatch.destaque). Ausente
   * nas skins de tema CALIBRADO (`temaCalibrado` — ver `quente`/`frio`
   * abaixo): `aplicarTema` ignora `destaque` inteiramente pra elas.
   */
  destaque?: string;
  /**
   * Id da lista curada de fontes, papel "display" (TemaPatch.fonteDisplay).
   * Ausente nas skins de tema calibrado — a tipografia vem da folha de
   * fontes da variante, não da lista curada (mesmo motivo de `destaque`).
   */
  fonteDisplay?: string;
  /** Nível de animação do tema. Ausente nas skins de tema calibrado (idem). */
  animacao?: Animacao;
  /**
   * Papel "comida" (preço/CTA) do par quente/frio — só nas skins de tema
   * CALIBRADO (`temaCalibrado(skin)`), que leem EXCLUSIVAMENTE esses dois
   * papéis em vez de um `destaque` único (ver `aplicarTema`, ramo
   * `preset.lancheria`, em lib/demos/tema.ts).
   */
  quente?: string;
  /** Papel "sistema" (medição/estados) do par quente/frio — idem `quente`. */
  frio?: string;
  /** Frase de efeito curta (DemoData.slogan), pt-BR — ausente em "toque-leve". */
  slogan?: string;
  /** Descrição curta do negócio (texto do hero) — ausente em "toque-leve". */
  descricao?: string;
  /**
   * Etiqueta pequena do hero (`DemoData.secoes.hero.rotulo`) — ausente em
   * "toque-leve"; só existe quando a skin tem `rotulo` no hero de exemplo
   * (a fixa não some do schema inteira: só o `titulo`, identidade, fica de
   * fora — ver "Idioma da IA na demo" / correção do schema dinâmico).
   */
  heroRotulo?: string;
  /** CTA principal do hero (`DemoData.secoes.hero.cta`) — mesmo critério de `heroRotulo`. */
  heroCta?: string;
  /** CTA secundário do hero (`DemoData.secoes.hero.ctaSecundaria`) — mesmo critério de `heroRotulo`. */
  heroCtaSecundaria?: string;
  /**
   * Nível "completo": `DemoData.secoes.hero.itens` (fatos curtos
   * da abertura), na mesma ordem/quantidade do exemplo — só
   * existe quando o hero da skin ativa TEM itens de exemplo.
   */
  heroItens?: SugestaoItem[];
  /**
   * Título por seção do contrato da skin (DemoData.secoes[id].titulo) — só
   * no nível "equilibrado"; no "completo" o mesmo papel é coberto (com mais
   * campos) por `textosSecoes`.
   */
  titulosSecoes?: Record<string, string>;
  /**
   * Nível "completo": rótulo/título/texto/CTAs de cada seção NÃO-fixa,
   * reescritos no tom do nicho e no idioma da região — superset de
   * `titulosSecoes` (nunca os dois juntos na mesma sugestão).
   */
  textosSecoes?: Record<string, SugestaoSecaoTexto>;
  /**
   * Nível "completo": nome/descrição de CADA serviço do contrato da skin
   * (`skin.demoDataExemplo.servicos`, na mesma ordem/quantidade — preço
   * nunca entra, é dado do lead). Ausente quando a skin não tem serviços
   * (nunca acontece hoje — o registro exige ao menos um).
   */
  servicos?: SugestaoServico[];
  /**
   * Nível "completo": autor/texto de CADA depoimento do contrato da skin
   * (`skin.demoDataExemplo.depoimentos`, mesma ordem/quantidade). Ausente
   * quando a skin não tem depoimentos de exemplo (ex.: lancheria,
   * barbearia2 — ver `schemaListaDepoimentos`).
   */
  depoimentos?: SugestaoDepoimento[];
  /**
   * Nível "equilibrado"/"completo": textos do catálogo raio-x — só nas
   * skins de tema CALIBRADO (ver `quente`/`frio`). O modelo de conteúdo
   * delas é `DemoLancheria` (catálogo comercial calibrado), não
   * `secoes`/`servicos`/`depoimentos` — `titulosSecoes`/`textosSecoes`
   * nunca aparecem junto de `lancheriaTextos` na mesma sugestão.
   */
  lancheriaTextos?: SugestaoLancheriaTextos;
  /**
   * Nível "completo": nome de CADA lanche do cardápio calibrado
   * (`skin.demoDataExemplo.lancheria.lanches`, mesma ordem/quantidade —
   * preço nunca entra, é dado do lead). Só nas skins de tema calibrado.
   */
  lanches?: SugestaoNomeItem[];
  /**
   * Nível "completo": nome de CADA bebida/acompanhamento do catálogo
   * calibrado (`skin.demoDataExemplo.lancheria.extras`, mesma
   * ordem/quantidade). Só nas skins de tema calibrado.
   */
  extras?: SugestaoNomeItem[];
}

/**
 * Textos do catálogo raio-x (`DemoLancheria.textos`, ver `TextosCasa` no
 * pacote calibrado) — só os slots de CONTEÚDO: `heroFoto`/`historiaFoto`
 * ficam de fora (são caminho de asset do acervo, sempre substituídos pelo
 * slot de imagem padrão da Forja — ver `dadosDaLancheria`), nunca texto
 * livre. `registro`/`rodape` também ficam fora quando a skin não entra: a
 * skin ativa é sempre montada a partir da PRIMEIRA variante do registro
 * (mesmo critério de `heroRotulo`/`heroCta` para as skins nativas — ver
 * `chavesParaNivel`), e nela os dois vêm vazios no acervo calibrado.
 */
export interface SugestaoLancheriaTextos {
  heroTitulo?: string;
  heroDescricao?: string;
  /** Texto alternativo da foto de abertura — descreve a cena, é conteúdo (ver adapter.ts). */
  heroAlt?: string;
  historiaTitulo?: string;
  /** Parágrafos da história da casa, tamanho FIXO (== exemplo da skin). */
  historia?: string[];
  /** Texto alternativo da foto da seção "A chapa" — idem `heroAlt`. */
  historiaAlt?: string;
  carimbo?: string;
}

/** Nome de UM item do catálogo raio-x (`lanches`/`extras`) — preço nunca entra. */
export interface SugestaoNomeItem {
  nome: string;
}

/** Chaves de topo aceitas na resposta do Gemini, de acordo com o nível e a SKIN ATIVA (não a união de todas). */
const CHAVES_BASE = ["themeId", "destaque", "fonteDisplay", "animacao"] as const;

/**
 * `DemoSecao` de exemplo do hero da skin ativa — nunca undefined na
 * prática (toda skin declara `secoes.hero`), mas o contrato é
 * `Record<string, DemoSecao>` então o acesso é opcional.
 */
function heroExemplo(skin: SkinDefinition) {
  return skin.demoDataExemplo.secoes.hero;
}

function chavesParaNivel(skin: SkinDefinition, nivel: NivelIA): string[] {
  if (nivel === "toque-leve") return [...CHAVES_BASE];
  const chaves: string[] = [...CHAVES_BASE, "slogan", "descricao", "idioma"];
  const hero = heroExemplo(skin);
  if (hero?.rotulo) chaves.push("heroRotulo");
  if (hero?.cta) chaves.push("heroCta");
  if (hero?.ctaSecundaria) chaves.push("heroCtaSecundaria");
  if (nivel === "equilibrado") {
    chaves.push("titulosSecoes");
    return chaves;
  }
  chaves.push("textosSecoes");
  if (hero?.itens && hero.itens.length > 0) chaves.push("heroItens");
  if (skin.demoDataExemplo.servicos.length > 0) chaves.push("servicos");
  if (skin.demoDataExemplo.depoimentos.length > 0) chaves.push("depoimentos");
  return chaves;
}

/**
 * Seções que a IA pode intitular: só as NÃO-fixas. O título da fixa (hero)
 * é o nome/wordmark do negócio nas skins atuais — a IA não mexe nele; a
 * `descricao` vai pro texto do hero (rótulo/CTAs/itens do hero entram à
 * parte, via `heroRotulo`/`heroCta`/`heroCtaSecundaria`/`heroItens`).
 */
function secoesTitulaveis(skin: SkinDefinition) {
  return skin.secoes.filter((secao) => !secao.fixa);
}

/** Descrição compacta de `DemoItem[]` de exemplo, pro prompt (ver `itens`/`heroItens`). */
function descreverItens(itens: DemoItem[]): string {
  return itens
    .map((item, i) => {
      const partes = [item.titulo, item.subtitulo, item.detalhe, item.texto].filter(Boolean);
      return `${i + 1}. "${partes.join(" / ")}"`;
    })
    .join("; ");
}

function idsFontesDisplay(skin: SkinDefinition): string[] {
  const curadas = fontesPorPapel("display").map((fonte) => fonte.id);
  // Recomendadas da skin primeiro — vira dica de ordem no schema/prompt.
  const recomendadas = (skin.fontesRecomendadas ?? []).filter((id) => curadas.includes(id));
  return [...recomendadas, ...curadas.filter((id) => !recomendadas.includes(id))];
}

/**
 * Schema de `itens`: array de comprimento FIXO (== quantidade de itens de
 * exemplo daquela seção — nunca inventa nem remove item, mesmo critério de
 * `servicos`/`depoimentos`), com título/subtítulo/detalhe/texto por item
 * (`DemoItem` — só `titulo` é obrigatório). `undefined` quando a seção não
 * tem itens de exemplo.
 */
function schemaListaItens(itensExemplo: DemoItem[] | undefined): Record<string, unknown> | undefined {
  const quantidade = itensExemplo?.length ?? 0;
  if (quantidade === 0) return undefined;
  return {
    type: "array",
    minItems: quantidade,
    maxItems: quantidade,
    items: {
      type: "object",
      additionalProperties: false,
      required: ["titulo"],
      properties: {
        titulo: { type: "string", maxLength: TITULO_MAX },
        subtitulo: { type: "string", maxLength: TITULO_MAX },
        detalhe: { type: "string", maxLength: ROTULO_MAX },
        texto: { type: "string", maxLength: DESCRICAO_MAX },
      },
    },
  };
}

/** Schema de UMA seção não-fixa no nível "completo" (ver SugestaoSecaoTexto). */
function schemaSecaoTexto(itensExemplo: DemoItem[] | undefined): Record<string, unknown> {
  const properties: Record<string, unknown> = {
    rotulo: { type: "string", maxLength: ROTULO_MAX },
    titulo: { type: "string", maxLength: TITULO_MAX },
    texto: { type: "string", maxLength: DESCRICAO_MAX },
    cta: { type: "string", maxLength: CTA_MAX },
    ctaSecundaria: { type: "string", maxLength: CTA_MAX },
  };
  const itens = schemaListaItens(itensExemplo);
  if (!itens) {
    return { type: "object", additionalProperties: false, properties };
  }
  properties.itens = itens;
  return { type: "object", additionalProperties: false, required: ["itens"], properties };
}

/**
 * Schema de `servicos`: array de comprimento FIXO (== quantidade de
 * serviços da skin ativa, `skin.demoDataExemplo.servicos` — nunca a união
 * de todas as skins), nome+descrição por item. `undefined` só quando a
 * skin não tem nenhum serviço de exemplo (não acontece hoje).
 */
function schemaListaServicos(skin: SkinDefinition): Record<string, unknown> | undefined {
  const quantidade = skin.demoDataExemplo.servicos.length;
  if (quantidade === 0) return undefined;
  return {
    type: "array",
    minItems: quantidade,
    maxItems: quantidade,
    items: {
      type: "object",
      additionalProperties: false,
      required: ["nome"],
      properties: {
        nome: { type: "string", maxLength: TITULO_MAX },
        descricao: { type: "string", maxLength: DESCRICAO_MAX },
      },
    },
  };
}

/**
 * Schema de `depoimentos`: array de comprimento FIXO (== quantidade de
 * depoimentos de exemplo da skin ativa). `undefined` quando a skin não
 * tem depoimentos de exemplo (ex.: lancheria, barbearia2).
 */
function schemaListaDepoimentos(skin: SkinDefinition): Record<string, unknown> | undefined {
  const quantidade = skin.demoDataExemplo.depoimentos.length;
  if (quantidade === 0) return undefined;
  return {
    type: "array",
    minItems: quantidade,
    maxItems: quantidade,
    items: {
      type: "object",
      additionalProperties: false,
      required: ["autor", "texto"],
      properties: {
        autor: { type: "string", maxLength: TITULO_MAX },
        texto: { type: "string", maxLength: DESCRICAO_MAX },
      },
    },
  };
}

/**
 * Catálogo de exemplo (`DemoLancheria`) da skin de tema calibrado ativa —
 * SEMPRE o da primeira variante do registro (mesmo critério de
 * `skin.demoDataExemplo` pras demais skins). Lança se chamada fora de uma
 * skin calibrada — só os ramos `temaCalibrado(skin)` chamam isto.
 */
function lancheriaExemplo(skin: SkinDefinition): DemoLancheria {
  const exemplo = skin.demoDataExemplo.lancheria;
  if (!exemplo) throw new Error(`Skin "${skin.id}" não tem catálogo de lancheria de exemplo`);
  return exemplo;
}

/**
 * Chaves de `lancheriaTextos` que o nível libera — mesmo critério condicional
 * de `heroRotulo`/`heroCta` nas skins nativas: só entra o que a skin ATIVA
 * (primeira variante) tem preenchido no exemplo. É por isso que
 * `registro`/`rodape` nunca aparecem aqui: vêm vazios nela (só outras
 * variantes os usam — ver o comentário de `SugestaoLancheriaTextos`).
 */
function chavesLancheriaTextosParaNivel(
  exemplo: DemoLancheria,
  nivel: NivelIA,
): (keyof SugestaoLancheriaTextos)[] {
  if (nivel === "toque-leve") return [];
  const t = exemplo.textos;
  const chaves: (keyof SugestaoLancheriaTextos)[] = [];
  if (t.heroTitulo) chaves.push("heroTitulo");
  if (t.heroDescricao) chaves.push("heroDescricao");
  if (t.historiaTitulo) chaves.push("historiaTitulo");
  if (t.carimbo) chaves.push("carimbo");
  if (nivel === "completo") {
    if (t.historia.length > 0) chaves.push("historia");
    if (t.heroAlt) chaves.push("heroAlt");
    if (t.historiaAlt) chaves.push("historiaAlt");
  }
  return chaves;
}

/**
 * Chaves de topo pra uma skin de tema CALIBRADO: `quente`/`frio` no lugar
 * de `destaque`, sem `fonteDisplay`/`animacao` (`aplicarTema` ignora os
 * dois pra elas — ver o ramo `preset.lancheria` em lib/demos/tema.ts), e
 * `lancheriaTextos`/`lanches`/`extras` no lugar de
 * `titulosSecoes`/`textosSecoes`/`servicos`/`depoimentos`.
 */
function chavesParaNivelLancheria(skin: SkinDefinition, nivel: NivelIA): string[] {
  const chaves: string[] = ["themeId", "quente", "frio"];
  if (nivel === "toque-leve") return chaves;
  const exemplo = lancheriaExemplo(skin);
  chaves.push("idioma");
  if (chavesLancheriaTextosParaNivel(exemplo, nivel).length > 0) chaves.push("lancheriaTextos");
  if (nivel === "completo") {
    if (exemplo.lanches.length > 0) chaves.push("lanches");
    if (exemplo.extras.length > 0) chaves.push("extras");
  }
  return chaves;
}

/** Schema de `lancheriaTextos` — só as chaves que o nível libera (ver `chavesLancheriaTextosParaNivel`). */
function schemaLancheriaTextos(exemplo: DemoLancheria, nivel: NivelIA): Record<string, unknown> {
  const chaves = chavesLancheriaTextosParaNivel(exemplo, nivel);
  const properties: Record<string, unknown> = {};
  if (chaves.includes("heroTitulo")) properties.heroTitulo = { type: "string", maxLength: TITULO_MAX };
  if (chaves.includes("heroDescricao")) {
    properties.heroDescricao = { type: "string", maxLength: DESCRICAO_MAX };
  }
  if (chaves.includes("historiaTitulo")) {
    properties.historiaTitulo = { type: "string", maxLength: TITULO_MAX };
  }
  if (chaves.includes("carimbo")) properties.carimbo = { type: "string", maxLength: ROTULO_MAX };
  if (chaves.includes("historia")) {
    properties.historia = {
      type: "array",
      minItems: exemplo.textos.historia.length,
      maxItems: exemplo.textos.historia.length,
      items: { type: "string", maxLength: DESCRICAO_MAX },
    };
  }
  if (chaves.includes("heroAlt")) properties.heroAlt = { type: "string", maxLength: DESCRICAO_MAX };
  if (chaves.includes("historiaAlt")) {
    properties.historiaAlt = { type: "string", maxLength: DESCRICAO_MAX };
  }
  return { type: "object", additionalProperties: false, required: chaves, properties };
}

/** Schema de `lanches`/`extras`: array de comprimento FIXO, só `nome` (preço nunca entra). */
function schemaListaDeNomes(itens: readonly { nome: string }[]): Record<string, unknown> {
  return {
    type: "array",
    minItems: itens.length,
    maxItems: itens.length,
    items: {
      type: "object",
      additionalProperties: false,
      required: ["nome"],
      properties: { nome: { type: "string", maxLength: TITULO_MAX } },
    },
  };
}

/**
 * Schema pra uma skin de tema CALIBRADO (ver `schemaSugestao`). O modelo de
 * conteúdo é `DemoLancheria`, não `secoes`/`servicos`/`depoimentos` — este
 * ramo espelha ESSE contrato em vez do genérico abaixo.
 */
function schemaSugestaoLancheria(
  skin: SkinDefinition,
  nivel: NivelIA,
  idioma: string,
): Record<string, unknown> {
  const exemplo = lancheriaExemplo(skin);
  const properties: Record<string, unknown> = {
    themeId: { type: "string", enum: skin.themePresets.map((preset) => preset.id) },
    quente: {
      type: "string",
      pattern: "^#[0-9a-fA-F]{6}$",
      description: "Cor 'comida' (preço, CTAs de pedido) em hex #rrggbb.",
    },
    frio: {
      type: "string",
      pattern: "^#[0-9a-fA-F]{6}$",
      description: "Cor 'sistema' (medição, estados) em hex #rrggbb — independente de 'quente'.",
    },
  };

  if (nivel !== "toque-leve") {
    properties.idioma = {
      type: "string",
      enum: [idioma],
      description: "Idioma-alvo dos textos — repita este valor.",
    };
    const chavesTextos = chavesLancheriaTextosParaNivel(exemplo, nivel);
    if (chavesTextos.length > 0) properties.lancheriaTextos = schemaLancheriaTextos(exemplo, nivel);
  }

  if (nivel === "completo") {
    if (exemplo.lanches.length > 0) properties.lanches = schemaListaDeNomes(exemplo.lanches);
    if (exemplo.extras.length > 0) properties.extras = schemaListaDeNomes(exemplo.extras);
  }

  return {
    type: "object",
    additionalProperties: false,
    required: chavesParaNivelLancheria(skin, nivel),
    properties,
  };
}

/**
 * JSON Schema (padrão) enviado ao Gemini em responseJsonSchema — guia o
 * modelo pro formato certo; a validação estrita local continua mandando.
 * Os campos oferecidos dependem do NÍVEL escolhido pelo usuário: o Gemini
 * só recebe/devolve o que aquele nível permite (ver ./nivel.ts). `idioma`,
 * quando presente, é fixado num único valor permitido (enum de 1 item):
 * reforça no schema o idioma-alvo já instruído no prompt.
 *
 * Skins de tema CALIBRADO (`temaCalibrado(skin)` — catálogo `DemoLancheria`
 * em vez de `secoes`/`servicos`/`depoimentos`, cores em papéis quente/frio
 * em vez de `destaque` único) vão pro ramo próprio, `schemaSugestaoLancheria`.
 */
export function schemaSugestao(
  skin: SkinDefinition,
  nivel: NivelIA = NIVEL_IA_PADRAO,
  idioma: string = IDIOMA_PADRAO,
): Record<string, unknown> {
  if (temaCalibrado(skin)) return schemaSugestaoLancheria(skin, nivel, idioma);

  const properties: Record<string, unknown> = {
    themeId: { type: "string", enum: skin.themePresets.map((preset) => preset.id) },
    destaque: {
      type: "string",
      pattern: "^#[0-9a-fA-F]{6}$",
      description: "Cor primária em hex #rrggbb, harmônica com o preset escolhido.",
    },
    fonteDisplay: { type: "string", enum: idsFontesDisplay(skin) },
    animacao: { type: "string", enum: [...ANIMACOES] },
  };

  const hero = heroExemplo(skin);

  if (nivel !== "toque-leve") {
    properties.slogan = { type: "string", maxLength: SLOGAN_MAX };
    properties.descricao = { type: "string", maxLength: DESCRICAO_MAX };
    properties.idioma = {
      type: "string",
      enum: [idioma],
      description: "Idioma-alvo dos textos — repita este valor.",
    };
    if (hero?.rotulo) properties.heroRotulo = { type: "string", maxLength: ROTULO_MAX };
    if (hero?.cta) properties.heroCta = { type: "string", maxLength: CTA_MAX };
    if (hero?.ctaSecundaria) properties.heroCtaSecundaria = { type: "string", maxLength: CTA_MAX };
  }

  if (nivel === "equilibrado") {
    properties.titulosSecoes = {
      type: "object",
      additionalProperties: false,
      properties: Object.fromEntries(
        secoesTitulaveis(skin).map((secao) => [
          secao.id,
          { type: "string", maxLength: TITULO_MAX },
        ]),
      ),
    };
  }

  if (nivel === "completo") {
    properties.textosSecoes = {
      type: "object",
      additionalProperties: false,
      properties: Object.fromEntries(
        secoesTitulaveis(skin).map((secao) => [
          secao.id,
          schemaSecaoTexto(skin.demoDataExemplo.secoes[secao.id]?.itens),
        ]),
      ),
    };
    const heroItens = schemaListaItens(hero?.itens);
    if (heroItens) properties.heroItens = heroItens;
    const servicos = schemaListaServicos(skin);
    if (servicos) properties.servicos = servicos;
    const depoimentos = schemaListaDepoimentos(skin);
    if (depoimentos) properties.depoimentos = depoimentos;
  }

  return {
    type: "object",
    additionalProperties: false,
    required: chavesParaNivel(skin, nivel),
    properties,
  };
}

/** Prompt pra uma skin de tema CALIBRADO — ver `montarPromptSugestao`. */
function montarPromptSugestaoLancheria(
  skin: SkinDefinition,
  lead: Lead,
  nivel: NivelIA,
  idioma: string,
): string {
  const exemplo = lancheriaExemplo(skin);
  const nicho = lead.busca?.nicho?.trim() || skin.nicho;
  const rating = lead.detalhes?.rating;
  const avaliacoes = lead.detalhes?.totalAvaliacoes;

  const linhasLead = [
    `- Nome do negócio: ${lead.nome}`,
    `- Nicho: ${nicho}`,
    ...(lead.busca?.subNicho ? [`- Especialidade: ${lead.busca.subNicho}`] : []),
    ...(lead.endereco ? [`- Endereço: ${lead.endereco}`] : []),
    ...(typeof rating === "number"
      ? [`- Avaliação no Google: ${rating}${avaliacoes ? ` (${avaliacoes} avaliações)` : ""}`]
      : []),
  ];

  const chavesTextos = chavesLancheriaTextosParaNivel(exemplo, nivel);
  const t = exemplo.textos;

  const linhasTextos: string[] =
    nivel === "toque-leve"
      ? []
      : [
          "",
          "Textos (curtos, diretos, sem emojis, sem inventar dados que não estão acima):",
          ...(chavesTextos.includes("heroTitulo")
            ? [`- lancheriaTextos.heroTitulo: frase de efeito de abertura, até ${TITULO_MAX} caracteres (ex.: "${t.heroTitulo}").`]
            : []),
          ...(chavesTextos.includes("heroDescricao")
            ? [`- lancheriaTextos.heroDescricao: linha de apoio da abertura, até ${DESCRICAO_MAX} caracteres (ex.: "${t.heroDescricao}").`]
            : []),
          ...(chavesTextos.includes("historiaTitulo")
            ? [`- lancheriaTextos.historiaTitulo: título da seção que conta a história da casa, até ${TITULO_MAX} caracteres.`]
            : []),
          ...(chavesTextos.includes("carimbo")
            ? [`- lancheriaTextos.carimbo: selo curto tipo carimbo, palavras separadas por "/", até ${ROTULO_MAX} caracteres (ex.: "${t.carimbo}").`]
            : []),
          ...(chavesTextos.includes("historia")
            ? [`- lancheriaTextos.historia: reescreva os ${t.historia.length} parágrafos da história da casa, na MESMA ordem (não invente nem remova parágrafo), até ${DESCRICAO_MAX} caracteres cada.`]
            : []),
          ...(chavesTextos.includes("heroAlt")
            ? [`- lancheriaTextos.heroAlt: texto alternativo da foto de abertura — descreva a cena da foto, não repita o slogan, até ${DESCRICAO_MAX} caracteres.`]
            : []),
          ...(chavesTextos.includes("historiaAlt")
            ? [`- lancheriaTextos.historiaAlt: texto alternativo da foto da seção de história, até ${DESCRICAO_MAX} caracteres.`]
            : []),
          ...(nivel === "completo" && exemplo.lanches.length > 0
            ? [
                `- lanches: reescreva o nome (≤${TITULO_MAX} caracteres) de CADA um dos ${exemplo.lanches.length} lanches abaixo, na MESMA ordem (não invente nem remova item; preço não entra, é dado do lead): ${exemplo.lanches
                  .map((l, i) => `${i + 1}. "${l.nome}"`)
                  .join("; ")}.`,
              ]
            : []),
          ...(nivel === "completo" && exemplo.extras.length > 0
            ? [
                `- extras: reescreva o nome (≤${TITULO_MAX} caracteres) de CADA um dos ${exemplo.extras.length} itens abaixo (bebidas/acompanhamentos), na MESMA ordem (não invente nem remova item; preço não entra): ${exemplo.extras
                  .map((e, i) => `${i + 1}. "${e.nome}"`)
                  .join("; ")}.`,
              ]
            : []),
        ];

  return [
    "Você é o diretor de arte de demos de sites para negócios locais brasileiros (o cliente da agência é brasileiro; o negócio abaixo pode estar em outro país).",
    nivel === "toque-leve"
      ? "Sugira só um ponto de partida de TEMA (variante visual e cores) para a demo do negócio abaixo — nenhum texto. Responda APENAS o JSON pedido."
      : "Sugira tema e textos curtos para a demo do negócio abaixo. Responda APENAS o JSON pedido, com tom adequado a uma lancheria/hamburgueria (nada genérico de agência).",
    ...(nivel !== "toque-leve"
      ? [
          `IMPORTANTE: escreva os TEXTOS em ${idiomaLabel(idioma)} — é o idioma do país/região do negócio, não necessariamente o seu. Preencha o campo "idioma" do JSON com exatamente "${idioma}".`,
        ]
      : []),
    "",
    "Negócio (dados públicos já coletados):",
    ...linhasLead,
    "",
    `Template escolhido: "${skin.nome}"${skin.descricao ? ` — ${skin.descricao}` : ""}`,
    "",
    "Escolhas permitidas (use exatamente estes valores):",
    `- themeId (a variante visual do template): ${skin.themePresets
      .map((preset) => `"${preset.id}" (${preset.nome})`)
      .join(", ")}`,
    '- quente: cor hex "#rrggbb" da comida — preço e CTAs de pedido.',
    '- frio: cor hex "#rrggbb" do sistema — medição e estados (independente de "quente").',
    ...linhasTextos,
    ...linhasRegrasSugestao(skin),
  ].join("\n");
}

/**
 * Prompt com o que a rota sabe do lead: nicho, nome, rating/dados públicos
 * já salvos (nunca busca nada novo no Google) e a skin escolhida. `idioma`
 * (BCP-47, default pt-BR) vem da região geocodificada da busca que trouxe o
 * lead — ver "Idioma da IA na demo": os TEXTOS saem no idioma do lead, mas
 * a instrução em si continua em português (idioma do operador do app).
 *
 * Skins de tema calibrado vão pro ramo próprio, `montarPromptSugestaoLancheria`.
 */
export function montarPromptSugestao(
  daSkin: SkinDefinition,
  lead: Lead,
  nivel: NivelIA = NIVEL_IA_PADRAO,
  idioma: string = IDIOMA_PADRAO,
  agendaPor?: ModoAgenda,
): string {
  if (temaCalibrado(daSkin)) return montarPromptSugestaoLancheria(daSkin, lead, nivel, idioma);
  // Os exemplos que o modelo reescreve são os da versão em uso.
  const skin = agendaPeloSite(agendaPor)
    ? { ...daSkin, demoDataExemplo: comTextosDoSite(daSkin.demoDataExemplo, daSkin.agenda?.[daSkin.themeDefault.id]) }
    : daSkin;

  const nicho = lead.busca?.nicho?.trim() || skin.nicho;
  const rating = lead.detalhes?.rating;
  const avaliacoes = lead.detalhes?.totalAvaliacoes;
  const fontes = fontesPorPapel("display");

  const linhasLead = [
    `- Nome do negócio: ${lead.nome}`,
    `- Nicho: ${nicho}`,
    ...(lead.busca?.subNicho ? [`- Especialidade: ${lead.busca.subNicho}`] : []),
    ...(lead.endereco ? [`- Endereço: ${lead.endereco}`] : []),
    ...(typeof rating === "number"
      ? [`- Avaliação no Google: ${rating}${avaliacoes ? ` (${avaliacoes} avaliações)` : ""}`]
      : []),
  ];

  const hero = heroExemplo(skin);

  const linhasTextos: string[] =
    nivel === "toque-leve"
      ? []
      : [
          "",
          "Textos (curtos, diretos, sem emojis, sem inventar dados que não estão acima):",
          `- slogan: frase de efeito com até ${SLOGAN_MAX} caracteres.`,
          `- descricao: apresentação do negócio com até ${DESCRICAO_MAX} caracteres.`,
          ...(hero?.rotulo ? [`- heroRotulo: etiqueta pequena do hero, até ${ROTULO_MAX} caracteres (ex.: "${hero.rotulo}").`] : []),
          ...(hero?.cta ? [`- heroCta: CTA principal do hero, até ${CTA_MAX} caracteres (ex.: "${hero.cta}").`] : []),
          ...(hero?.ctaSecundaria
            ? [`- heroCtaSecundaria: CTA secundário do hero, até ${CTA_MAX} caracteres (ex.: "${hero.ctaSecundaria}").`]
            : []),
          ...(nivel === "equilibrado"
            ? [
                `- titulosSecoes: um título (até ${TITULO_MAX} caracteres) para cada seção: ${secoesTitulaveis(
                  skin,
                )
                  .map((secao) => `"${secao.id}" (${secao.nome})`)
                  .join(", ")}.`,
              ]
            : [
                `- textosSecoes: para CADA seção abaixo, reescreva os textos que ela já usa (rótulo ≤${ROTULO_MAX} caracteres, título ≤${TITULO_MAX}, texto ≤${DESCRICAO_MAX}, cta/ctaSecundaria ≤${CTA_MAX} — preencha só os campos que fizerem sentido pra seção, mantendo a intenção original de cada uma): ${secoesTitulaveis(
                  skin,
                )
                  .map((secao) => `"${secao.id}" (${secao.nome})`)
                  .join(", ")}.`,
                ...secoesTitulaveis(skin).flatMap((secao) => {
                  const itens = skin.demoDataExemplo.secoes[secao.id]?.itens;
                  if (!itens || itens.length === 0) return [];
                  return [
                    `- textosSecoes.${secao.id}.itens: reescreva título/subtítulo/detalhe/texto de CADA um dos ${itens.length} itens abaixo, na MESMA ordem (não invente nem remova item): ${descreverItens(itens)}.`,
                  ];
                }),
                ...(hero?.itens && hero.itens.length > 0
                  ? [
                      `- heroItens: reescreva título/subtítulo/detalhe/texto de CADA um dos ${hero.itens.length} itens do hero abaixo, na MESMA ordem (não invente nem remova item): ${descreverItens(hero.itens)}.`,
                    ]
                  : []),
                ...(skin.demoDataExemplo.servicos.length > 0
                  ? [
                      `- servicos: reescreva nome (≤${TITULO_MAX} caracteres) e descrição (≤${DESCRICAO_MAX}, quando fizer sentido) de CADA um dos ${skin.demoDataExemplo.servicos.length} serviços abaixo, na MESMA ordem (não invente nem remova item; preço não entra, é dado do lead): ${skin.demoDataExemplo.servicos
                        .map((servico, i) => `${i + 1}. "${servico.nome}"${servico.descricao ? ` — ${servico.descricao}` : ""}`)
                        .join("; ")}.`,
                    ]
                  : []),
                ...(skin.demoDataExemplo.depoimentos.length > 0
                  ? [
                      `- depoimentos: reescreva autor e texto (≤${DESCRICAO_MAX}) de CADA um dos ${skin.demoDataExemplo.depoimentos.length} depoimentos abaixo, na MESMA ordem (mantenha nome plausível pro idioma-alvo, sem inventar dados do negócio): ${skin.demoDataExemplo.depoimentos
                        .map((dep, i) => `${i + 1}. ${dep.autor}: "${dep.texto}"`)
                        .join("; ")}.`,
                    ]
                  : []),
              ]),
        ];

  return [
    "Você é o diretor de arte de demos de sites para negócios locais brasileiros (o cliente da agência é brasileiro; o negócio abaixo pode estar em outro país).",
    nivel === "toque-leve"
      ? "Sugira só um ponto de partida de TEMA (paleta/fonte/animação) para a demo do negócio abaixo — nenhum texto. Responda APENAS o JSON pedido."
      : "Sugira tema e textos curtos para a demo do negócio abaixo. Responda APENAS o JSON pedido, com tom adequado ao nicho (nada genérico de agência).",
    ...(nivel !== "toque-leve"
      ? [
          `IMPORTANTE: escreva os TEXTOS em ${idiomaLabel(idioma)} — é o idioma do país/região do negócio, não necessariamente o seu. Preencha o campo "idioma" do JSON com exatamente "${idioma}".`,
        ]
      : []),
    "",
    "Negócio (dados públicos já coletados):",
    ...linhasLead,
    "",
    `Template escolhido: "${skin.nome}"${skin.descricao ? ` — ${skin.descricao}` : ""}`,
    "",
    "Escolhas permitidas (use exatamente estes valores):",
    `- themeId (preset de paleta do template): ${skin.themePresets
      .map((preset) => `"${preset.id}" (${preset.nome})`)
      .join(", ")}`,
    '- destaque: cor primária em hex "#rrggbb" que combine com o nicho e o preset.',
    `- fonteDisplay: ${idsFontesDisplay(skin)
      .map((id) => {
        const fonte = fontes.find((f) => f.id === id);
        return `"${id}"${fonte ? ` (${fonte.nome})` : ""}`;
      })
      .join(", ")}`,
    `- animacao: ${ANIMACOES.map((valor) => `"${valor}"`).join(", ")} (quanto o site se move).`,
    ...linhasTextos,
    ...(nivel === "toque-leve" ? [] : linhasAgendaNoSite(agendaPor)),
    ...linhasRegrasSugestao(skin),
  ].join("\n");
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function textoCurto(value: unknown, max: number): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;
  return value.trim().slice(0, max);
}

/**
 * Valida uma lista de `DemoItem` (título obrigatório; subtítulo/detalhe/
 * texto opcionais) contra a quantidade FIXA de itens de exemplo daquela
 * seção — mesmo critério de `servicos`/`depoimentos`. `path` é o prefixo
 * das mensagens de erro (ex.: "textosSecoes.estilos.itens", "heroItens").
 */
function validarItens(
  bruto: unknown,
  quantidade: number,
  path: string,
  problemas: string[],
): SugestaoItem[] | undefined {
  if (!Array.isArray(bruto) || bruto.length !== quantidade) {
    problemas.push(`${path} deve ser uma lista com ${quantidade} item(ns)`);
    return undefined;
  }
  return bruto.map((item, i) => {
    if (!isRecord(item)) {
      problemas.push(`${path}[${i}] deve ser um objeto`);
      return { titulo: "" };
    }
    for (const chave of Object.keys(item)) {
      if (!["titulo", "subtitulo", "detalhe", "texto"].includes(chave)) {
        problemas.push(`${path}[${i}].${chave}: chave desconhecida`);
      }
    }
    const titulo = textoCurto(item.titulo, TITULO_MAX);
    if (!titulo) problemas.push(`${path}[${i}].titulo deve ser string não vazia`);
    const subtitulo = textoCurto(item.subtitulo, TITULO_MAX);
    const detalhe = textoCurto(item.detalhe, ROTULO_MAX);
    const texto = textoCurto(item.texto, DESCRICAO_MAX);
    return {
      titulo: titulo ?? "",
      ...(subtitulo !== undefined && { subtitulo }),
      ...(detalhe !== undefined && { detalhe }),
      ...(texto !== undefined && { texto }),
    };
  });
}

/** Valida uma lista de `{nome}` (`lanches`/`extras`) contra a quantidade FIXA de exemplo. */
function validarListaDeNomes(
  bruto: unknown,
  quantidade: number,
  path: string,
  problemas: string[],
): SugestaoNomeItem[] {
  if (!Array.isArray(bruto) || bruto.length !== quantidade) {
    problemas.push(`${path} deve ser uma lista com ${quantidade} item(ns)`);
    return [];
  }
  return bruto.map((item, i) => {
    if (!isRecord(item)) {
      problemas.push(`${path}[${i}] deve ser um objeto`);
      return { nome: "" };
    }
    for (const chave of Object.keys(item)) {
      if (chave !== "nome") problemas.push(`${path}[${i}].${chave}: chave desconhecida`);
    }
    const nome = textoCurto(item.nome, TITULO_MAX);
    if (!nome) problemas.push(`${path}[${i}].nome deve ser string não vazia`);
    return { nome: nome ?? "" };
  });
}

/** Validação estrita pra uma skin de tema CALIBRADO — ver `validarSugestao`. */
function validarSugestaoLancheria(
  bruto: unknown,
  skin: SkinDefinition,
  nivel: NivelIA,
  idioma: string,
): { sugestao: SugestaoDemo; problemas: [] } | { sugestao?: undefined; problemas: string[] } {
  const problemas: string[] = [];
  if (!isRecord(bruto)) {
    return { problemas: ["resposta deve ser um objeto JSON"] };
  }

  const exemplo = lancheriaExemplo(skin);
  const chavesPermitidas = chavesParaNivelLancheria(skin, nivel);
  for (const chave of Object.keys(bruto)) {
    if (!chavesPermitidas.includes(chave)) problemas.push(`chave desconhecida: ${chave}`);
  }

  const themeId = bruto.themeId;
  if (typeof themeId !== "string" || !skin.themePresets.some((preset) => preset.id === themeId)) {
    problemas.push(`themeId deve ser um preset da skin: ${skin.themePresets.map((p) => p.id).join(", ")}`);
  }

  const quente = bruto.quente;
  if (typeof quente !== "string" || !HEX_RE.test(quente)) {
    problemas.push("quente deve ser cor hex no formato #rrggbb");
  }
  const frio = bruto.frio;
  if (typeof frio !== "string" || !HEX_RE.test(frio)) {
    problemas.push("frio deve ser cor hex no formato #rrggbb");
  }

  let lancheriaTextos: SugestaoLancheriaTextos | undefined;
  let lanches: SugestaoNomeItem[] | undefined;
  let extras: SugestaoNomeItem[] | undefined;

  if (nivel !== "toque-leve") {
    if (bruto.idioma !== idioma) problemas.push(`idioma deve ser exatamente "${idioma}"`);

    const chavesTextos = chavesLancheriaTextosParaNivel(exemplo, nivel);
    if (chavesTextos.length > 0) {
      if (!isRecord(bruto.lancheriaTextos)) {
        problemas.push("lancheriaTextos deve ser um objeto");
      } else {
        const brutoTextos = bruto.lancheriaTextos;
        for (const chave of Object.keys(brutoTextos)) {
          if (!chavesTextos.includes(chave as keyof SugestaoLancheriaTextos)) {
            problemas.push(`lancheriaTextos.${chave}: chave desconhecida`);
          }
        }
        const textos: SugestaoLancheriaTextos = {};
        for (const campo of ["heroTitulo", "heroDescricao", "historiaTitulo", "carimbo", "heroAlt", "historiaAlt"] as const) {
          if (!chavesTextos.includes(campo)) continue;
          const max =
            campo === "carimbo" ? ROTULO_MAX : campo === "heroTitulo" || campo === "historiaTitulo" ? TITULO_MAX : DESCRICAO_MAX;
          const valor = textoCurto(brutoTextos[campo], max);
          if (!valor) problemas.push(`lancheriaTextos.${campo} deve ser string não vazia`);
          else textos[campo] = valor;
        }
        if (chavesTextos.includes("historia")) {
          const quantidade = exemplo.textos.historia.length;
          const brutoHistoria = brutoTextos.historia;
          if (!Array.isArray(brutoHistoria) || brutoHistoria.length !== quantidade) {
            problemas.push(`lancheriaTextos.historia deve ser uma lista com ${quantidade} item(ns)`);
          } else {
            textos.historia = brutoHistoria.map((paragrafo, i) => {
              const limpo = textoCurto(paragrafo, DESCRICAO_MAX);
              if (!limpo) problemas.push(`lancheriaTextos.historia[${i}] deve ser string não vazia`);
              return limpo ?? "";
            });
          }
        }
        lancheriaTextos = textos;
      }
    }

    if (nivel === "completo") {
      if (exemplo.lanches.length > 0) {
        lanches = validarListaDeNomes(bruto.lanches, exemplo.lanches.length, "lanches", problemas);
      }
      if (exemplo.extras.length > 0) {
        extras = validarListaDeNomes(bruto.extras, exemplo.extras.length, "extras", problemas);
      }
    }
  }

  if (problemas.length > 0) return { problemas };
  return {
    sugestao: {
      themeId: themeId as string,
      quente: (quente as string).toLowerCase(),
      frio: (frio as string).toLowerCase(),
      ...(lancheriaTextos !== undefined && { lancheriaTextos }),
      ...(lanches !== undefined && { lanches }),
      ...(extras !== undefined && { extras }),
    },
    problemas: [],
  };
}

/**
 * Validação estrita da resposta do Gemini contra o contrato da skin.
 * Qualquer desvio de forma (chave desconhecida, enum fora da lista, hex
 * inválido, seção que a skin não tem) vira lista de problemas — o chamador
 * tenta 1 retry com os problemas no prompt. Comprimento de texto não é
 * problema: é recortado (clamp) na leitura.
 *
 * Skins de tema calibrado vão pro ramo próprio, `validarSugestaoLancheria`.
 */
export function validarSugestao(
  bruto: unknown,
  skin: SkinDefinition,
  nivel: NivelIA = NIVEL_IA_PADRAO,
  idioma: string = IDIOMA_PADRAO,
): { sugestao: SugestaoDemo; problemas: [] } | { sugestao?: undefined; problemas: string[] } {
  if (temaCalibrado(skin)) return validarSugestaoLancheria(bruto, skin, nivel, idioma);

  const problemas: string[] = [];
  if (!isRecord(bruto)) {
    return { problemas: ["resposta deve ser um objeto JSON"] };
  }

  const chavesPermitidas = chavesParaNivel(skin, nivel);
  for (const chave of Object.keys(bruto)) {
    if (!chavesPermitidas.includes(chave)) {
      problemas.push(`chave desconhecida: ${chave}`);
    }
  }

  const themeId = bruto.themeId;
  if (
    typeof themeId !== "string" ||
    !skin.themePresets.some((preset) => preset.id === themeId)
  ) {
    problemas.push(
      `themeId deve ser um preset da skin: ${skin.themePresets.map((p) => p.id).join(", ")}`,
    );
  }

  const destaque = bruto.destaque;
  if (typeof destaque !== "string" || !HEX_RE.test(destaque)) {
    problemas.push("destaque deve ser cor hex no formato #rrggbb");
  }

  const fonteDisplay = bruto.fonteDisplay;
  const fontesValidas = idsFontesDisplay(skin);
  if (typeof fonteDisplay !== "string" || !fontesValidas.includes(fonteDisplay)) {
    problemas.push(`fonteDisplay deve ser uma da lista curada: ${fontesValidas.join(", ")}`);
  }

  const animacao = bruto.animacao;
  if (typeof animacao !== "string" || !(ANIMACOES as readonly string[]).includes(animacao)) {
    problemas.push(`animacao deve ser um de: ${ANIMACOES.join(", ")}`);
  }

  let slogan: string | undefined;
  let descricao: string | undefined;
  let heroRotulo: string | undefined;
  let heroCta: string | undefined;
  let heroCtaSecundaria: string | undefined;
  let heroItens: SugestaoItem[] | undefined;
  let titulos: Record<string, string> | undefined;
  let textos: Record<string, SugestaoSecaoTexto> | undefined;
  const idsSecoes = secoesTitulaveis(skin).map((secao) => secao.id);
  const hero = heroExemplo(skin);

  if (nivel !== "toque-leve") {
    slogan = textoCurto(bruto.slogan, SLOGAN_MAX);
    if (!slogan) problemas.push("slogan deve ser string não vazia");
    descricao = textoCurto(bruto.descricao, DESCRICAO_MAX);
    if (!descricao) problemas.push("descricao deve ser string não vazia");

    if (bruto.idioma !== idioma) {
      problemas.push(`idioma deve ser exatamente "${idioma}"`);
    }

    if (hero?.rotulo) {
      heroRotulo = textoCurto(bruto.heroRotulo, ROTULO_MAX);
      if (!heroRotulo) problemas.push("heroRotulo deve ser string não vazia");
    }
    if (hero?.cta) {
      heroCta = textoCurto(bruto.heroCta, CTA_MAX);
      if (!heroCta) problemas.push("heroCta deve ser string não vazia");
    }
    if (hero?.ctaSecundaria) {
      heroCtaSecundaria = textoCurto(bruto.heroCtaSecundaria, CTA_MAX);
      if (!heroCtaSecundaria) problemas.push("heroCtaSecundaria deve ser string não vazia");
    }
  }

  if (nivel === "completo" && hero?.itens && hero.itens.length > 0) {
    heroItens = validarItens(bruto.heroItens, hero.itens.length, "heroItens", problemas);
  }

  if (nivel === "equilibrado") {
    titulos = {};
    if (!isRecord(bruto.titulosSecoes)) {
      problemas.push("titulosSecoes deve ser um objeto seção → título");
    } else {
      for (const [id, titulo] of Object.entries(bruto.titulosSecoes)) {
        if (!idsSecoes.includes(id)) {
          problemas.push(`titulosSecoes.${id} não é seção da skin (${idsSecoes.join(", ")})`);
          continue;
        }
        const limpo = textoCurto(titulo, TITULO_MAX);
        if (!limpo) {
          problemas.push(`titulosSecoes.${id} deve ser string não vazia`);
          continue;
        }
        titulos[id] = limpo;
      }
    }
  }

  if (nivel === "completo") {
    textos = {};
    if (!isRecord(bruto.textosSecoes)) {
      problemas.push("textosSecoes deve ser um objeto seção → textos");
    } else {
      for (const [id, valor] of Object.entries(bruto.textosSecoes)) {
        if (!idsSecoes.includes(id)) {
          problemas.push(`textosSecoes.${id} não é seção da skin (${idsSecoes.join(", ")})`);
          continue;
        }
        if (!isRecord(valor)) {
          problemas.push(`textosSecoes.${id} deve ser um objeto de textos`);
          continue;
        }
        for (const chave of Object.keys(valor)) {
          if (!["rotulo", "titulo", "texto", "cta", "ctaSecundaria", "itens"].includes(chave)) {
            problemas.push(`textosSecoes.${id}.${chave} não é um campo de texto válido`);
          }
        }
        const itensExemplo = skin.demoDataExemplo.secoes[id]?.itens;
        const quantidadeItens = itensExemplo?.length ?? 0;
        let itens: SugestaoItem[] | undefined;
        if (quantidadeItens > 0) {
          itens = validarItens(valor.itens, quantidadeItens, `textosSecoes.${id}.itens`, problemas);
        } else if (valor.itens !== undefined) {
          problemas.push(`textosSecoes.${id}.itens: a seção não tem itens no exemplo`);
        }
        const secaoTexto: SugestaoSecaoTexto = {
          rotulo: textoCurto(valor.rotulo, ROTULO_MAX),
          titulo: textoCurto(valor.titulo, TITULO_MAX),
          texto: textoCurto(valor.texto, DESCRICAO_MAX),
          cta: textoCurto(valor.cta, CTA_MAX),
          ctaSecundaria: textoCurto(valor.ctaSecundaria, CTA_MAX),
          ...(itens !== undefined && { itens }),
        };
        const semTextoAlgum = Object.values(secaoTexto).every((v) => v === undefined);
        if (semTextoAlgum) {
          problemas.push(`textosSecoes.${id} deve ter ao menos um campo de texto não vazio`);
          continue;
        }
        textos[id] = secaoTexto;
      }
    }
  }

  let servicos: SugestaoServico[] | undefined;
  const quantidadeServicos = skin.demoDataExemplo.servicos.length;
  if (nivel === "completo" && quantidadeServicos > 0) {
    if (!Array.isArray(bruto.servicos) || bruto.servicos.length !== quantidadeServicos) {
      problemas.push(`servicos deve ser uma lista com ${quantidadeServicos} item(ns)`);
    } else {
      servicos = bruto.servicos.map((item, i) => {
        if (!isRecord(item)) {
          problemas.push(`servicos[${i}] deve ser um objeto`);
          return { nome: "" };
        }
        const nome = textoCurto(item.nome, TITULO_MAX);
        if (!nome) problemas.push(`servicos[${i}].nome deve ser string não vazia`);
        const desc = textoCurto(item.descricao, DESCRICAO_MAX);
        return { nome: nome ?? "", ...(desc !== undefined && { descricao: desc }) };
      });
    }
  }

  let depoimentos: SugestaoDepoimento[] | undefined;
  const quantidadeDepoimentos = skin.demoDataExemplo.depoimentos.length;
  if (nivel === "completo" && quantidadeDepoimentos > 0) {
    if (!Array.isArray(bruto.depoimentos) || bruto.depoimentos.length !== quantidadeDepoimentos) {
      problemas.push(`depoimentos deve ser uma lista com ${quantidadeDepoimentos} item(ns)`);
    } else {
      depoimentos = bruto.depoimentos.map((item, i) => {
        if (!isRecord(item)) {
          problemas.push(`depoimentos[${i}] deve ser um objeto`);
          return { autor: "", texto: "" };
        }
        const autor = textoCurto(item.autor, TITULO_MAX);
        if (!autor) problemas.push(`depoimentos[${i}].autor deve ser string não vazia`);
        const texto = textoCurto(item.texto, DESCRICAO_MAX);
        if (!texto) problemas.push(`depoimentos[${i}].texto deve ser string não vazia`);
        return { autor: autor ?? "", texto: texto ?? "" };
      });
    }
  }

  if (problemas.length > 0) return { problemas };
  return {
    sugestao: {
      themeId: themeId as string,
      destaque: (destaque as string).toLowerCase(),
      fonteDisplay: fonteDisplay as string,
      animacao: animacao as Animacao,
      ...(slogan !== undefined && { slogan }),
      ...(descricao !== undefined && { descricao }),
      ...(heroRotulo !== undefined && { heroRotulo }),
      ...(heroCta !== undefined && { heroCta }),
      ...(heroCtaSecundaria !== undefined && { heroCtaSecundaria }),
      ...(heroItens !== undefined && { heroItens }),
      ...(titulos !== undefined && { titulosSecoes: titulos }),
      ...(textos !== undefined && { textosSecoes: textos }),
      ...(servicos !== undefined && { servicos }),
      ...(depoimentos !== undefined && { depoimentos }),
    },
    problemas: [],
  };
}

/**
 * Geração completa: reserva de cota (SKU aiGeneration — cada chamada real
 * ao Gemini reserva 1, igual às páginas do Text Search) → generateContent
 * → validação estrita. Resposta inválida ganha UM retry com os problemas
 * anexados ao prompt; inválida de novo → AiError (502).
 */
export async function gerarSugestaoDemo(
  db: UsageDb,
  lead: Lead,
  skin: SkinDefinition,
  caps: UsageCounts,
  nivel: NivelIA = NIVEL_IA_PADRAO,
  ctx: CtxIA = {},
  /**
   * Idioma escolhido AGORA no seletor do editor (pode ainda não ter sido
   * salvo) — vence o default. Ausente → `LeadDemo.idioma` já persistido ou,
   * na falta dele, o derivado do país do ENDEREÇO DO PRÓPRIO LEAD (mais
   * preciso que o idioma da região da busca, `lead.busca.idioma`, uma
   * aproximação de mercado). Nunca o idioma do usuário logado — ver
   * "Idioma da IA na demo". Default pt-BR.
   */
  idiomaEscolhido?: string,
  /** Como o cliente agenda, escolhido agora no editor. Ausente: o que a demo tem gravado. */
  agendaPor: ModoAgenda | undefined = lead.demo?.agendaPor,
): Promise<SugestaoDemo> {
  const idioma = idiomaEscolhido ?? idiomaEfetivoDemo(lead);
  const prompt = montarPromptSugestao(skin, lead, nivel, idioma, agendaPor);
  const schema = schemaSugestao(skin, nivel, idioma);

  await reserveQuota(db, "aiGeneration", caps, undefined, reserveQuotaOptsIA(ctx));
  ctx.contarChamada?.();
  const primeira = validarSugestao(await gerarJson(prompt, schema), skin, nivel, idioma);
  if (primeira.sugestao) return primeira.sugestao;

  const promptRetry = [
    prompt,
    "",
    "ATENÇÃO: sua resposta anterior foi rejeitada pelos problemas abaixo. Corrija TODOS e responda de novo apenas o JSON:",
    ...primeira.problemas.map((problema) => `- ${problema}`),
  ].join("\n");

  await reserveQuota(db, "aiGeneration", caps, undefined, reserveQuotaOptsIA(ctx));
  ctx.contarChamada?.();
  const segunda = validarSugestao(await gerarJson(promptRetry, schema), skin, nivel, idioma);
  if (segunda.sugestao) return segunda.sugestao;

  throw new AiError(
    `resposta fora do schema mesmo após retry: ${segunda.problemas.join("; ")}`,
  );
}
