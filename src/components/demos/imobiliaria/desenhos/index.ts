import type { ImobiliariaComposicao } from "@/lib/demos/types";

import { BASE_CSS } from "./base";
import { BUSCA_CSS } from "./busca";
import { CATALOGO_CSS } from "./catalogo";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const IMOBILIARIA_DESENHOS: Partial<Record<ImobiliariaComposicao["desenho"], string>> = {
  busca: BASE_CSS + BUSCA_CSS,
  catalogo: BASE_CSS + CATALOGO_CSS,
};
