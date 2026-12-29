import type { PetshopComposicao } from "@/lib/demos/types";

import { CSS_AGENDA_A_VISTA, emColunas } from "../AgendaAVista";

/** Os próximos horários, escolhidos do mesmo jeito que o bicho e o porte em cada personalidade. */
const RAIZ = ".pf";

export const PETSHOP_A_VISTA: Record<PetshopComposicao["desenho"], string> = {
  escolha: `${CSS_AGENDA_A_VISTA}${emColunas(RAIZ)}
.pf .agv { --agv-raio: var(--r); margin-block: 1.7rem 1.4rem; }
.pf .agv .agv-titulo { font-size: 1.0625rem; }
.pf .agv .agv-quando b, .pf .agv .agv-hora { font-family: var(--d-display); }
.pf .agv .agv-quando b { font-size: 1.15rem; font-weight: 800; }
.pf .agv .agv-hora:is(:hover, :active) { background: var(--d-bg); border-color: var(--d-bg); color: var(--d-text); }
`,
  olhar: `${CSS_AGENDA_A_VISTA}${emColunas(RAIZ)}
.pf .agv { margin-top: 1.6rem; gap: .6rem; }
.pf .agv .agv-dias, .pf .agv .agv-horas, .pf .agv .agv-dia { gap: 2px; }
.pf .agv .agv-titulo { font-family: var(--d-display); font-weight: 400; font-size: 1.35rem; }
.pf .agv .agv-quando { padding: .35rem 0 .5rem; }
.pf .agv .agv-hora { justify-content: flex-start; min-height: 3.4rem; padding-inline: .9rem; border: 0; border-radius: 0; background: var(--d-bg-elev); color: var(--d-text); font-family: var(--d-display); font-size: 1.35rem; font-weight: 400; }
.pf .agv .agv-hora:is(:hover, :active) { background: var(--d-bloco); color: var(--d-bloco-ink); }
`,
  visita: `${CSS_AGENDA_A_VISTA}
.pf .agv { margin-top: 1.2rem; gap: .3rem; }
.pf .agv .agv-titulo { font-weight: 400; font-size: 1rem; }
.pf .agv .agv-dias { gap: 0; }
.pf .agv .agv-dia { padding-block: .35rem; border-top: 1px solid color-mix(in srgb, currentColor 45%, transparent); }
.pf .agv .agv-hora { justify-content: flex-start; gap: .55rem; padding-inline: 0; border: 0; }
.pf .agv .agv-hora::before { content: ""; flex: none; box-sizing: border-box; width: 1.3rem; height: 1.3rem; border: 2px solid currentColor; }
.pf .agv .agv-hora:is(:hover, :active) { background: none; }
.pf .agv .agv-hora:is(:hover, :active)::before { background: currentColor; }
`,
  tabela: `${CSS_AGENDA_A_VISTA}${emColunas(RAIZ)}
.pf .agv { max-width: none; margin-top: 1.4rem; gap: .5rem; }
.pf .agv .agv-dias { gap: 0; margin-inline: calc(-1 * var(--goteira)); border-block: 2px solid var(--d-text); }
.pf .agv .agv-dia, .pf .agv .agv-horas { gap: 0; }
.pf .agv .agv-dia + .agv-dia { border-left: 2px solid var(--d-text); }
.pf .agv .agv-quando { padding: .6rem .8rem; }
.pf .agv .agv-dia:first-child .agv-quando { padding-left: var(--goteira); }
.pf .agv .agv-hora { min-height: 3.9rem; border: 0; border-top: 2px solid var(--d-text); border-radius: 0; font-family: var(--d-display); font-size: calc(2.1rem * var(--letra)); font-weight: 900; line-height: .95; }
.pf .agv .agv-hora:is(:hover, :active) { background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .agv .agv-hora:focus-visible { outline-offset: -6px; }
@media (min-width: 60rem) { .pf .agv .agv-dias { margin-inline: 0; border-inline: 2px solid var(--d-text); } .pf .agv .agv-dia:first-child .agv-quando { padding-left: .8rem; } }
`,
};
