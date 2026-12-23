/**
 * Fases da lua, para a `folhinha` marcar o dia certo como a de papel marca.
 * Meeus, "Astronomical Algorithms", cap. 49, com os termos principais: erra
 * minutos, e a folha só precisa acertar o dia.
 */
export type Fase = 0 | 1 | 2 | 3; // nova, crescente, cheia, minguante
export interface MudancaDeLua {
  fase: Fase;
  instante: Date;
}

const LUNACAO = 29.530588861;
const seno = (graus: number) => Math.sin((graus * Math.PI) / 180);
const cosseno = (graus: number) => Math.cos((graus * Math.PI) / 180);

/** Instante da mudança número `k` (inteiro = nova; .25 crescente; .5 cheia; .75 minguante). */
function instante(k: number): Date {
  const fase = (((k % 1) + 1) % 1) * 4;
  const t = k / 1236.85;
  const e = 1 - 0.002516 * t;
  const sol = 2.5534 + 29.1053567 * k;
  const lua = 201.5643 + 385.81693528 * k;
  const f = 160.7108 + 390.67050284 * k;
  let dia = 2451550.09766 + LUNACAO * k + 0.00015437 * t * t;
  if (fase === 0 || fase === 2) {
    dia +=
      -0.4067 * seno(lua) + 0.1727 * e * seno(sol) + 0.0161 * seno(2 * lua) + 0.0104 * seno(2 * f) +
      0.0074 * e * seno(lua - sol) - 0.0051 * e * seno(lua + sol) + 0.0021 * e * e * seno(2 * sol);
  } else {
    dia +=
      -0.62801 * seno(lua) + 0.17172 * e * seno(sol) - 0.01183 * e * seno(lua + sol) + 0.00862 * seno(2 * lua) +
      0.00804 * seno(2 * f) + 0.00454 * e * seno(lua - sol) + 0.00204 * e * e * seno(2 * sol);
    const w = 0.00306 - 0.00038 * e * cosseno(sol) + 0.00026 * cosseno(lua);
    dia += fase === 1 ? w : -w;
  }
  return new Date((dia - 2440587.5) * 86_400_000);
}

/** Mudanças de lua entre dois instantes, em ordem. */
export function mudancasDeLua(de: Date, ate: Date): MudancaDeLua[] {
  const inicio = Math.floor((de.getTime() / 86_400_000 + 2440587.5 - 2451550.1) / LUNACAO) - 1;
  const saida: MudancaDeLua[] = [];
  for (let q = inicio * 4; ; q++) {
    const quando = instante(q / 4);
    if (quando > ate) return saida;
    if (quando >= de) saida.push({ fase: (((q % 4) + 4) % 4) as Fase, instante: quando });
  }
}
