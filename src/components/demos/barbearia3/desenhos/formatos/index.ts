import type { Barbearia3Composicao } from "@/lib/demos/types";

import { COURO_FORMATOS_CSS } from "./couro";
import { DEGRADE_FORMATOS_CSS } from "./degrade";
import { FOLHINHA_FORMATOS_CSS } from "./folhinha";
import { PENTE_FORMATOS_CSS } from "./pente";

/** Os formatos de cada folha. A skin emite só os da ativa, e só com composição. */
export const BARBEARIA3_FORMATOS_CSS: Record<Barbearia3Composicao["desenho"], string> = {
  couro: COURO_FORMATOS_CSS,
  folhinha: FOLHINHA_FORMATOS_CSS,
  pente: PENTE_FORMATOS_CSS,
  degrade: DEGRADE_FORMATOS_CSS,
};
