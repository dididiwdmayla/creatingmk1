import type { EsteticaComposicao } from "@/lib/demos/types";

import { AZULEJO_CSS } from "./azulejo";
import { BASE_CSS } from "./base";
import { LEQUE_CSS } from "./leque";
import { PAUTA_CSS } from "./pauta";
import { TOALHA_CSS } from "./toalha";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const ESTETICA_DESENHOS: Record<EsteticaComposicao["desenho"], string> = {
  pauta: BASE_CSS + PAUTA_CSS,
  leque: BASE_CSS + LEQUE_CSS,
  azulejo: BASE_CSS + AZULEJO_CSS,
  toalha: BASE_CSS + TOALHA_CSS,
};
