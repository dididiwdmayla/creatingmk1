import type { Barbearia2Composicao } from "@/lib/demos/types";

import { BASE_CSS } from "./base";
import { LATERAL_CSS } from "./lateral";
import { PAREDE_CSS } from "./parede";
import { PEDIDO_CSS } from "./pedido";
import { RISCA_CSS } from "./risca";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const BARBEARIA2_DESENHOS: Record<Barbearia2Composicao["desenho"], string> = {
  parede: BASE_CSS + PAREDE_CSS,
  risca: BASE_CSS + RISCA_CSS,
  lateral: BASE_CSS + LATERAL_CSS,
  pedido: BASE_CSS + PEDIDO_CSS,
};
