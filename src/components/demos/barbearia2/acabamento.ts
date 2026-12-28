import type { Barbearia2Composicao } from "@/lib/demos/types";

/**
 * O acabamento da `barbearia2-sul` (ver ./formatos.ts), escrito na matéria de
 * cada personalidade: junta de azulejo na `parede`, corte na `risca`, placa de
 * preço na `lateral`, papel de pedido na `pedido`. Só entra na página com
 * composição (`data-cp`).
 *
 * `&` é a raiz com aquele valor; o `.bs` dobrado põe o acabamento acima de
 * qualquer formato, que é o que o faz valer da abertura ao rodapé.
 */
const valor = (eixo: string, id: string, css: string) => css.replaceAll("&", `.bs.bs[data-cp][data-cp-${eixo}="${id}"]`);

/** Seções de fundo cheio, em que a marca do rótulo usa a tinta da própria seção. */
const CHEIAS = `:is(.bs-manifesto, .bs-agendamento, .bs-contato)`;

const COMUM = `
.bs[data-cp] .bs-dados a { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; margin-block: -10px; }
.bs[data-cp-rotulo] main { counter-reset: bs-secao; }
.bs[data-cp-rotulo] .bs-secao { counter-increment: bs-secao; }
.bs[data-cp-botao="sublinhado"] .bs-botao::after { content: "→" / ""; margin-left: auto; padding-left: .6em; }
`;

const PAREDE = `
${valor("divisoria", "fio", `
& { --junta: 3px; }
& :is(.bs-hero, .bs-secao) { background: var(--d-text); }
& :is(.bs-topo, .bs-rodape, .bs-galeria-titulo, .bs-servicos:where(:not([data-bs-f="cartaz"])) .bs-titulo, .bs-ritual .bs-titulo, .bs-barbeiros .bs-titulo, .bs-galeria .bs-lide, .bs-servicos:where(:not([data-bs-f="cartaz"])) .bs-lide, .bs-ritual .bs-lide, .bs-barbeiros .bs-lide) { background: var(--d-bg); }
& .bs-topo { margin-bottom: 0; }
& :is(.bs-servicos, .bs-ritual, .bs-barbeiros) .bs-titulo + .bs-lide { margin-top: calc(-1 * var(--junta)); }
& .bs-barbeiros-lista li:nth-child(n) { border-color: var(--d-text); }
&[data-cp-rotulo="capsula"] :is(.bs-galeria, .bs-servicos, .bs-ritual, .bs-barbeiros) .bs-titulo { background: var(--d-bloco-botao, var(--d-accent)); color: var(--d-bloco-botao-ink, var(--d-accent-ink)); }
&[data-cp-rotulo="capsula"] .bs-galeria-titulo { background: none; }
`)}
${valor("divisoria", "nenhuma", `& { --junta: 0px; }`)}
${valor("rotulo", "numerado", `
& .bs-titulo { position: relative; min-height: 1.2em; padding-left: calc(4.4rem + var(--peca)); }
& .bs-titulo::before { content: counter(bs-secao) / ""; position: absolute; inset: 0 auto 0 0; display: grid; place-items: center; width: 4.4rem; background: var(--d-accent-2); color: var(--d-accent-3); font-size: 2.6rem; }
& .bs-galeria-titulo { padding: 0; }
& .bs-galeria-titulo .bs-titulo { padding-block: calc(var(--peca) * 1.6) var(--peca); }
& ${CHEIAS} .bs-titulo { min-height: 4.4rem; }
& .bs-contato .bs-titulo { padding-block: .4rem; }
& .bs-contato .bs-titulo::before, & .bs-servicos[data-bs-f="cartaz"] .bs-titulo::before { background: var(--d-bloco-botao, var(--d-accent)); color: var(--d-bloco-botao-ink, var(--d-accent-ink)); }
& .bs-servicos[data-bs-f="cartaz"] .bs-titulo { padding-block: .7rem; margin-bottom: var(--peca); }
@media (min-width: 720px) { & .bs-titulo { padding-left: calc(6rem + var(--peca)); } & .bs-titulo::before { width: 6rem; font-size: 3.6rem; } }`)}
${valor("rotulo", "capsula", `
& .bs-secao:where(:not(.bs-manifesto)) .bs-titulo { width: fit-content; max-width: 100%; padding: .5em var(--peca) .55em; background: var(--d-accent-2); color: var(--d-accent-3); font-size: clamp(1.7rem, 7.4vw, 3rem); line-height: 1.1; }
& .bs-galeria-titulo { padding: calc(var(--peca) * 1.6) 0 0; }
& .bs-galeria-titulo:has(.bs-lide) { padding-bottom: 0; }
& :is(.bs-servicos, .bs-ritual, .bs-barbeiros) .bs-titulo { margin-top: calc(var(--peca) * 1.6); }
& .bs-secao .bs-titulo + .bs-lide { padding-top: var(--peca); }
& .bs-agendamento .bs-titulo { margin-left: calc(-1 * var(--peca)); }
& .bs-agendamento[data-bs-f="botao"] .bs-titulo { margin: 0; }
& .bs-contato .bs-titulo { margin-left: calc(-1 * var(--peca)); background: var(--d-bloco-botao, var(--d-accent)); color: var(--d-bloco-botao-ink, var(--d-accent-ink)); }
& .bs-contato[data-bs-f="pecas"] .bs-titulo { width: auto; margin: 0; }
& .bs-servicos[data-bs-f="cartaz"] .bs-titulo { margin: 0 0 var(--peca) calc(-1 * var(--peca)); background: var(--d-bloco-botao, var(--d-accent)); color: var(--d-bloco-botao-ink, var(--d-accent-ink)); }`)}
${valor("rotulo", "traco", `
& .bs-titulo { border-left: clamp(1.1rem, 5vw, 2.2rem) solid var(--d-accent); }
& ${CHEIAS} .bs-titulo { padding-left: var(--peca); }
& .bs-manifesto .bs-titulo { border-color: currentColor; }
& :is(.bs-contato, .bs-servicos[data-bs-f="cartaz"]) .bs-titulo { border-color: var(--d-bloco-botao, var(--d-accent)); }
& .bs-servicos[data-bs-f="cartaz"] .bs-titulo { margin-bottom: var(--peca); padding: 0 0 0 var(--peca); }
& .bs-galeria-titulo { padding-left: 0; }
& .bs-galeria-titulo .bs-titulo { padding-left: var(--peca); }
& .bs-manifesto[data-bs-f="recado"] .bs-caixa { border-left: 0; }
& .bs-manifesto[data-bs-f="recado"] .bs-titulo { border-color: var(--d-accent); }`)}
${valor("botao", "contorno", `
& .bs-botao { background: none; color: inherit; box-shadow: inset 0 0 0 5px currentColor; }
& :is(.bs-hero, .bs-agendamento[data-bs-f="botao"], .bs-contato[data-bs-f="pecas"]) .bs-botao { background: var(--d-bg-elev); color: var(--d-text); }`)}
${valor("botao", "sublinhado", `
& .bs-botao { justify-content: flex-start; padding-inline: 0; border-bottom: 7px solid currentColor; background: none; color: inherit; font-family: var(--d-display); font-weight: 400; font-size: 1.7rem; text-align: left; }
& .bs-hero .bs-botao, & .bs-agendamento[data-bs-f="botao"] .bs-botao { padding-inline: var(--peca); background: var(--d-bg-elev); color: var(--d-text); }
& .bs-agendamento[data-bs-f="botao"] .bs-botao { font-size: clamp(2.4rem, 11.5vw, 6rem); }
& .bs-contato[data-bs-f="pecas"] .bs-botao { padding-inline: var(--peca); background: var(--d-bg-elev); }
& .bs-contato .bs-botao { flex: 1 1 14rem; }`)}
${valor("moldura", "fio", `& .bs-quadro { border: clamp(9px, 2.6vw, 18px) solid var(--d-bg-elev); }`)}
`;

const RISCA = `
.bs[data-cp-divisoria] .bs-secao::before { position: absolute; z-index: 1; inset: 0 0 auto; height: calc(var(--d) + 14px); background: currentColor; pointer-events: none; }
${valor("divisoria", "fio", `& .bs-secao::before { content: ""; clip-path: polygon(0 var(--d), 100% 0, 100% 5px, 0 calc(var(--d) + 5px)); }`)}
${valor("divisoria", "traco", `& .bs-secao::before { content: ""; clip-path: polygon(0 var(--d), 38% calc(var(--d) * .62), 38% calc(var(--d) * .62 + 14px), 0 calc(var(--d) + 14px)); }`)}
${valor("divisoria", "faixa", `& [data-cp-faixa] .bs-secao { --fundo-s: var(--d-bg-alt); --tinta-s: var(--d-text); --placa: var(--d-bg); }`)}
${valor("rotulo", "numerado", `
& .bs-titulo::before { content: counter(bs-secao) / ""; display: grid; place-items: center; width: 1.9em; height: 1.35em; margin-bottom: .3em; background: var(--tinta-s, var(--d-text)); color: var(--fundo-s, var(--d-bg)); clip-path: polygon(22% 0, 100% 0, 78% 100%, 0 100%); font-size: .8em; line-height: 1; }
& [data-cp-eixo="centro"] .bs-titulo::before, & [data-bs-centro] .bs-titulo::before { margin-inline: auto; }
& [data-cp-eixo="direita"] .bs-titulo::before { margin-left: auto; }`)}
${valor("rotulo", "capsula", `
& .bs-secao:where(:not(.bs-manifesto)) .bs-titulo { width: fit-content; max-width: 100%; margin-left: -.5rem; padding: .5em 1.15em .55em 1em; background: var(--tinta-s, var(--d-text)); color: var(--fundo-s, var(--d-bg)); clip-path: polygon(.55em 0, 100% 0, calc(100% - .55em) 100%, 0 100%); font-size: clamp(1.5rem, 6.6vw, 2.8rem); line-height: 1.05; }
& :is([data-cp-eixo="centro"], [data-bs-centro]) .bs-titulo { margin-inline: auto; }`)}
${valor("rotulo", "traco", `
& .bs-titulo::before { content: ""; display: block; width: 1.6em; height: .3em; margin-bottom: .32em; background: currentColor; clip-path: polygon(.08em 0, 100% 0, calc(100% - .08em) 100%, 0 100%); }
& :is([data-cp-eixo="centro"], [data-bs-centro]) .bs-titulo::before { margin-inline: auto; }
& [data-cp-eixo="direita"] .bs-titulo::before { margin-left: auto; }`)}
${valor("botao", "contorno", `
& .bs-botao { position: relative; background: none; color: inherit; clip-path: none; }
& .bs-botao::before { content: ""; position: absolute; inset: 0; border: 4px solid currentColor; transform: skewX(-11deg); }
& .bs-agendamento[data-bs-f="botao"] .bs-botao::before { inset: 1rem -3rem; transform: skewY(var(--ang)); }`)}
${valor("botao", "sublinhado", `
& .bs-botao { justify-content: flex-start; padding: .5rem 0 .45rem; border-bottom: 6px solid currentColor; background: none; color: inherit; clip-path: none; font-family: var(--d-display); font-size: 1.5rem; font-weight: 900; font-style: italic; letter-spacing: -.02em; text-align: left; }
& .bs-agendamento[data-bs-f="botao"] .bs-botao { width: 100%; margin-inline: 0; min-height: 5rem; font-size: clamp(2rem, 9vw, 5rem); }`)}
`;

const LATERAL = `
.bs[data-cp-divisoria] .bs-secao { border-top: 0; }
${valor("divisoria", "fio", `& .bs-secao { border-top: 3px solid var(--d-text); }`)}
${valor("divisoria", "traco", `
& [data-cp-eixo]:not([data-d-secao="hero"]) .bs-secao::before { content: ""; position: absolute; z-index: 1; left: var(--ar); top: 0; width: 6.5rem; height: 12px; background: var(--d-accent-2); }
& [data-cp-eixo="centro"] .bs-secao::before { left: calc(50% - 3.25rem); }
& :is([data-cp-fundo="cor"], [data-d-secao="contato"]) .bs-secao::before { display: none; }`)}
${valor("divisoria", "faixa", `& [data-cp-faixa] .bs-secao { background: var(--d-bg-alt); }`)}
${valor("rotulo", "numerado", `
& .bs-titulo::before { content: counter(bs-secao) / ""; display: block; width: 100%; margin-bottom: .45em; padding-top: .28em; border-top: 5px solid currentColor; font-size: .72em; line-height: 1; }`)}
${valor("rotulo", "capsula", `
& .bs-secao:where(:not(.bs-manifesto)) .bs-titulo { width: fit-content; max-width: 100%; padding: .22em .5em .3em; background: var(--d-accent-2); color: var(--d-accent-3); font-size: clamp(1.7rem, 7vw, 3.2rem); }
& [data-cp-eixo="centro"] .bs-titulo, & [data-bs-centro] .bs-titulo { margin-inline: auto; }
& .bs-agendamento[data-bs-f="cor"] .bs-titulo { background: var(--d-accent-3); color: var(--d-accent-2); }`)}
${valor("rotulo", "traco", `
& .bs-titulo { padding-left: .5em; border-left: .24em solid var(--d-accent-2); }
& [data-cp-fundo="cor"] .bs-titulo { border-color: currentColor; }
& [data-cp-eixo="centro"] .bs-titulo, & [data-bs-centro] .bs-titulo { padding: .5em 0 0; border-left: 0; }
& .bs-manifesto[data-bs-f="dividido"] .bs-titulo { margin-left: var(--ar); padding-inline: .5em; border-color: var(--d-accent-2); }`)}
${valor("botao", "contorno", `& .bs-botao { border: 3px solid currentColor; background: none; color: inherit; }`)}
${valor("botao", "sublinhado", `
& .bs-botao { justify-content: flex-start; padding-inline: 0; border-bottom: 6px solid var(--d-accent-2); border-radius: 0; background: none; color: inherit; font-family: var(--d-display); font-size: 1.5rem; font-weight: 400; text-align: left; }
& .bs-agendamento[data-bs-f="cor"] .bs-botao { border-color: currentColor; }
@media (max-width: 420px) { & .bs-hero:is([data-bs-f="coluna"], [data-bs-f="espelho"], [data-bs-f="uma-coluna"]) .bs-botao { padding-inline: 0; font-size: 1.22rem; white-space: nowrap; } }`)}
${valor("moldura", "fio", `
& .bs-quadro::after { content: ""; position: absolute; inset: 10px; border: 3px solid var(--d-accent-2); pointer-events: none; }
& .bs-contato .bs-lado::after { height: auto; }`)}
`;

/** Na `pedido`, os blocos escuros: a marca do rótulo inverte. */
const ESCUROS = `:is(.bs-servicos[data-bs-f="escuro"], .bs-agendamento:is([data-bs-f="escuro"], [data-bs-f="cartao"]))`;

const PEDIDO = `
.bs[data-cp] .bs-agendamento { padding-bottom: calc(var(--d-sec-y) * .8); }
.bs[data-cp] :is(.bs-galeria, .bs-manifesto, .bs-contato):not([data-bs-f="escuro"]) { background: none; }
${valor("canto", "reto", `& { --r: 0px; } & :is(.bs-atalhos label::after, .bs-servicos-lista h3::before) { border-radius: 0; }`)}
${valor("canto", "suave", `& { --r: 1rem; }`)}
${valor("canto", "redondo", `& { --r: 2rem; } & :is(.bs-atalhos label::after, .bs-servicos-lista h3::before) { border-radius: 50%; }`)}
${valor("divisoria", "fio", `
& [data-cp-eixo]:not([data-d-secao="hero"])::before { content: ""; display: block; height: 3px; margin-inline: var(--goteira); background: var(--d-text); }`)}
${valor("divisoria", "traco", `
& [data-cp-eixo]:not([data-d-secao="hero"])::before { content: ""; display: block; width: 6rem; height: 12px; margin-inline: max(var(--goteira), calc(50% - 38rem)); border-radius: var(--r); background: var(--d-accent); }`)}
.bs[data-cp-divisoria] :is([data-cp-fundo="alto"], [data-d-secao="manifesto"], :has(.bs-faixa))[data-cp-eixo]::before, .bs[data-cp-divisoria] [data-cp-fundo="alto"] + [data-cp-eixo]::before { display: none !important; }
${valor("divisoria", "faixa", `& [data-cp-faixa] .bs-secao { background: var(--d-bg-alt); }`)}
${valor("rotulo", "numerado", `
& .bs-titulo { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: start; gap: .35em; }
& .bs-titulo::before { content: counter(bs-secao) / ""; display: grid; place-items: center; width: 1.5em; height: 1.5em; margin-top: -.22em; border-radius: var(--r); background: currentColor; font-size: .68em; }
& .bs-titulo::before { background: var(--d-text); color: var(--d-bg-elev); }
& ${ESCUROS} .bs-titulo::before { background: var(--d-bg-elev); color: var(--d-text); }
& .bs-manifesto[data-bs-f="dividido"] .bs-titulo { grid-template-columns: minmax(0, 1fr); }`)}
${valor("rotulo", "capsula", `
& .bs-secao:where(:not(.bs-manifesto)) .bs-titulo { width: fit-content; max-width: 100%; padding: .42em .8em .5em; border-radius: var(--r); background: var(--d-text); color: var(--d-bg-elev); font-size: clamp(1.4rem, 6vw, 2.4rem); }
& ${ESCUROS} .bs-titulo { background: var(--d-bg-elev); color: var(--d-text); }`)}
${valor("rotulo", "traco", `
& .bs-titulo { padding-left: .45em; border-left: .26em solid var(--d-accent); }
& ${ESCUROS} .bs-titulo { border-color: currentColor; }`)}
${valor("botao", "contorno", `& .bs-botao { border: 3px solid currentColor; background: none; color: inherit; }`)}
${valor("botao", "sublinhado", `
& .bs-botao { justify-content: flex-start; min-height: 3.5rem; padding: .4rem 0; border-bottom: 6px solid currentColor; border-radius: 0; background: none; color: inherit; font-size: 1.45rem; font-weight: 900; letter-spacing: -.02em; text-align: left; }`)}
${valor("moldura", "fio", `& .bs-quadro { border: 5px solid var(--d-text); } & .bs-faixa { border-inline: 0; }`)}
`;

export const BARBEARIA2_ACABAMENTO_CSS: Record<Barbearia2Composicao["desenho"], string> = {
  parede: COMUM + PAREDE,
  risca: COMUM + RISCA,
  lateral: COMUM + LATERAL,
  pedido: COMUM + PEDIDO,
};
