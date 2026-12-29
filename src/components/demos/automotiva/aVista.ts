import { CSS_AGENDA_A_VISTA, emColunas } from "../AgendaAVista";

/**
 * Os próximos horários da automotiva. O desenho é da ARTE (farol, prancha,
 * faixa, gota) e a cor sai da tinta do bloco: o contato muda de fundo conforme
 * o formato, e nada aqui depende de qual. Canto e botão são os da composição.
 * A luz fica na beirada do botão: atrás do número ela comeria o contraste quando
 * a cor do site é um meio-tom.
 */
const arte = (id: string) => `.ea[data-ea-arte="${id}"]`;
const luz = "color-mix(in srgb, currentColor 14%, transparent)";

export const AUTOMOTIVA_A_VISTA = `${CSS_AGENDA_A_VISTA}${emColunas(arte("prancha"))}${emColunas(arte("gota"))}
.ea .agv { margin-top: 32px; }
.ea .agv .agv-titulo, .ea .agv .agv-quando b { font-family: var(--d-display); font-weight: inherit; }
.ea .agv .agv-titulo { font-size: 23px; }
.ea .agv .agv-quando b { font-size: 19px; }
.ea[data-ea-contato="carimbo"] .agv { box-sizing: border-box; margin-block: 4px 24px; padding-inline: 20px; }
@media (min-width: 900px) { .ea[data-ea-contato="carimbo"] .agv { padding-inline: 28px; } }
.ea [data-cp-eixo="centro"] .agv { margin-inline: auto; }

${arte("farol")} .agv .agv-dia { padding-top: 12px; background: linear-gradient(90deg, currentColor, transparent 85%) top / 100% 1px no-repeat; }
${arte("farol")} .agv .agv-hora { border: 0; border-bottom: 2px solid currentColor; background: radial-gradient(ellipse at 50% 120%, color-mix(in srgb, currentColor 34%, transparent), transparent 46%); }
${arte("farol")} .agv .agv-hora:is(:hover, :active) { background: radial-gradient(ellipse at 50% 110%, color-mix(in srgb, currentColor 44%, transparent), transparent 72%); }

${arte("prancha")} .agv .agv-dias { gap: 0; border: 1px solid currentColor; }
${arte("prancha")} .agv .agv-dia, ${arte("prancha")} .agv .agv-horas { gap: 0; }
${arte("prancha")} .agv .agv-dia + .agv-dia { border-left: 1px solid currentColor; }
${arte("prancha")} .agv .agv-quando { padding: 10px 12px; }
${arte("prancha")} .agv .agv-hora { justify-content: flex-start; min-height: 54px; padding-inline: 12px; border: 0; border-top: 1px solid currentColor; border-radius: 0; font: 600 23px/1.1 var(--d-display); }
${arte("prancha")} .agv .agv-hora:focus-visible { outline-offset: -5px; }

${arte("faixa")} .agv .agv-dia { grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); }
${arte("faixa")} .agv .agv-quando b { font-size: 17px; }
${arte("faixa")} .agv .agv-horas { gap: 14px; padding-inline: 8px; }
${arte("faixa")} .agv .agv-hora { border: 0; transform: skewX(-16deg); background: linear-gradient(90deg, currentColor 0 6px, transparent 6px 10px, ${luz} 10px); font-weight: 800; }
${arte("faixa")} .agv .agv-hora:is(:hover, :active) { background: linear-gradient(90deg, currentColor 0 12px, transparent 12px 16px, color-mix(in srgb, currentColor 36%, transparent) 16px); }

${arte("gota")} .agv { margin-inline: auto; text-align: center; justify-items: center; }
${arte("gota")} .agv .agv-dias { width: 100%; }
${arte("gota")} .agv .agv-hora { border: 1px solid color-mix(in srgb, currentColor 55%, transparent); border-radius: 999px; background: radial-gradient(75% 40% at 50% 0%, color-mix(in srgb, currentColor 24%, transparent), transparent); font-weight: 600; }
${arte("gota")} .agv :is(.agv-mais, .agv-todos) { justify-self: center; }
${arte("gota")} .agv .agv-todos { padding-inline: 28px; }

.ea[data-cp-canto] .agv .agv-hora { border-radius: var(--cp-raio-botao); }
${arte("prancha")}[data-cp-canto] .agv .agv-hora { border-radius: 0; }
.ea.ea[data-cp-botao="contorno"] .agv .agv-hora { border: 3px solid currentColor; background: none; }
.ea.ea[data-cp-botao="sublinhado"] .agv .agv-hora { border: 0; border-bottom: 5px solid currentColor; border-radius: 0; background: none; }
.ea.ea[data-cp-botao]:not([data-ea-arte="prancha"]) .agv .agv-dias { border: 0; }
.ea.ea[data-cp-botao][data-ea-arte="prancha"] .agv .agv-dias { gap: 8px; border: 0; }
.ea.ea[data-cp-botao][data-ea-arte="prancha"] .agv .agv-horas { gap: 8px; }
.ea.ea[data-cp-botao][data-ea-arte="prancha"] .agv .agv-dia { border: 0; }
.ea.ea[data-cp-botao][data-ea-arte="prancha"] .agv .agv-quando { padding-inline: 0; }
.ea.ea[data-cp-botao] .agv .agv-hora:is(:hover, :active) { background: ${luz}; }
`;
