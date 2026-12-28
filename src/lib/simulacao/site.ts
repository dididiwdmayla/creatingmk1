import { migrarPrecoServico, trocarValorNoTexto } from "@/lib/demos/precos";
import { modoAgendaValido } from "@/lib/demos/agendaPor";
import type { DemoData, DemoItem } from "@/lib/demos/types";

import { falasDe } from "./falas";
import { indiceDe, inteiro } from "./modulos/dados";
import {
  editavel,
  MAX_NOME_ITEM,
  MAX_NOVOS_SESSAO,
  MAX_TEXTO_NOVO,
  novosNoSite,
  VALOR_ITEM,
  type ConfigSite,
  type EdicaoDeItem,
  type EstadoSite,
  type ItemNovo,
} from "./modulos/site";
import { textoSeguro } from "./texto";
import type { EntradaDoNovo } from "./trabalhos";

type Mudancas = Pick<EstadoSite, "itens" | "novos">;

/**
 * A área do dono na PÁGINA: as mudanças dele por cima dos dados da demo, na
 * hora de montar. Devolve dados novos; os que recebeu ficam como estavam, e
 * nada aqui escreve no banco.
 *
 * As edições entram nas posições da demo; só depois os itens novos empurram a
 * lista. A foto do dono não passa por aqui: quem a põe é a camada, porque só
 * ela tem o segredo (ver `fotosNaPagina`).
 */
export function dadosComEdicoes(data: DemoData, config: ConfigSite, mudancas: Mudancas): DemoData {
  return comNovos(comItensEditados(data, config, mudancas), config, mudancas);
}

function comItensEditados(data: DemoData, config: ConfigSite, { itens }: Mudancas): DemoData {
  let nova = data;
  for (const [indice, { nome, valorCent }] of Object.entries(itens)) {
    const original = config.itens[Number(indice)];
    if (!editavel(original) || (!nome && !valorCent)) continue;
    const partes = original.origem!.split(".");
    const n = Number(partes.at(-1));
    const troca = <T>(lista: readonly T[], mudar: (item: T) => T) => lista.map((x, i) => (i === n ? mudar(x) : x));

    if (partes[0] === "servicos") {
      nova = {
        ...nova,
        servicos: troca(nova.servicos, (s) => ({
          ...(valorCent ? { ...migrarPrecoServico(s), precoValor: valorCent / 100 } : s),
          ...(nome && { nome }),
        })),
      };
    } else if (partes[0] === "secoes") {
      const secao = nova.secoes[partes[1]];
      if (!secao?.itens) continue;
      const itensDaSecao = troca(secao.itens, (x) => ({
        ...x,
        ...(nome && { titulo: nome }),
        ...(valorCent &&
          x.subtitulo && {
            subtitulo: trocarValorNoTexto(x.subtitulo, original.valorCent!, valorCent, config.idioma, config.moeda),
          }),
      }));
      nova = { ...nova, secoes: { ...nova.secoes, [partes[1]]: { ...secao, itens: itensDaSecao } } };
    } else if (nova.lancheria && (partes[0] === "lanches" || partes[0] === "extras")) {
      const mudar = <T extends { nome: string; precoCent: number }>(x: T): T => ({
        ...x,
        ...(nome && { nome }),
        ...(valorCent && { precoCent: valorCent }),
      });
      const { lancheria } = nova;
      nova = {
        ...nova,
        lancheria:
          partes[0] === "lanches"
            ? { ...lancheria, lanches: troca(lancheria.lanches, mudar) }
            : { ...lancheria, extras: troca(lancheria.extras, mudar) },
      };
    }
  }
  return nova;
}

/** Quais dos novos entram nesta lista, do mais recente ao mais antigo. */
function entramEm(lista: EntradaDoNovo["listas"][number], mudancas: Pick<EstadoSite, "novos">) {
  return novosNoSite(mudancas).filter(({ novo }) => !lista.soComPreco || novo.valorCent);
}

/** O espaço da foto nova até ela chegar: vazio, do tamanho certo. */
const espacoVazio = (razao: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(razao * 1000)}" height="1000"/>`)}`;

/** Põe os novos no começo. Lista com foto por item não cresce: o último sai de vista. */
function comNovos(data: DemoData, config: ConfigSite, mudancas: Mudancas): DemoData {
  const { novo, idioma, ramo } = config;
  if (!novo) return data;
  let nova = data;
  for (const lista of novo.listas) {
    const entram = entramEm(lista, mudancas);
    if (entram.length === 0) continue;
    const { em, fotos, semTexto } = lista;
    const juntar = <T>(novos: T[], antigos: readonly T[]): T[] =>
      fotos ? [...novos, ...antigos].slice(0, Math.max(antigos.length, fotos.length)) : [...novos, ...antigos];

    if (em === "servicos") {
      // A categoria do primeiro: em skin que agrupa, o novo abre o grupo.
      const categoria = nova.servicos[0]?.categoria;
      const servicos = entram.map(({ novo: x }) => ({
        nome: x.nome,
        preco: "",
        ...(x.valorCent && { precoValor: x.valorCent / 100 }),
        ...(categoria && { categoria }),
        ...(ramo?.novo === "imovel" && { descricao: fichaDoImovel(x, nova, idioma) }),
      }));
      nova = { ...nova, servicos: juntar(servicos, nova.servicos) };
    } else if (em === "extras") {
      if (!nova.lancheria) continue;
      const extras = entram.map(({ k, novo: x }) => ({
        slug: `novo-${k}`,
        nome: x.nome,
        grupo: "acompanhamento" as const,
        precoCent: x.valorCent ?? 0,
        icone: "",
      }));
      nova = { ...nova, lancheria: { ...nova.lancheria, extras: juntar(extras, nova.lancheria.extras) } };
    } else {
      const id = em.slice("secoes.".length);
      const secao = nova.secoes[id] ?? {};
      const { itens: escritos = [] } = secao;
      // Um texto só faria a skin mostrar uma foto só: as que estavam sem nome continuam.
      const antigos: readonly DemoItem[] = semTexto && escritos.length === 0 && fotos ? fotos.map(() => ({ titulo: "" })) : escritos;
      const itens = entram.map(({ novo: x }) => ({
        titulo: x.nome,
        ...(x.texto && { texto: x.texto }),
        // Galeria que acha o preço pelo nome do serviço (barbearia2-sul).
        ...(x.valorCent && ramo?.novo === "corte" && { subtitulo: x.nome }),
      }));
      nova = { ...nova, secoes: { ...nova.secoes, [id]: { ...secao, itens: juntar<DemoItem>(itens, antigos) } } };
    }

    if (fotos) {
      const imagens = { ...nova.imagens };
      const alts = { ...nova.imagensAlt };
      const focos = { ...nova.imagensFoco };
      fotos.forEach((slot, i) => {
        const de = fotos[i - entram.length];
        imagens[slot] = de ? nova.imagens[de] : espacoVazio(novo.razao ?? 1);
        const foco = de ? nova.imagensFoco?.[de] : undefined;
        if (foco) focos[slot] = foco;
        else delete focos[slot];
        const alt = de ? nova.imagensAlt?.[de] : entram[i].novo.nome;
        if (alt === undefined) delete alts[slot];
        else alts[slot] = alt;
      });
      nova = { ...nova, imagens, ...(nova.imagensAlt && { imagensAlt: alts }), ...(nova.imagensFoco && { imagensFoco: focos }) };
    }
  }
  return nova;
}

/** Muito abaixo do resto da vitrine não é venda: é o valor do mês. */
const FRACAO_ALUGUEL = 0.05;

/** A ficha separa venda de aluguel pelo selo (ver demos/imobiliaria/propriedade.ts). */
function fichaDoImovel({ valorCent = 0 }: { valorCent?: number }, { servicos }: DemoData, idioma: string): string {
  const maior = Math.max(...servicos.map((s) => migrarPrecoServico(s).precoValor ?? 0));
  const { aVenda, paraAlugar } = falasDe(idioma).gestor;
  return `${valorCent / 100 < maior * FRACAO_ALUGUEL ? paraAlugar : aVenda} •`;
}

/**
 * Que foto do dono vai em que espaço da página, do jeito que ela está PINTADA
 * agora: com um item novo no começo, a foto que era do primeiro espaço está no
 * segundo. Entre o dono criar e a página se refazer, vale o que está na tela.
 */
export function fotosNaPagina(
  { novo, fotos: espacos = [] }: ConfigSite,
  estado: Pick<EstadoSite, "fotos" | "novos">,
  pintado: Pick<EstadoSite, "novos">,
): { slot: string; arquivo: string }[] {
  const lugares = new Map<string, string>();
  const comFotos = novo?.listas.flatMap((l) => (l.fotos ? [{ fotos: l.fotos, entram: entramEm(l, pintado) }] : [])) ?? [];
  for (const { slot } of espacos) {
    const arquivo = estado.fotos?.[slot];
    if (!arquivo) continue;
    const grupo = comFotos.find((g) => g.fotos.includes(slot));
    const lugar = grupo ? grupo.fotos[grupo.fotos.indexOf(slot) + grupo.entram.length] : slot;
    if (lugar) lugares.set(lugar, arquivo);
  }
  for (const { fotos, entram } of comFotos) {
    entram.slice(0, fotos.length).forEach(({ k }, i) => {
      const arquivo = estado.novos?.[k]?.foto;
      if (arquivo) lugares.set(fotos[i], arquivo);
    });
  }
  return [...lugares].map(([slot, arquivo]) => ({ slot, arquivo }));
}

/** Onde o item está escrito na página pintada: "servicos.0" vira "servicos.1" com um novo na frente. */
export function origemNaPagina(config: ConfigSite, pintado: Pick<EstadoSite, "novos">, item: number): string[] {
  const { itens, novo } = config;
  const k = item - itens.length;
  if (k >= 0) {
    return (novo?.listas ?? []).flatMap((l) => {
      const i = entramEm(l, pintado).findIndex((x) => x.k === k);
      return i >= 0 ? [`${l.em}.${i}`] : [];
    });
  }
  const origem = itens[item]?.origem;
  if (!origem) return [];
  const corte = origem.lastIndexOf(".");
  const lista = novo?.listas.find((l) => l.em === origem.slice(0, corte));
  return [`${origem.slice(0, corte)}.${Number(origem.slice(corte + 1)) + (lista ? entramEm(lista, pintado).length : 0)}`];
}

/** O que o servidor põe na página, em texto: mudou isto, a página se refaz. */
export function assinaturaDaPagina(estado: (Mudancas & Pick<EstadoSite, "cara" | "ajustes">) | undefined): string {
  const partes = Object.entries(estado?.itens ?? {})
    .filter(([, e]) => e.nome || e.valorCent)
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([i, { nome, valorCent }]) => [Number(i), nome ?? 0, valorCent ?? 0]);
  const novos = novosNoSite(estado ?? {}).map(({ k, novo: { nome, valorCent, texto } }) => [
    NOVO,
    k,
    nome,
    valorCent ?? 0,
    ...(texto ? [texto] : []),
  ]);
  const modo = estado?.ajustes?.agendaPor;
  const tudo = [...partes, ...novos, ...(estado?.cara ? [[CARA, estado.cara]] : []), ...(modo ? [[MODO, modo]] : [])];
  return tudo.length > 0 ? JSON.stringify(tudo) : "";
}

const NOVO = "+";
const CARA = "=";
/** Como o cliente agenda: os botões e os textos da página mudam com ele. */
const MODO = "@";

/** Só a versão de "A cara do seu site", de dentro de uma assinatura. */
export const caraDe = (assinatura: string): string => /\["=",(\d+)\]/.exec(assinatura)?.[1] ?? "0";

/**
 * O caminho de volta, para o modo de um celular: ali o servidor não conhece
 * a sessão, e a página recebe as mudanças pelo cookie do próprio aparelho.
 * Tudo o que não for uma mudança possível é ignorado.
 */
export function lerAssinatura(texto: string | undefined, config: ConfigSite | undefined): EstadoSite {
  const itens: Record<string, EdicaoDeItem> = {};
  const novos: ItemNovo[] = [];
  let cara = 0;
  let modo: string | undefined;
  if (!texto || !config) return { itens };
  let lido: unknown;
  try {
    lido = JSON.parse(texto);
  } catch {
    return { itens };
  }
  const limpo = (cru: unknown, max: number) => (typeof cru === "string" ? textoSeguro(cru, max) : "");
  for (const parte of Array.isArray(lido) ? lido : []) {
    if (Array.isArray(parte) && parte[0] === CARA) {
      if (indiceDe(parte[1], config.cara?.versoes.length ?? 0)) cara = parte[1];
      continue;
    }
    if (Array.isArray(parte) && parte[0] === MODO) {
      modo = parte[1];
      continue;
    }
    if (Array.isArray(parte) && parte[0] === NOVO) {
      const [, k, cru, valorCent, escrito] = parte;
      const nome = limpo(cru, MAX_NOME_ITEM);
      if (!config.novo || !indiceDe(k, MAX_NOVOS_SESSAO) || !nome) continue;
      const detalhe = limpo(escrito, MAX_TEXTO_NOVO);
      novos[k] = {
        nome,
        ...(config.novo.preco && inteiro(valorCent, VALOR_ITEM.min, VALOR_ITEM.max) && { valorCent }),
        ...(detalhe && { texto: detalhe }),
      };
      continue;
    }
    const [i, cru, valorCent] = Array.isArray(parte) ? parte : [];
    const original = Number.isInteger(i) ? config.itens[i] : undefined;
    if (!editavel(original)) continue;
    const nome = limpo(cru, MAX_NOME_ITEM);
    const valor = original.valorCent && inteiro(valorCent, VALOR_ITEM.min, VALOR_ITEM.max) ? valorCent : undefined;
    if (nome || valor) itens[i] = { ...(nome && { nome }), ...(valor && { valorCent: valor }) };
  }
  // Onde havia um que saiu fica o lugar vazio: a posição é o nome de cada um.
  return {
    itens,
    ...(novos.length > 0 && { novos: Array.from(novos, (x) => x ?? { nome: "", fora: true }) }),
    ...(cara > 0 && { cara }),
    ...(modoAgendaValido(modo) && { ajustes: { agendaPor: modo } }),
  };
}

/** Um por sessão: o fim do segredo separa, sem o cookie guardar o segredo. */
export const cookieDoSite = (segredo: string) => `radar-ap-site-${segredo.slice(-10)}`;
/** Acima disto o navegador recusaria o cookie inteiro. */
export const MAX_COOKIE = 3_800;
