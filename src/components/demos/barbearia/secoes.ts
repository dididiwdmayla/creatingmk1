import type { AnimacaoEntrada, SkinSecaoDef } from "@/lib/demos/types";

/**
 * Contrato de seções da skin de barbearia, na ordem da `cadeira`, que é o
 * default (a de cada variante está em ./variantes.ts). `hero` é fixa; as demais
 * são reordenáveis e ocultáveis. `alignOptions` só onde o texto pode ir ao
 * centro sem quebrar o desenho.
 *
 * `entradaOptions`: overrides da entrada no scroll. "typewriter" só onde há
 * título ou frase para digitar (o texto inteiro já vem no HTML). Serviços não
 * desliza: gomos, prateleiras e faixas encostam na borda da tela.
 */
const ENTRADAS: readonly AnimacaoEntrada[] = [
  "nenhuma",
  "fade",
  "deslizar-esquerda",
  "deslizar-direita",
  "typewriter",
];

const ENTRADAS_SEM_TITULO: readonly AnimacaoEntrada[] = [
  "nenhuma",
  "fade",
  "deslizar-esquerda",
  "deslizar-direita",
];

export const BARBEARIA_SECOES: SkinSecaoDef[] = [
  { id: "hero", nome: "Abertura (hero)", fixa: true },
  { id: "servicos", nome: "Serviços", entradaOptions: ["nenhuma", "fade", "typewriter"] },
  {
    id: "filosofia",
    nome: "Filosofia",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
  {
    id: "equipe",
    nome: "Equipe",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
  { id: "ritual", nome: "Ritual (citação)", entradaOptions: ENTRADAS },
  { id: "agendamentoRapido", nome: "Agendamento rápido", entradaOptions: ENTRADAS_SEM_TITULO },
  {
    id: "depoimentos",
    nome: "Depoimentos",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
  {
    id: "agendamento",
    nome: "Como funciona",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
  { id: "contato", nome: "Contato", entradaOptions: ENTRADAS },
];
