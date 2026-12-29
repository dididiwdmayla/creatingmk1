import type { BarbeariaComposicao } from "@/lib/demos/types";

import { CSS_AGENDA_A_VISTA, emColunas } from "../AgendaAVista";

/**
 * Os próximos horários, na matéria de cada casa: níquel na `cadeira`, a escada
 * de blocos na `fachada`, mais três casas da régua na `tabela` e remendo de
 * jeans pespontado no `rolo`.
 */
const NIQUEL = "linear-gradient(#fff, #a7b2b7 40%, #7e8a90 58%, #d5dbde)";

export const BARBEARIA_A_VISTA: Record<BarbeariaComposicao["desenho"], string> = {
  cadeira: `${CSS_AGENDA_A_VISTA}
.be .agv { --agv-raio: 999px; }
.be .agv .agv-titulo, .be .agv .agv-quando b { font-family: var(--d-display); font-weight: 400; }
.be .agv .agv-titulo { font-size: 1.6rem; }
.be .agv .agv-quando b { font-size: 1.3rem; }
.be .agv .agv-hora { border: 0; background: ${NIQUEL}; color: #2c0a0e; box-shadow: 0 2px 4px #0008; font-size: 1.125rem; }
.be .agv .agv-hora:is(:hover, :active) { background: #fff; }
`,
  fachada: `${CSS_AGENDA_A_VISTA}
.be .agv { max-width: none; }
.be .agv .agv-titulo { font-family: var(--d-display); font-weight: 800; font-size: 1.5rem; }
.be .agv .agv-dias { gap: 0; margin-right: var(--be-fora); }
.be .agv .agv-dia { padding: .9rem calc(-1 * var(--be-fora)) .9rem 1.25rem; background: #1b5540; color: #fff; }
.be .agv .agv-dia:nth-child(2) { background: #226449; }
.be .agv .agv-dia:nth-child(3) { background: #276c4e; }
.be .agv .agv-quando b { font-family: var(--d-display); font-weight: 800; font-size: 1.15rem; }
.be .agv .agv-hora { border-color: var(--d-accent-2); color: var(--d-accent-2); }
.be .agv .agv-hora:is(:hover, :active) { background: var(--d-accent-2); color: #12402f; }
@media (min-width: 60rem) { .be .agv .agv-dias { grid-template-columns: repeat(3, 1fr); margin-left: var(--be-fora); } .be .agv .agv-dia { padding: 1.5rem 2.5rem; grid-template-columns: 1fr; } .be .agv .agv-dia:first-child { padding-left: calc(-1 * var(--be-fora)); } }
`,
  tabela: `${CSS_AGENDA_A_VISTA}${emColunas(".be")}
.be .agv { max-width: none; margin-top: 0; gap: 0; }
.be .agv .agv-titulo { padding: 1.4rem 0 1rem; font-weight: 900; font-size: 1.6rem; letter-spacing: -.03em; }
.be .agv .agv-dias { gap: 0; width: auto; margin-inline: var(--be-fora); border-top: var(--be-regua) solid var(--d-border); background: var(--d-bg); }
.be .agv .agv-dia { gap: 0; }
.be .agv .agv-dia + .agv-dia { border-left: var(--be-regua) solid var(--d-border); }
.be .agv .agv-quando { padding: .8rem .75rem; }
.be .agv .agv-dia:first-child .agv-quando { padding-left: var(--be-borda); }
.be .agv .agv-quando b { font-weight: 900; font-size: 1.15rem; letter-spacing: -.02em; }
.be .agv .agv-horas { gap: 0; }
.be .agv .agv-hora { justify-content: flex-start; min-height: 4rem; padding: .5rem .75rem; border: 0; border-top: var(--be-regua) solid var(--d-border); font-weight: 900; font-size: clamp(1.5rem, 6.6vw, 2.6rem); letter-spacing: -.04em; font-variant-numeric: normal; }
.be .agv .agv-dia:first-child .agv-hora { padding-left: var(--be-borda); }
.be .agv .agv-hora:is(:hover, :active) { background: var(--d-accent-2); color: #11161b; }
.be .agv .agv-hora:focus-visible { outline-offset: -6px; }
`,
  rolo: `${CSS_AGENDA_A_VISTA}
.be .agv { --agv-raio: .3rem; margin-top: 2.25rem; }
.be .agv .agv-titulo { font-family: var(--d-display); font-weight: 400; font-size: 1.5rem; text-transform: uppercase; }
.be .agv .agv-quando b { font-family: var(--d-display); font-weight: 400; font-size: 1.3rem; }
.be .agv .agv-dia { padding-top: .75rem; border-top: 2px dashed color-mix(in srgb, var(--d-text) 45%, transparent); }
.be .agv .agv-hora { min-height: 3.4rem; border: 0; background: repeating-linear-gradient(45deg, #0000 0 2px, #ffffff0f 2px 3px), var(--be-jeans); color: #f8edd2; outline: 2px dashed #f0b95cb0; outline-offset: -6px; }
.be .agv .agv-hora:is(:hover, :active) { background: #29446c; }
.be .agv .agv-hora:focus-visible { outline: 3px solid var(--d-text); outline-offset: 3px; }
`,
};
