import type { AnimacaoEntrada, SkinSecaoDef } from "@/lib/demos/types";

/**
 * Contrato de seções da `barbearia2-sul`, na ordem default de render. O editor
 * usa esta lista para reordenar/ocultar e oferecer alinhamento; a skin
 * renderiza pela ordem efetiva (ver lib/demos/estrutura.ts).
 *
 * `hero` é fixa. Nenhuma seção oferece "typewriter". As opções de entrada são
 * as de antes do redesenho: demo salva com qualquer uma delas segue válida.
 */
const ENTRADAS: readonly AnimacaoEntrada[] = [
  "nenhuma",
  "fade",
  "deslizar-esquerda",
  "deslizar-direita",
];

export const BARBEARIA2_SECOES: SkinSecaoDef[] = [
  { id: "hero", nome: "Abertura (hero)", fixa: true },
  { id: "manifesto", nome: "Manifesto", alignOptions: ["esquerda", "centro"], entradaOptions: ENTRADAS },
  { id: "servicos", nome: "Serviços", entradaOptions: ENTRADAS },
  {
    id: "ritual",
    nome: "Como funciona",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
  { id: "galeria", nome: "Galeria", entradaOptions: ENTRADAS },
  {
    id: "barbeiros",
    nome: "Barbeiros",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
  {
    id: "agendamento",
    nome: "Agendamento",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
  { id: "contato", nome: "Contato", entradaOptions: ENTRADAS },
];
