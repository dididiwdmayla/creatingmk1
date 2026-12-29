import { CSS_AGENDA_A_VISTA, emColunas } from "../AgendaAVista";

/**
 * Os próximos horários da Pigmento Vivo, conforme o formato de `agendar`: gota
 * de tinta, canhoto do talão, placa sobre a diagonal e selo no cartão postal.
 * A tinta é a do campo, e o canto e o botão são os da composição.
 *
 * O título encosta na lista: sem ela, os 3rem dele separavam do botão.
 */
const em = (formato: string) => `.pv[data-pv-agendar="${formato}"]`;
const SELO =
  "linear-gradient(#000 0 0) center / calc(100% - 10px) calc(100% - 10px) no-repeat, radial-gradient(circle, transparent 2.6px, #000 3.1px) -5px -5px / 10px 10px round";

export const PIGMENTO_A_VISTA = `${CSS_AGENDA_A_VISTA}${emColunas(em("diagonal"))}
.pv .agv { --cp-agv: var(--cp-tinta, var(--pv-campo-texto)); max-width: 34rem; margin: 0 0 2.25rem; color: var(--cp-agv); }
.pv .pv-agendar-titulo:has(+ .agv) { margin-bottom: 1.75rem; }
.pv .agv .agv-titulo { font-family: var(--d-display); font-size: 1.35rem; font-weight: inherit; }
.pv .agv .agv-hora { font-size: 1.0625rem; }

${em("gota")} .agv { --agv-raio: 58% 42% 55% 45% / 62% 48% 52% 38%; }
${em("gota")} .agv .agv-titulo { text-align: center; }
${em("gota")} .agv .agv-hora { min-height: 3.4rem; border: 0; background: color-mix(in srgb, currentColor 20%, transparent); }
${em("gota")} .agv .agv-hora:nth-child(even) { --agv-raio: 44% 56% 42% 58% / 46% 58% 42% 54%; }
${em("gota")} .agv .agv-hora:is(:hover, :active) { background: color-mix(in srgb, currentColor 34%, transparent); }

${em("talao")} .agv .agv-dias { gap: 0; }
${em("talao")} .agv .agv-dia { grid-template-columns: minmax(0, 1fr); gap: .4rem; padding-block: .8rem; border-top: 2px dashed color-mix(in srgb, currentColor 70%, transparent); }
${em("talao")} .agv .agv-quando { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 .5rem; }
${em("talao")} .agv .agv-hora { --agv-raio: 0px; border: 1px dashed currentColor; }

${em("diagonal")} .agv .agv-dia { padding: .8rem .6rem .6rem; background: var(--d-bg); color: var(--d-text); }
${em("diagonal")} .agv .agv-hora { --agv-raio: 0px; border: 0; background: color-mix(in srgb, currentColor 14%, transparent); font-weight: 800; }
${em("diagonal")} .agv .agv-hora:is(:hover, :active) { background: color-mix(in srgb, currentColor 26%, transparent); }

${em("postal")} .agv { --cp-agv: var(--d-text); }
${em("postal")} .agv .agv-dia { padding-top: .75rem; border-top: 1px solid color-mix(in srgb, currentColor 42%, transparent); }
${em("postal")} .agv .agv-hora { min-height: 3.5rem; border: 0; border-radius: 0; background: var(--d-text); color: var(--d-bg-elev); -webkit-mask: ${SELO}; mask: ${SELO}; }
${em("postal")} .agv .agv-hora:is(:hover, :active) { background: var(--d-accent); color: var(--d-accent-ink); }
${em("postal")} .agv .agv-hora:focus-visible { outline-color: var(--d-bg-elev); outline-offset: -8px; }

.pv[data-cp-canto] .agv .agv-hora:nth-child(n) { border-radius: var(--cp-raio-botao); }
.pv[data-cp-canto] .agv .agv-dia { border-radius: 0; }
.pv.pv[data-cp-botao="contorno"] .agv .agv-hora { border: 2px solid currentColor; background: transparent; color: inherit; -webkit-mask: none; mask: none; }
.pv.pv[data-cp-botao="sublinhado"] .agv .agv-hora:nth-child(n) { border: 0; border-bottom: 4px solid currentColor; border-radius: 0; background: transparent; color: inherit; -webkit-mask: none; mask: none; }
.pv.pv[data-cp-botao] .agv .agv-hora:is(:hover, :active) { background: color-mix(in srgb, currentColor 18%, transparent); }

/* Com a lista a seção fica mais alta: a gota abre para nada encostar na
   borda, e as linhas do cartão postal ficam abaixo dos botões. */
@media (max-width: 63.999rem) { ${em("gota")}:not([data-cp-canto]) .pv-agendar-conteudo:has(> .agv) { border-radius: 46% 54% 58% 42% / 22% 26% 20% 24%; } }
${em("postal")} .pv-agendar-conteudo:has(> .agv) { padding-bottom: 6.5rem; }
@media (max-width: 47.999rem) {
  ${em("gota")}:not([data-cp-canto]) .pv-agendar-conteudo:has(> .agv) { border-radius: 46% 54% 58% 42% / 14% 17% 13% 16%; padding-inline: 1.6rem; }
  ${em("talao")} .pv-agendar-conteudo:has(> .agv) { padding-right: 1.25rem; padding-left: 4.5rem; }
  ${em("postal")} .pv-agendar-conteudo:has(> .agv) { padding-inline: 1.5rem; }
}
`;
