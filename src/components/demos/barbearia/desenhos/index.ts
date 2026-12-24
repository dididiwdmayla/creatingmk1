import type { BarbeariaComposicao } from "@/lib/demos/types";

import { BASE_CSS } from "./base";
import { CADEIRA_CSS } from "./cadeira";
import { FACHADA_CSS } from "./fachada";
import { ROLO_CSS } from "./rolo";
import { TABELA_CSS } from "./tabela";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const BARBEARIA_DESENHOS: Record<BarbeariaComposicao["desenho"], string> = {
  cadeira: BASE_CSS + CADEIRA_CSS,
  fachada: BASE_CSS + FACHADA_CSS,
  tabela: BASE_CSS + TABELA_CSS,
  rolo: BASE_CSS + ROLO_CSS,
};
