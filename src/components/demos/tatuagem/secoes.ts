import type { AnimacaoEntrada, SkinSecaoDef } from "@/lib/demos/types";

/**
 * Contrato de seções da `tatuagem-editorial`, na ordem default (cada
 * variante traz a sua, ver variantes.ts). `hero` é fixa.
 *
 * `cuidados` entrou no refazimento das quatro identidades; os outros ids são
 * os de sempre e estão gravados em demo publicada: nunca renomear.
 */
const ENTRADAS: readonly AnimacaoEntrada[] = ["nenhuma", "fade", "deslizar-esquerda", "deslizar-direita"];

export const TATUAGEM_SECOES: SkinSecaoDef[] = [
  { id: "hero", nome: "Abertura (hero)", fixa: true },
  { id: "sobre", nome: "Quem tatua", entradaOptions: ENTRADAS },
  { id: "statement", nome: "Frase", entradaOptions: ENTRADAS },
  { id: "portfolio", nome: "Portfólio", alignOptions: ["esquerda", "centro"], entradaOptions: ENTRADAS },
  { id: "investimento", nome: "Serviços e preços", entradaOptions: ENTRADAS },
  { id: "depoimentos", nome: "Depoimentos", alignOptions: ["esquerda", "centro"], entradaOptions: ENTRADAS },
  { id: "marquee", nome: "Faixa de palavras" },
  { id: "processo", nome: "Como funciona", alignOptions: ["esquerda", "centro"], entradaOptions: ENTRADAS },
  { id: "cuidados", nome: "Depois da sessão", entradaOptions: ENTRADAS },
  { id: "contato", nome: "Contato", entradaOptions: ENTRADAS },
];
