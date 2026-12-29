import type { TatuagemComposicao } from "@/lib/demos/types";

import { CSS_AGENDA_A_VISTA, emColunas } from "../AgendaAVista";

/**
 * Os próximos horários na matéria de cada identidade: vidro entre chumbos no
 * `vitral`, papel de transferência no `decalque`, linha de receita na `botica`
 * e bloco cortado a goiva na `xilogravura`.
 */
export const TATUAGEM_A_VISTA: Record<TatuagemComposicao["identidade"], string> = {
  vitral: `${CSS_AGENDA_A_VISTA}${emColunas(".ts")}
.ts .agv { margin-block: .75rem 0; }
.ts .agv .agv-titulo, .ts .agv .agv-quando b { font-family: var(--d-display); font-weight: var(--peso); }
.ts .agv .agv-titulo { font-size: 1.6rem; }
.ts .agv .agv-dias { gap: var(--barra); padding: var(--barra); background: var(--chumbo); }
.ts .agv .agv-dia, .ts .agv .agv-horas { gap: var(--barra); }
.ts .agv .agv-quando { padding: .6rem .7rem; background: #6d0f17; color: #ffe9c2; }
.ts .agv .agv-quando b { font-size: 1.2rem; color: #ffd27a; }
.ts .agv .agv-hora { min-height: 3.9rem; border: 0; border-radius: 0; background: #ffcf6b; color: #1b0608; font-size: 1.25rem; }
.ts .agv .agv-dia:nth-child(2) .agv-hora:first-child, .ts .agv .agv-dia:not(:nth-child(2)) .agv-hora:last-child { background: #e98f2a; }
.ts .agv .agv-hora:is(:hover, :active):nth-child(n) { background: #ffe39a; }
.ts .agv .agv-hora:focus-visible { outline-offset: -8px; }
.ts .agv .agv-todos { border: var(--barra) solid var(--chumbo); }
`,
  decalque: `${CSS_AGENDA_A_VISTA}
.ts .agv { margin-block: .75rem 0; }
.ts .agv .agv-titulo, .ts .agv .agv-quando b { font-family: var(--d-display); font-weight: 700; }
.ts .agv .agv-titulo { font-size: 1.6rem; }
.ts .agv .agv-quando b { font-size: 1.35rem; line-height: 1.1; }
.ts .agv .agv-hora { min-height: 3.4rem; border: 2px dashed var(--roxo); border-radius: 0; background: var(--seda); color: var(--roxo); font-family: var(--d-display); font-size: 1.3rem; clip-path: polygon(0 0, 100% 0, 100% calc(100% - .8rem), calc(100% - .8rem) 100%, 0 100%); }
.ts .agv .agv-hora:is(:hover, :active) { background: var(--roxo); color: var(--seda); }
.ts .agv .agv-hora:focus-visible { outline-offset: -7px; }
`,
  botica: `${CSS_AGENDA_A_VISTA}
.ts .agv { margin-block: 1.5rem; }
.ts .agv .agv-titulo { font-family: var(--d-display); font-weight: 400; font-size: 1.7rem; }
.ts .agv .agv-dias { gap: 0; border-top: 3px double currentColor; }
.ts .agv .agv-dia { padding-block: .75rem; border-bottom: 1px solid currentColor; }
.ts .agv .agv-quando b { font-size: 1.2rem; }
.ts .agv .agv-hora { min-height: 3.2rem; border-width: 1px; outline: 1px solid currentColor; outline-offset: -5px; font-size: 1.15rem; }
.ts .agv .agv-hora:is(:hover, :active) { background: var(--garrafa); color: var(--papel); }
.ts .agv .agv-hora:focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
`,
  xilogravura: `${CSS_AGENDA_A_VISTA}
.ts .agv { margin-top: .5rem; }
.ts .agv .agv-titulo, .ts .agv .agv-quando b, .ts .agv .agv-hora { font-family: var(--d-display); font-weight: 900; text-transform: uppercase; }
.ts .agv .agv-titulo { font-size: 1.7rem; }
.ts .agv .agv-quando b { font-size: 1.5rem; line-height: 1; }
.ts .agv .agv-hora { min-height: 3.7rem; border: 0; border-radius: 0; background: var(--osso); color: var(--preto); font-size: 1.55rem; clip-path: polygon(0 6%, 34% 0, 71% 5%, 100% 1%, 98% 52%, 100% 96%, 62% 100%, 27% 95%, 1% 100%, 2.5% 44%); }
.ts .agv .agv-dia:nth-child(even) .agv-hora, .ts .agv .agv-hora:nth-child(even) { clip-path: polygon(2% 0, 46% 5%, 80% 0, 99% 5%, 100% 47%, 97% 100%, 58% 95%, 22% 100%, 0 94%, 1.5% 58%); }
.ts .agv .agv-hora:is(:hover, :active) { background: #fff; }
.ts .agv .agv-hora:focus-visible { outline-offset: -9px; }
`,
};
