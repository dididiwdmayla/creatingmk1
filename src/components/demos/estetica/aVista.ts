import type { EsteticaComposicao } from "@/lib/demos/types";

import { CSS_AGENDA_A_VISTA, emColunas } from "../AgendaAVista";

/**
 * Os próximos horários na matéria de cada personalidade: linha de ficha na
 * `pauta`, folha recortada no `leque`, azulejo no `azulejo` e, na `toalha`,
 * tudo ao centro como o resto da seção.
 */
export const ESTETICA_A_VISTA: Record<EsteticaComposicao["desenho"], string> = {
  pauta: `${CSS_AGENDA_A_VISTA}
.es .agv { --agv-raio: .125rem; --agv-fio: 1px; margin-block: 0 1.5rem; }
.es .agv .agv-titulo { font-family: var(--d-mono); font-weight: 400; font-size: .875rem; letter-spacing: .08em; text-transform: uppercase; }
.es .agv .agv-dias { gap: 0; }
.es .agv .agv-dia { padding-block: .7rem; border-top: 1px solid color-mix(in srgb, currentColor 45%, transparent); }
.es .agv .agv-dia:last-child { border-bottom: 1px solid color-mix(in srgb, currentColor 45%, transparent); }
.es .agv .agv-hora { font-family: var(--d-mono); font-weight: 500; }
.es .agv .agv-hora:is(:hover, :active) { background: var(--d-accent-ink); color: var(--d-accent); }
`,
  leque: `${CSS_AGENDA_A_VISTA}${emColunas(".es")}
.es .agv { margin-block: .5rem 1.5rem; }
.es .agv .agv-titulo, .es .agv .agv-quando b { font-family: var(--d-display); font-weight: inherit; color: var(--d-bg); }
.es .agv .agv-titulo { font-size: 1.5rem; }
.es .agv .agv-quando b { font-size: 1.3rem; }
.es .agv .agv-dias { gap: .6rem; }
.es .agv .agv-hora { min-height: 3.4rem; border: 0; border-radius: 1.7rem 1.7rem 1.7rem .25rem; background: color-mix(in srgb, var(--d-bg) 20%, var(--d-text)); }
.es .agv .agv-hora:nth-child(even) { border-radius: 1.7rem .25rem 1.7rem 1.7rem; }
.es .agv .agv-hora:is(:hover, :active) { background: var(--d-bg); color: var(--d-text); }
`,
  azulejo: `${CSS_AGENDA_A_VISTA}${emColunas(".es")}
.es .agv { margin-block: 0 1.25rem; }
.es .agv .agv-titulo { font-family: var(--d-display); font-size: 1.05rem; text-transform: uppercase; }
.es .agv .agv-dias { gap: 4px; padding: 4px; background: color-mix(in srgb, var(--d-accent-3) 25%, var(--d-bg)); }
.es .agv .agv-dia, .es .agv .agv-horas { gap: 4px; }
.es .agv .agv-quando { padding: .65rem .7rem; background: var(--d-accent); color: var(--d-accent-ink); }
.es .agv .agv-hora { min-height: 3.9rem; border: 0; border-radius: 0; background: var(--d-bg-elev); color: var(--d-text); font-size: 1.2rem; }
.es .agv .agv-hora:is(:hover, :active) { background: var(--d-accent-2); }
.es .agv .agv-hora:focus-visible { outline-color: var(--d-text); outline-offset: -6px; }
`,
  toalha: `${CSS_AGENDA_A_VISTA}${emColunas(".es")}
.es .agv { --agv-raio: 99px; --agv-fio: 1.5px; margin: 0 auto 1.75rem; text-align: center; justify-items: center; }
.es .agv .agv-dias { width: 100%; }
.es .agv .agv-titulo, .es .agv .agv-quando b, .es .agv .agv-hora { font-family: var(--d-display); font-weight: 400; }
.es .agv .agv-titulo { font-size: 1.5rem; }
.es .agv .agv-quando b { font-size: 1.25rem; }
.es .agv .agv-hora { font-size: 1.2rem; background: var(--d-bg); border-color: var(--d-bg); color: var(--d-text); }
.es .agv .agv-hora:is(:hover, :active) { background: transparent; color: inherit; }
.es .agv :is(.agv-mais, .agv-todos) { justify-self: center; }
`,
};
