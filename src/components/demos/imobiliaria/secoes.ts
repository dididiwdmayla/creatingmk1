import type { AnimacaoEntrada, SkinSecaoDef } from "@/lib/demos/types";

/**
 * Contrato de seções da `imobiliaria-curada`, na ordem default de render. O
 * editor usa esta lista para reordenar/ocultar e oferecer alinhamento; a skin
 * renderiza pela ordem efetiva (ver lib/demos/estrutura.ts).
 *
 * `anunciar` (para quem tem imóvel para vender ou alugar) entrou no redesenho;
 * demo salva antes dela a recebe antes do depoimento. As opções de entrada e
 * de alinhamento são as de antes: demo salva com qualquer uma segue válida.
 */
const ENTRADAS: readonly AnimacaoEntrada[] = [
  "nenhuma",
  "fade",
  "deslizar-esquerda",
  "deslizar-direita",
];

export const IMOBILIARIA_SECOES: SkinSecaoDef[] = [
  { id: "hero", nome: "Abertura (hero)", fixa: true },
  { id: "imoveis", nome: "Imóveis", entradaOptions: ENTRADAS },
  { id: "bairros", nome: "Bairros", entradaOptions: ENTRADAS },
  { id: "como", nome: "Como funciona", entradaOptions: ENTRADAS },
  { id: "anunciar", nome: "Quero anunciar meu imóvel", entradaOptions: ENTRADAS },
  { id: "depoimento", nome: "Depoimento", entradaOptions: ENTRADAS },
  {
    id: "contato",
    nome: "Contato (rodapé)",
    alignOptions: ["esquerda", "centro"],
    entradaOptions: ENTRADAS,
  },
];
