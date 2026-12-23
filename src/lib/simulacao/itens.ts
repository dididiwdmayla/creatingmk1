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

/**
 * O item citado na mensagem do botão ("Olá! Quero agendar: Corte + barba").
 * Vence o nome mais longo que aparece inteiro, para "Corte + barba" não
 * virar "Corte". Sem nenhum, `undefined`: a pessoa escolhe na folha.
 */
export function itemNaMensagem(
  mensagem: string,
  itens: readonly ItemAgenda[],
): number | undefined {
  const texto = normaliza(mensagem);
  let achado: number | undefined;
  let tamanho = 0;
  itens.forEach((item, indice) => {
    const nome = normaliza(item.nome);
    if (nome.trim().length >= 3 && nome.length > tamanho && texto.includes(nome)) {
      achado = indice;
      tamanho = nome.length;
    }
  });
  return achado;
}
