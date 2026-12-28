import { formatarPrecoServico, formatarValorMoeda, migrarPrecoServico } from "@/lib/demos/precos";
import type { DemoData } from "@/lib/demos/types";

import type { ItemAgenda } from "./modulos/agendamento";
import { textoSeguro } from "./texto";
import type { ModuloId } from "./tipos";

/** Teto da lista na folha: um cardápio inteiro não é uma escolha rápida. */
export const MAX_ITENS = 24;

/** De onde o item saiu na demo: "servicos.0", "lanches.2", "secoes.bebidas.1". */
export type OrigemItem = string;

interface ItemCru {
  nome?: string;
  preco?: string;
  valorCent?: number;
  origem: OrigemItem;
}

export interface OpcoesItens {
  idioma: string;
  moeda: string;
  generico: string;
  /** A skin não mostra preço: a sessão também não. */
  semPreco?: boolean;
  /** O cardápio também mora nas seções (bebidas, acompanhamentos). */
  cardapio?: boolean;
}

type Fonte = Pick<DemoData, "servicos" | "lancheria"> & Partial<Pick<DemoData, "secoes">>;

function crus({ servicos, lancheria, secoes = {} }: Fonte, { idioma, moeda, cardapio }: OpcoesItens): ItemCru[] {
  if (lancheria) {
    return (["lanches", "extras"] as const).flatMap((lista) =>
      lancheria[lista].map((p, i) => ({
        nome: p.nome,
        preco: formatarValorMoeda(p.precoCent / 100, idioma, moeda),
        valorCent: p.precoCent,
        origem: `${lista}.${i}`,
      })),
    );
  }
  const dosServicos = servicos.map((s, i): ItemCru => {
    const { precoValor } = migrarPrecoServico(s);
    return {
      nome: s.nome,
      preco: formatarPrecoServico(s, idioma, moeda),
      valorCent: precoValor === undefined ? undefined : Math.round(precoValor * 100),
      origem: `servicos.${i}`,
    };
  });
  if (!cardapio) return dosServicos;
  const dasSecoes = Object.entries(secoes).flatMap(([secao, { itens = [] }]) =>
    itens.flatMap(({ titulo, subtitulo }, i): ItemCru[] => {
      // Ali o preço é o texto do subtítulo; sem número, não é item de cardápio.
      const { precoValor } = migrarPrecoServico({ nome: "", preco: subtitulo ?? "" });
      if (!precoValor) return [];
      return [
        { nome: titulo, preco: subtitulo, valorCent: Math.round(precoValor * 100), origem: `secoes.${secao}.${i}` },
      ];
    }),
  );
  return [...dosServicos, ...dasSecoes];
}

/**
 * O que a folha oferece, a partir do conteúdo da demo: os serviços, ou o
 * cardápio quando a skin guarda os produtos em `data.lancheria`. Demo sem
 * lista nenhuma ganha um item genérico — a folha nunca abre vazia.
 */
export function itensComOrigem(data: Fonte, opcoes: OpcoesItens): (ItemAgenda & { origem?: OrigemItem })[] {
  const vistos = new Set<string>();
  const itens: (ItemAgenda & { origem: OrigemItem })[] = [];
  for (const { nome, preco, valorCent, origem } of crus(data, opcoes)) {
    const limpo = textoSeguro(nome ?? "", 80);
    if (!limpo || vistos.has(limpo) || itens.length >= MAX_ITENS) continue;
    vistos.add(limpo);
    const precoLimpo = opcoes.semPreco ? "" : textoSeguro(preco ?? "", 40);
    itens.push({
      nome: limpo,
      ...(precoLimpo && { preco: precoLimpo }),
      ...(precoLimpo && valorCent && valorCent > 0 && { valorCent }),
      origem,
    });
  }
  return itens.length > 0 ? itens : [{ nome: opcoes.generico }];
}

export function itensDaDemo(data: Fonte, opcoes: OpcoesItens): ItemAgenda[] {
  return semOrigem(itensComOrigem(data, opcoes));
}

export function semOrigem(itens: readonly (ItemAgenda & { origem?: OrigemItem })[]): ItemAgenda[] {
  return itens.map(({ nome, preco, valorCent }) => ({
    nome,
    ...(preco && { preco }),
    ...(valorCent && { valorCent }),
  }));
}

function normaliza(texto: string): string {
  const limpo = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
  return ` ${limpo} `;
}

/** Os itens cujo nome aparece inteiro no texto, do nome mais longo ao mais curto. */
function citados(texto: string, itens: readonly ItemAgenda[]): { indice: number; nome: string }[] {
  const alvo = normaliza(texto);
  return itens
    .map((item, indice) => ({ indice, nome: normaliza(item.nome) }))
    .filter(({ indice, nome }) => !itens[indice].fora && nome.trim().length >= 3 && alvo.includes(nome))
    .sort((a, b) => b.nome.length - a.nome.length);
}

/**
 * Como a lista aparece para quem escolhe: o que o dono acabou de criar vem
 * primeiro, do mais novo ao mais antigo, e o que ele tirou não aparece. O
 * índice é o de sempre: é por ele que agenda e pedido guardam.
 */
export function itensNaOrdem<T extends ItemAgenda>(itens: readonly T[]): { item: T; i: number }[] {
  const todos = itens.map((item, i) => ({ item, i })).filter(({ item }) => !item.fora);
  return [...todos.filter(({ item }) => item.novo).reverse(), ...todos.filter(({ item }) => !item.novo)];
}

/** Uma opção só não é escolha: já vem marcada. */
export function itemUnico(itens: readonly ItemAgenda[]): number | undefined {
  const lista = itensNaOrdem(itens);
  return lista.length === 1 ? lista[0].i : undefined;
}

/**
 * O item citado na mensagem do botão ("Olá! Quero agendar: Corte + barba").
 * Vence o nome mais longo que aparece inteiro, para "Corte + barba" não
 * virar "Corte". Sem nenhum, `undefined`: a pessoa escolhe na folha.
 */
export function itemNaMensagem(
  mensagem: string,
  itens: readonly ItemAgenda[],
): number | undefined {
  return citados(mensagem, itens)[0]?.indice;
}

/** Uma linha do carrinho que a skin escreveu: do cardápio, ou um lanche montado ali. */
export type LinhaDoCarrinho =
  | { item: number; qtd: number }
  | { nome: string; valorCent: number; qtd: number; obs?: string };

const LINHA_CARRINHO = /^(\d{1,2})\s*[×x]\s+(.+?)\s+[—–-]\s+\D{0,6}([\d.,\s\u00a0]+)$/;

/** "1.234,50" e "1,234.50": o último separador com dois dígitos é o decimal. */
function centavos(texto: string): number {
  const limpo = texto.replace(/[^\d.,]/g, "");
  const [, inteiro, decimal = "00"] = /^(.*?)(?:[.,](\d{2}))?$/.exec(limpo) ?? [];
  return Number(`${(inteiro ?? "").replace(/\D/g, "")}${decimal}`);
}

/**
 * O carrinho da própria skin, lido do resumo que ela põe no formulário de
 * fechamento ("2× Clássico — R$ 52,00", com o que mudou nas linhas de baixo).
 * Item do cardápio sem mudança vira o índice dele, com o preço da demo; o
 * resto segue com nome e valor de lá.
 */
export function linhasDoCarrinho(texto: string, itens: readonly ItemAgenda[]): LinhaDoCarrinho[] {
  const linhas: (LinhaDoCarrinho & { cru: { nome: string; unidade: number } })[] = [];
  const notas: string[][] = [];
  for (const crua of texto.split("\n")) {
    const m = LINHA_CARRINHO.exec(crua.trim());
    if (m) {
      const qtd = Number(m[1]);
      const unidade = Math.round(centavos(m[3]) / Math.max(1, qtd));
      if (qtd > 0 && unidade > 0) {
        linhas.push({ nome: textoSeguro(m[2], 80), valorCent: unidade, qtd, cru: { nome: m[2], unidade } });
        notas.push([]);
        continue;
      }
    }
    // As mudanças vêm recuadas; linha em branco ou o total encerram o item.
    if (/^\s{2,}\S/.test(crua)) notas.at(-1)?.push(crua.trim());
  }
  return linhas.map(({ cru, ...linha }, i): LinhaDoCarrinho => {
    const nota = textoSeguro(notas[i].join(", "), 120);
    const item = itens.findIndex((x) => normaliza(x.nome) === normaliza(cru.nome));
    if (item >= 0 && !nota) return { item, qtd: linha.qtd };
    return { ...linha, ...(nota && { obs: nota }) } as LinhaDoCarrinho;
  });
}

/** O que o toque no site trouxe: o texto do botão e o do cartão em volta dele. */
export interface ToqueNoSite {
  mensagem: string;
  entorno: string;
  /** Só o texto que o link do WhatsApp já levava escrito. */
  pronta?: string;
  /** Veio de um formulário do site, não de um link de conversa. */
  formulario?: true;
  /** O que estava marcado no formulário ("entrega"). Nada digitado viaja. */
  marcados?: readonly string[];
  /** É o botão do WhatsApp (ver lib/demos/marcaAgenda.ts). Ausente: é de agendar. */
  botao?: "zap";
  /** A ferramenta que este botão diz abrir, quando não é a primeira do ramo. */
  abre?: ModuloId;
  /** Um horário da agenda à vista: o minuto local em que começa. */
  minuto?: number;
}

/**
 * O item do botão tocado. Há skin cujo link não leva mensagem nenhuma; aí
 * vale o cartão onde o botão está, mas só quando ele fala de um item só.
 */
export function itemDoToque(
  { mensagem, entorno }: ToqueNoSite,
  itens: readonly ItemAgenda[],
): number | undefined {
  const direto = itemNaMensagem(mensagem, itens);
  if (direto !== undefined) return direto;
  const [maior, ...outros] = citados(entorno, itens);
  return outros.every(({ nome }) => maior.nome.includes(nome)) ? maior?.indice : undefined;
}
