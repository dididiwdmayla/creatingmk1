import type { AnimacaoEntrada, SkinSecaoDef } from "@/lib/demos/types";

/**
 * Contrato de seções da `automotiva-reflexo`: seis, de propósito. A página
 * inteira cabe em poucas telas; quem chega pelo celular vê serviço e preço
 * sem procurar.
 */
const ENTRADAS: readonly AnimacaoEntrada[] = ["nenhuma", "fade", "deslizar-esquerda", "deslizar-direita"];

export const AUTOMOTIVA_SECOES: SkinSecaoDef[] = [
  { id: "hero", nome: "Abertura (hero)", fixa: true },
  { id: "servicos", nome: "Serviços e preços", entradaOptions: ENTRADAS },
  { id: "resultado", nome: "Resultado (pintura, rodas, interior)", entradaOptions: ENTRADAS },
  { id: "processo", nome: "Como funciona", entradaOptions: ENTRADAS },
  { id: "duvidas", nome: "Dúvidas", entradaOptions: ENTRADAS },
  { id: "contato", nome: "Contato", entradaOptions: ENTRADAS },
];
