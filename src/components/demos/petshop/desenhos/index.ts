import type { PetshopComposicao } from "@/lib/demos/types";

import { BASE_CSS } from "./base";
import { ESCOLHA_CSS } from "./escolha";
import { OLHAR_CSS } from "./olhar";
import { TABELA_CSS } from "./tabela";
import { VISITA_CSS } from "./visita";

/** Folha completa de cada desenho. A skin emite só a da variante ativa. */
export const PETSHOP_DESENHOS: Record<PetshopComposicao["desenho"], string> = {
  escolha: BASE_CSS + ESCOLHA_CSS,
  olhar: BASE_CSS + OLHAR_CSS,
  visita: BASE_CSS + VISITA_CSS,
  tabela: BASE_CSS + TABELA_CSS,
};
