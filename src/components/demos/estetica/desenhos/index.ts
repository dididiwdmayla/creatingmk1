import type { EsteticaComposicao } from "@/lib/demos/types";

import { BASE_CSS } from "./base";
import { PAUTA_CSS } from "./pauta";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const ESTETICA_DESENHOS: Record<EsteticaComposicao["desenho"], string> = {
  pauta: BASE_CSS + PAUTA_CSS,
  leque: BASE_CSS + PAUTA_CSS,
  azulejo: BASE_CSS + PAUTA_CSS,
  toalha: BASE_CSS + PAUTA_CSS,
};
