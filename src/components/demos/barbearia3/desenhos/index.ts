import type { Barbearia3Composicao } from "@/lib/demos/types";

import { BASE_CSS } from "./base";
import { COURO_CSS } from "./couro";
import { DEGRADE_CSS } from "./degrade";
import { FOLHINHA_CSS } from "./folhinha";
import { PENTE_CSS } from "./pente";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const BARBEARIA3_DESENHOS: Record<Barbearia3Composicao["desenho"], string> = {
  couro: BASE_CSS + COURO_CSS,
  folhinha: BASE_CSS + FOLHINHA_CSS,
  pente: BASE_CSS + PENTE_CSS,
  degrade: BASE_CSS + DEGRADE_CSS,
};

/** Cores que são do objeto, e não do letreiro: ficam como estão com a cor do site. */
export const CORES_DE_OBJETO: readonly string[] = [
  // Metal do ilhós, no couro.
  "#b9b4aa",
  // Lata do calendário, prego e tinta da caneta, na folhinha.
  ...["#f4f6f6", "#aab4b4", "#dfe5e5", "#8d9999", "#6d7979", "#566260", "#1d3fb0"],
];
