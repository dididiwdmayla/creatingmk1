import type { BarbeariaComposicao } from "@/lib/demos/types";

import { BASE_CSS } from "./base";
import { COURO_CSS } from "./couro";
import { FRASCO_CSS } from "./frasco";
import { PENTE_CSS } from "./pente";
import { VAPOR_CSS } from "./vapor";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const BARBEARIA_DESENHOS: Record<BarbeariaComposicao["desenho"], string> = {
  couro: BASE_CSS + COURO_CSS,
  vapor: BASE_CSS + VAPOR_CSS,
  pente: BASE_CSS + PENTE_CSS,
  frasco: BASE_CSS + FRASCO_CSS,
};
