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

/** Cores que são do objeto, e não do letreiro: ficam como estão com a cor do site. */
export const CORES_DE_OBJETO: readonly string[] = [
  // Níquel e louça da cadeira.
  ...["#a7b2b7", "#5f6b71", "#d5dbde", "#6f7b81", "#c3cbcf", "#eef1f2", "#bfc8cc"],
  ...["#fdfbf7", "#ece6db", "#cfc6b8"],
  // Papel da foto e da nota, e metal dos ilhoses, no rolo.
  ...["#fdf6e3", "#e9dcba", "#fffaf0", "#cdb98a"],
  ...["#c9d0d0", "#5d6a70", "#dfe4e4"],
];
