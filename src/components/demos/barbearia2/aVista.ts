import type { Barbearia2Composicao } from "@/lib/demos/types";

import { CSS_AGENDA_A_VISTA, emColunas } from "../AgendaAVista";

/**
 * Os próximos horários na matéria de cada personalidade: azulejo na `parede`,
 * corte enviesado na `risca`, linha de placa de preço na `lateral`, a mesma
 * caixa de marcar na `pedido`. Toda cor sai da tinta da seção, que muda com o
 * formato (`data-bs-f`), e a peça acompanha o botão da composição.
 */
const cheia = "color-mix(in srgb, currentColor 13%, transparent)";

/** O botão da composição: contorno grosso ou traço embaixo, como o `.bs-botao`. */
const ACABAMENTO = `
.bs.bs[data-cp-botao="contorno"] .agv .agv-hora { border: 3px solid currentColor; background: none; clip-path: none; }
.bs.bs[data-cp-botao="sublinhado"] .agv .agv-hora { border: 0; border-bottom: 5px solid currentColor; border-radius: 0; background: none; clip-path: none; font-family: var(--d-display); font-size: 1.4rem; font-weight: inherit; }
.bs.bs[data-cp-botao]:not([data-cp-botao="cheio"]) .agv .agv-hora:is(:hover, :active) { background: ${cheia}; }
.bs .bs-agendamento[data-bs-f="centro"] .agv { margin-inline: auto; }
`;

export const BARBEARIA2_A_VISTA: Record<Barbearia2Composicao["desenho"], string> = {
  parede: `${CSS_AGENDA_A_VISTA}${emColunas(".bs")}
.bs .agv { max-width: none; margin-top: .5rem; gap: .8rem; }
.bs .agv .agv-dias { gap: var(--junta, 4px); }
.bs .agv .agv-dia { gap: var(--junta, 4px); }
.bs .agv .agv-horas { gap: var(--junta, 4px); }
.bs .agv .agv-titulo { font-family: var(--d-display); font-weight: 400; font-size: 1.6rem; }
.bs .agv .agv-quando { padding: .7rem .8rem; background: currentColor; }
.bs .agv .agv-quando > * { color: var(--agv-chao, var(--d-bg-elev)); }
.bs .agv .agv-quando b { font-family: var(--d-display); font-weight: 400; font-size: 1.35rem; line-height: 1.2; }
.bs .agv .agv-hora { justify-content: flex-start; min-height: 4.2rem; padding-inline: .8rem; border: 0; border-radius: 0; background: ${cheia}; font-family: var(--d-display); font-weight: 400; font-size: 1.7rem; }
.bs .agv .agv-hora:is(:hover, :active) { background: color-mix(in srgb, currentColor 26%, transparent); }
.bs .bs-agendamento[data-bs-f="cor"] .agv { --agv-chao: var(--d-accent); }
.bs .bs-agendamento[data-bs-f="botao"] .agv { box-sizing: border-box; margin: 0; padding: 0 var(--peca) var(--peca); background: var(--d-bg-elev); }
${ACABAMENTO}`,
  risca: `${CSS_AGENDA_A_VISTA}
.bs .agv .agv-titulo { font-family: var(--d-display); font-style: italic; font-weight: 900; font-size: 1.45rem; }
.bs .agv .agv-quando b { font-family: var(--d-display); font-style: italic; font-weight: 900; font-size: 1.25rem; }
.bs .agv .agv-horas { gap: 0; }
.bs .agv .agv-hora { min-height: 3.6rem; border: 0; border-radius: 0; background: var(--tinta-s, var(--d-text)); color: var(--fundo-s, var(--d-bg)); clip-path: polygon(1rem 0, 100% 0, calc(100% - 1rem) 100%, 0 100%); font-size: 1.25rem; font-weight: 800; }
.bs .agv .agv-hora + .agv-hora { margin-left: -.55rem; }
.bs .agv .agv-hora:is(:hover, :active) { background: var(--d-accent); color: var(--d-accent-ink); }
.bs .agv .agv-hora:focus-visible { outline-offset: -8px; }
.bs.bs[data-cp-botao]:not([data-cp-botao="cheio"]) .agv .agv-hora { color: inherit; }
.bs.bs[data-cp-botao]:not([data-cp-botao="cheio"]) .agv .agv-horas { gap: .75rem; }
.bs.bs[data-cp-botao]:not([data-cp-botao="cheio"]) .agv .agv-hora + .agv-hora { margin-left: 0; }
.bs.bs[data-cp-botao="contorno"] .agv .agv-hora { transform: skewX(-11deg); }
${ACABAMENTO}`,
  lateral: `${CSS_AGENDA_A_VISTA}
.bs .agv .agv-titulo { font-family: var(--d-display); font-weight: 400; font-size: 1.7rem; }
.bs .agv .agv-dias { gap: 0; }
.bs .agv .agv-dia { padding-block: .8rem; border-top: 1px solid color-mix(in srgb, currentColor 45%, transparent); }
.bs .agv .agv-dia:last-child { border-bottom: 1px solid color-mix(in srgb, currentColor 45%, transparent); }
.bs .agv .agv-quando b { font-family: var(--d-display); font-weight: 400; font-size: 1.4rem; }
.bs .agv .agv-hora { border-radius: 0; border-width: 1px; font-size: 1.15rem; }
${ACABAMENTO}`,
  pedido: `${CSS_AGENDA_A_VISTA}
.bs .agv { --agv-raio: var(--r); }
.bs .agv .agv-titulo { font-weight: 800; font-size: 1.25rem; }
.bs .agv .agv-dias { gap: .5rem; }
.bs .agv .agv-dia { padding: .5rem .5rem .5rem .9rem; border-radius: var(--r); background: ${cheia}; }
.bs .agv .agv-quando b { font-weight: 800; font-size: 1.1rem; }
.bs .agv .agv-hora { font-weight: 800; border-radius: max(0px, calc(var(--r) - .15rem)); }
${ACABAMENTO}`,
};
