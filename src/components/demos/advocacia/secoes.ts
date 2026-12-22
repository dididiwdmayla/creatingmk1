import type { AnimacaoEntrada, SkinSecaoDef } from "@/lib/demos/types";

/**
 * Contrato de seções da `advocacia-acervo`, na ordem do material bruto.
 *
 * `metodo` não recebe `entradaOptions`: tem entrada própria (cada etapa
 * chega com o lacre carimbando, ver interactive/LinhaDoTempo.tsx), e um
 * segundo wrapper de entrada competiria com ela.
 */
const ENTRADAS: readonly AnimacaoEntrada[] = ["nenhuma", "fade", "deslizar-esquerda", "deslizar-direita"];

export const ADVOCACIA_SECOES: SkinSecaoDef[] = [
  { id: "hero", nome: "Abertura (hero)", fixa: true },
  { id: "areas", nome: "Áreas de atuação", entradaOptions: ENTRADAS },
  { id: "escritorio", nome: "O escritório", entradaOptions: ENTRADAS },
  { id: "metodo", nome: "Como trabalhamos" },
  { id: "artigos", nome: "Artigos", entradaOptions: ENTRADAS },
  { id: "duvidas", nome: "Dúvidas", entradaOptions: ENTRADAS },
  { id: "contato", nome: "Contato", entradaOptions: ENTRADAS },
];
