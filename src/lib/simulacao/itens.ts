import { formatarPrecoServico, formatarValorMoeda } from "@/lib/demos/precos";
import type { DemoData } from "@/lib/demos/types";

import type { ItemAgenda } from "./modulos/agendamento";
import { textoSeguro } from "./texto";

/** Teto da lista na folha: um cardápio inteiro não é uma escolha rápida. */
export const MAX_ITENS = 24;

/**
 * O que a folha oferece, a partir do conteúdo da demo: os serviços, ou o
 * cardápio quando a skin guarda os produtos em `data.lancheria`. Demo sem
 * lista nenhuma ganha um item genérico — a folha nunca abre vazia.
 */
export function itensDaDemo(
  data: Pick<DemoData, "servicos" | "lancheria">,
  { idioma, moeda, generico }: { idioma: string; moeda: string; generico: string },
): ItemAgenda[] {
  const crus = data.lancheria
    ? [...data.lancheria.lanches, ...data.lancheria.extras].map((p) => ({
        nome: p.nome,
        preco: formatarValorMoeda(p.precoCent / 100, idioma, moeda),
      }))
    : data.servicos.map((s) => ({ nome: s.nome, preco: formatarPrecoServico(s, idioma, moeda) }));

  const vistos = new Set<string>();
  const itens: ItemAgenda[] = [];
  for (const { nome, preco } of crus) {
    const limpo = textoSeguro(nome ?? "", 80);
    if (!limpo || vistos.has(limpo) || itens.length >= MAX_ITENS) continue;
    vistos.add(limpo);
    const precoLimpo = textoSeguro(preco ?? "", 40);
    itens.push({ nome: limpo, ...(precoLimpo && { preco: precoLimpo }) });
  }
  return itens.length > 0 ? itens : [{ nome: generico }];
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
    .filter(({ nome }) => nome.trim().length >= 3 && alvo.includes(nome))
    .sort((a, b) => b.nome.length - a.nome.length);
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

/** O que o toque no site trouxe: o texto do botão e o do cartão em volta dele. */
export interface ToqueNoSite {
  mensagem: string;
  entorno: string;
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
