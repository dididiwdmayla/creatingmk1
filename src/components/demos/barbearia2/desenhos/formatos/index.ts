import type { Barbearia2Composicao } from "@/lib/demos/types";

import { LATERAL_FORMATOS_CSS } from "./lateral";
import { PAREDE_FORMATOS_CSS } from "./parede";
import { PEDIDO_FORMATOS_CSS } from "./pedido";
import { RISCA_FORMATOS_CSS } from "./risca";

/** Os formatos de cada folha. A skin emite só os da ativa, e só com composição. */
export const BARBEARIA2_FORMATOS_CSS: Record<Barbearia2Composicao["desenho"], string> = {
  parede: PAREDE_FORMATOS_CSS,
  risca: RISCA_FORMATOS_CSS,
  lateral: LATERAL_FORMATOS_CSS,
  pedido: PEDIDO_FORMATOS_CSS,
};
