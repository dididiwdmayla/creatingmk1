import type { Barbearia3Composicao } from "@/lib/demos/types";

import { CSS_AGENDA_A_VISTA, emColunas } from "../AgendaAVista";

/**
 * Os próximos horários na matéria de cada casa: a tira de couro com ilhoses no
 * `couro`, três folhas do calendário na `folhinha`, dentes entre as linhas no
 * `pente` e a peça de encaixe da máquina no `degrade`.
 */
const DENTES = "repeating-linear-gradient(90deg, currentColor 0 4px, transparent 4px 9px)";
const RECORTE = "linear-gradient(#000 0 0) top / 100% calc(100% - .7rem) no-repeat, repeating-linear-gradient(90deg, #000 0 5px, transparent 5px 9px) bottom / 100% .75rem no-repeat";
/** Círculo de caneta: nenhum dos cantos é igual. */
const VOLTA = "52% 48% 46% 54% / 58% 52% 48% 42%";

export const BARBEARIA3_A_VISTA: Record<Barbearia3Composicao["desenho"], string> = {
  couro: `${CSS_AGENDA_A_VISTA}
.bb .agv { --agv-raio: 999px; margin-block: 2rem; }
.bb .agv .agv-titulo { font-family: var(--d-display); font-size: 1.4rem; }
.bb .agv .agv-dias { gap: .6rem; }
.bb .agv .agv-dia { box-sizing: border-box; padding: .5rem .55rem .5rem 1.1rem; border-radius: .5rem 999px 999px .5rem; background: linear-gradient(#33353b, #212227 60%, #191a1e); color: #f4e8d3; }
.bb .agv .agv-quando b { font-family: var(--d-display); font-size: 1.15rem; }
.bb .agv .agv-hora { border: 3px solid #b3aaa0; background: #f4e8d3; color: #1c1d20; }
.bb .agv .agv-hora:is(:hover, :active) { background: #fff; }
`,
  folhinha: `${CSS_AGENDA_A_VISTA}${emColunas(".bb")}
.bb .agv { margin-block: 2rem; }
.bb .agv .agv-titulo { font-family: var(--d-display); font-size: 1.4rem; }
.bb .agv .agv-dia { gap: .4rem; padding-bottom: .7rem; border: 1px solid #17171726; background: #fffdf6; color: #1b1a17; box-shadow: 0 3px 0 -1px #e4dfcf, 0 4px 0 -1px #17171726; }
.bb .agv .agv-quando { padding: .55rem .3rem .5rem; background: #b5122b; color: #fff; text-align: center; }
.bb .agv .agv-quando b { font-family: var(--d-display); font-size: 1.1rem; }
.bb .agv .agv-horas { gap: .3rem; padding-inline: .45rem; }
.bb .agv .agv-hora { border: 2.5px solid #1d3fae; border-radius: ${VOLTA}; font-family: var(--d-display); font-size: 1.15rem; }
.bb .agv .agv-dia:nth-child(even) .agv-hora { transform: rotate(-2.5deg); }
.bb .agv .agv-hora:nth-child(even) { border-radius: 46% 54% 53% 47% / 50% 60% 40% 50%; }
.bb .agv .agv-hora:is(:hover, :active) { background: #1d3fae; color: #fff; }
`,
  pente: `${CSS_AGENDA_A_VISTA}
.bb .agv { --agv-raio: 999px; margin-bottom: 2rem; }
.bb .agv .agv-titulo, .bb .agv .agv-quando b { font-family: var(--d-display); font-weight: 400; text-transform: uppercase; letter-spacing: .01em; }
.bb .agv .agv-titulo { font-size: 1.75rem; }
.bb .agv .agv-quando b { font-size: 1.4rem; line-height: 1.1; }
.bb .agv .agv-dias { gap: 0; }
.bb .agv .agv-dia { padding: 1.5rem 0 .8rem; background: ${DENTES} top / 100% .55rem no-repeat; }
.bb .agv .agv-hora { font-size: 1.125rem; }
`,
  degrade: `${CSS_AGENDA_A_VISTA}
.bb .agv { margin-block: 2.25rem 2rem; }
.bb .agv .agv-titulo, .bb .agv .agv-quando b { font-family: var(--d-display); font-weight: 800; letter-spacing: -.02em; }
.bb .agv .agv-titulo { font-size: 1.5rem; }
.bb .agv .agv-quando b { font-size: 1.25rem; }
.bb .agv .agv-hora { min-height: 3.9rem; padding-bottom: 1.15rem; border: 0; border-radius: .4rem .4rem 0 0; background: #17130f; color: #fff; -webkit-mask: ${RECORTE}; mask: ${RECORTE}; font-size: 1.2rem; }
.bb .agv .agv-hora:is(:hover, :active) { background: #3a3028; }
.bb .agv .agv-hora:focus-visible { outline-color: #fff; outline-offset: -7px; }
`,
};
