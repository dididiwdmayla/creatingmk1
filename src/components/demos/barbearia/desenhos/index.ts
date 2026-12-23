import type { BarbeariaComposicao } from "@/lib/demos/types";

import { BASE_CSS } from "./base";
import { CADEIRA_CSS } from "./cadeira";
import { ESPELHO_CSS } from "./espelho";
import { ESPUMA_CSS } from "./espuma";
import { ROLO_CSS } from "./rolo";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const BARBEARIA_DESENHOS: Record<BarbeariaComposicao["desenho"], string> = {
  cadeira: BASE_CSS + CADEIRA_CSS,
  espelho: BASE_CSS + ESPELHO_CSS,
  espuma: BASE_CSS + ESPUMA_CSS,
  rolo: BASE_CSS + ROLO_CSS,
};
