import type { AnimacaoEntrada, SkinSecaoDef } from "@/lib/demos/types";

/**
 * Contrato de seções da skin de pet shop, na ordem default de render. O
 * editor usa esta lista para reordenar/ocultar e oferecer alinhamento; a skin
 * renderiza pela ordem efetiva (ver lib/demos/estrutura.ts).
 *
 * `hero` é fixa. `pedido` é a única seção que entrou no refazimento: em demo
 * salva antes dele, ela aparece antes de `comoFunciona`. As opções de entrada
 * são as de antes: demo salva com qualquer uma delas segue válida.
 */
const ENTRADAS: readonly AnimacaoEntrada[] = [
  "nenhuma",
  "fade",
  "deslizar-esquerda",
  "deslizar-direita",
];

export const PETSHOP_SECOES: SkinSecaoDef[] = [
  { id: "hero", nome: "Abertura (hero)", fixa: true },
  { id: "faixa", nome: "Faixa curta", entradaOptions: ["nenhuma", "fade"] },
  { id: "numeros", nome: "Números (vazia não aparece)", entradaOptions: ENTRADAS },
  { id: "servicos", nome: "Serviços", entradaOptions: ENTRADAS },
  { id: "pedido", nome: "Pedido de horário", entradaOptions: ENTRADAS },
  { id: "comoFunciona", nome: "Como funciona", alignOptions: ["esquerda", "centro"], entradaOptions: ENTRADAS },
  {
    id: "depoimentos",
    nome: "Depoimentos (vazia não aparece)",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
  { id: "equipe", nome: "Equipe", alignOptions: ["esquerda", "centro"], entradaOptions: ENTRADAS },
  { id: "diferenciais", nome: "Bom saber", entradaOptions: ENTRADAS },
  { id: "galeria", nome: "Galeria", alignOptions: ["esquerda", "centro"], entradaOptions: ENTRADAS },
  { id: "ctaFinal", nome: "Chamada final", entradaOptions: ENTRADAS },
  { id: "contato", nome: "Contato (rodapé)", alignOptions: ["esquerda", "centro"], entradaOptions: ENTRADAS },
];
