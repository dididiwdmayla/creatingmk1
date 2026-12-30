import { CORPO, TOPO_NA_FOTO, abertura, formato, formatos } from "./formato";

/**
 * Os formatos do `couro`: a tira em que se assenta a navalha e o pesponto. A
 * tira muda de lado, deita, estreita ou vira a página inteira; a costura
 * nunca sai. Onde o nome não está nela, ele é letreiro pintado na parede.
 */
const EM_PE = "var(--grao), linear-gradient(90deg, #101113, var(--couro) 9%, #3b3e44 44%, #26282c 90%, #0d0e10)";
const DEITADA = "var(--grao), linear-gradient(#101113, var(--couro) 9%, #3b3e44 42%, #26282c 89%, #0d0e10)";
const PANO = "var(--grao), linear-gradient(100deg, #1f2023, var(--couro) 20%, #33363b 60%, #232528)";
const COSTURA = "outline: 2px dashed var(--linha); outline-offset: -.5rem;";

/** O nome pintado na parede, deitado, fora da tira. */
const NOME_NA_PAREDE = `
& .bb-peca { container-type: inline-size; position: relative; grid-row: auto; height: auto; margin: 0 var(--goteira); padding: 0; filter: none; }
& .bb-peca::before, & .bb-peca::after { display: none; }
& .bb-nome { position: relative; inset: auto; display: block; writing-mode: horizontal-tb; transform: none; overflow: visible; font-size: ${CORPO}; line-height: .96; color: inherit; text-shadow: none; }
& .bb-nome::after { display: none; }
& .bb-linha { width: fit-content; height: auto; }`;

/** O nome em pé na tira, em qualquer largura de tela. */
const NOME_EM_PE = `
& .bb-peca { container-type: size; z-index: 1; margin: 0; padding: 0; }
& .bb-peca::before { inset: 0; border-radius: 0 0 var(--ponta) var(--ponta); background: radial-gradient(circle at 50% calc(100% - 2.3rem), var(--d-bg) .5rem, #b9b4aa .55rem .8rem, transparent .85rem), ${EM_PE}; }
& .bb-peca::after { inset: 0 .55rem .7rem; border-width: 0 2px 2px; border-radius: 0 0 var(--ponta) var(--ponta); }
& .bb-nome { inset: 3.6rem 0 4rem; writing-mode: vertical-rl; transform: rotate(180deg); font-size: min(calc(var(--base) * var(--d-hero-escala)), calc((100cqh - 8.2rem) / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); }
& .bb-linha { width: auto; height: fit-content; }`;

const NOVAS = ["foto-inteira", "foto-antes", "retrato", "atravessa", "cheio", "rodape"] as const;

export const COURO_FORMATOS_CSS = [
  abertura([...NOVAS, "espelho"]),
  `.bb[data-cp] { --ponta: 3rem; --foto-r: 0px; --foto-m: 0px; }`,
  formatos("hero", NOVAS, `
& { grid-template: none; grid-template-columns: minmax(0, 1fr); gap: 0; height: auto; min-height: max(40rem, min(100svh, 58rem)); padding: 0 0 var(--pe); }
& > .bb-quadro { height: auto; max-height: none; min-height: 0; border-radius: var(--foto-r); }
& > .bb-quadro img { position: absolute; inset: 0; }
& .bb-hero-texto { align-content: start; gap: .7rem; padding: 1rem var(--goteira) 0; }
& .bb-acoes .bb-botao { width: auto; padding-inline: 1.4rem; }
& .bb-slogan { font-size: clamp(1.45rem, 6.4vw, 2.4rem); }`),

  /* A tira em pé, estreita, por cima de uma foto de ponta a ponta. */
  formato("hero", "foto-inteira", `
${TOPO_NA_FOTO}${NOME_EM_PE}
& { grid-template-rows: minmax(18rem, 1fr) auto; }
& > .bb-quadro { grid-area: 1 / 1; margin: 0 var(--foto-m); }
& .bb-peca { grid-area: 1 / 1; width: calc(2.4rem + var(--linhas) * 2.1rem); height: calc(100% - 1.5rem); margin-left: var(--goteira); }
& .bb-hero-texto { grid-row: 2; }
@media (min-width: 64rem) {
  & { grid-template: minmax(0, 1fr) / minmax(0, 1fr) 60%; padding: 0; }
  & > .bb-quadro { grid-area: 1 / 2; height: 100%; }
  & .bb-peca { grid-area: 1 / 2; width: calc(4rem + var(--linhas) * 4.4rem); height: 92%; margin-left: -3rem; }
  & .bb-hero-texto { grid-area: 1 / 1; align-content: center; gap: 1.2rem; padding: 5rem 5rem 3rem var(--goteira); }
}`),
  /* Foto larga no alto; a tira é só o cinto que a prende, e o nome vai para a parede. */
  formato("hero", "foto-antes", `
${TOPO_NA_FOTO}${NOME_NA_PAREDE}
& { grid-template-rows: minmax(12rem, 1fr) auto auto auto; }
& > .bb-quadro { grid-area: 1 / 1; margin: 0 var(--foto-m); }
&::before { content: ""; grid-area: 2 / 1; z-index: 1; width: 82%; height: 2.7rem; margin-top: -1.35rem; border-radius: 0 var(--ponta) var(--ponta) 0; background: radial-gradient(circle at calc(100% - 1.6rem) 50%, var(--d-bg) .35rem, #b9b4aa .4rem .6rem, transparent .65rem), linear-gradient(90deg, var(--linha) 0 .5rem, transparent 0 .9rem) 0 .35rem / .9rem 2px repeat-x, linear-gradient(90deg, var(--linha) 0 .5rem, transparent 0 .9rem) 0 calc(100% - .35rem) / .9rem 2px repeat-x, ${DEITADA}; box-shadow: 0 .5rem .8rem rgb(94 32 30 / .4); }
& .bb-peca { grid-row: 3; margin-top: 1rem; }
& .bb-nome { --base: min(5.4rem, 15svh / var(--linhas)); }
& .bb-hero-texto { grid-row: 4; padding-top: .7rem; }
@media (min-width: 64rem) {
  & { grid-template: minmax(20rem, 1fr) auto auto / 1.3fr 1fr; }
  & > .bb-quadro { grid-area: 1 / 1 / 2 / 3; }
  &::before { grid-area: 2 / 1 / 3 / 3; width: 88%; height: 4rem; margin-top: -2rem; }
  & .bb-peca { grid-area: 3 / 1; align-self: center; margin-top: 2rem; }
  & .bb-nome { --base: min(8rem, 24svh / var(--linhas)); }
  & .bb-hero-texto { grid-area: 3 / 2; gap: 1rem; padding: 2rem var(--goteira) 0 2rem; }
}`),
  /* O nome de fora a fora na parede; embaixo, a foto em pé vai até o pé da tela, com a tira estreita na beira. */
  formato("hero", "retrato", `
${NOME_NA_PAREDE}
& { grid-template: auto minmax(24rem, 1fr) / minmax(0, 1fr) 50%; padding: 4.4rem 0 0; }
& .bb-peca { grid-area: 1 / 1 / 2 / 3; margin-bottom: 1.1rem; }
& .bb-nome { --base: min(5.6rem, 16svh / var(--linhas)); }
& > .bb-quadro { grid-area: 2 / 2; margin: 0 var(--foto-m) var(--foto-m) 0; }
&::before { content: ""; grid-area: 2 / 2; z-index: 1; justify-self: start; width: 1.9rem; height: 72%; margin-left: -.95rem; border-radius: 0 0 var(--ponta) var(--ponta); background: radial-gradient(circle at 50% calc(100% - 1.3rem), var(--d-bg) .28rem, #b9b4aa .32rem .5rem, transparent .55rem), ${EM_PE}; box-shadow: .2rem .5rem .8rem rgb(94 32 30 / .45); }
& .bb-hero-texto { grid-area: 2 / 1; gap: .8rem; padding: 0 1.4rem 1.5rem var(--goteira); }
@media (max-width: 63.99rem) { & .bb-acoes, & .bb-acoes > * { width: 100%; max-width: none; } & .bb-acoes .bb-botao { padding-inline: .5rem; } & .bb-slogan { font-size: clamp(1.3rem, 5.6vw, 2.4rem); } & .bb-hero-p { font-size: .95rem; } }
@media (min-width: 64rem) {
  & .bb-menu > summary { padding-inline: 1.1rem; background: var(--d-bg); }
  & { grid-template: auto minmax(0, 1fr) / minmax(0, 1fr) 44%; padding: 0; }
  & .bb-peca { grid-area: 1 / 1; align-self: end; margin: 6rem 4rem 1.5rem var(--goteira); }
  & .bb-nome { --base: min(9rem, 34svh / var(--linhas)); }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; }
  &::before { grid-area: 1 / 2 / 3 / 3; width: 4rem; margin-left: -2rem; }
  & .bb-hero-texto { gap: 1.2rem; max-width: 36rem; padding: 0 4rem 3rem var(--goteira); }
}`),
  /* A tira com o nome atravessa a foto, de parede a parede. */
  formato("hero", "atravessa", `
${TOPO_NA_FOTO}
& { grid-template-rows: minmax(19rem, 1fr) auto; overflow: hidden; }
& > .bb-quadro { grid-area: 1 / 1; margin: 0 var(--foto-m) 2.4rem; }
& .bb-peca { container-type: inline-size; position: relative; z-index: 1; grid-area: 1 / 1; align-self: end; height: auto; margin: 0 -1rem; padding: 1.3rem calc(var(--goteira) + 1rem) 1.2rem; transform: rotate(-3deg); }
& .bb-peca::before { inset: 0; border-radius: 0; background: ${DEITADA}; }
& .bb-peca::after { inset: .5rem 0; border-width: 2px 0; border-radius: 0; }
& .bb-nome { --base: min(5rem, 14svh / var(--linhas)); position: relative; inset: auto; display: block; writing-mode: horizontal-tb; transform: none; font-size: ${CORPO}; line-height: 1; }
& .bb-linha { width: fit-content; height: auto; }
& .bb-hero-texto { grid-row: 2; padding-top: 1.6rem; }
@media (min-width: 64rem) {
  & { grid-template-rows: minmax(26rem, 1fr) auto; }
  & .bb-peca { padding-block: 1.8rem 1.6rem; }
  & .bb-nome { --base: min(8rem, 22svh / var(--linhas)); }
  & .bb-peca { transform: rotate(-1.6deg); }
  & .bb-hero-texto { grid-template-columns: 1.2fr 1fr auto; align-items: center; gap: .6rem 3rem; max-width: none; padding: 2.4rem 13rem 0 var(--goteira); }
}`),
  /* A tira pendurada do outro lado: o botão de WhatsApp cai em cima da ponta dela. */
  formato("hero", "espelho", `
@media (max-width: 63.99rem) {
  & { grid-template: minmax(8rem, 1fr) auto / minmax(0, 1fr) 50%; padding: 4.25rem 0 1.75rem var(--goteira); }
  .bb.bb[data-cp][data-bb-porte="medio"] .bb-hero[data-bb-f="espelho"] { grid-template-columns: minmax(0, 1fr) 42%; }
  & .bb-peca { grid-area: 1 / 2 / 3 / 3; margin-bottom: 1rem; }
  & > .bb-quadro { grid-area: 1 / 1; height: 100%; max-height: min(50svh, 28rem); }
  & .bb-hero-texto { grid-area: 2 / 1; }
  & .bb-topo { justify-content: flex-start; }
  & .bb-menu { margin-left: 0; }
  & .bb-menu nav { right: auto; left: 0; }
  & .bb-acoes > * { width: 100%; max-width: none; }
}
@media (min-width: 64rem) {
  & { grid-template-columns: 46% 1fr; }
  & > .bb-quadro { grid-area: 1 / 1; margin-left: calc(-1 * var(--goteira)); margin-top: -5.5rem; height: calc(100% + 10.5rem); }
  & .bb-topo-cidade { padding: .5rem 1rem; background: var(--d-bg); }
  & .bb-hero-texto { grid-area: 1 / 2; }
  & .bb-peca { margin: 0 calc(-1 * var(--goteira)) 0 5vw; }
  & .bb-peca::before { border-radius: 8.5rem 0 0 8.5rem; background: radial-gradient(circle at 5rem 50%, var(--d-bg) 1rem, #b9b4aa 1.1rem 1.5rem, transparent 1.56rem), ${DEITADA}; }
  & .bb-peca::after { inset: .8rem 0 .8rem 1.1rem; border-width: 2px 0 2px 2px; border-radius: 7.7rem 0 0 7.7rem; }
  & .bb-nome { inset: 0 var(--goteira) 0 9rem; }
}`),
  /* A página inteira de couro, com o nome estampado e a costura em volta. */
  formato("hero", "cheio", `
${NOME_NA_PAREDE}
& { grid-template-rows: auto minmax(10rem, 1fr) auto; padding-top: 5.2rem; background: ${PANO}; color: var(--estampa); }
&::after { content: ""; position: absolute; z-index: 1; inset: .7rem; border: 3px dashed var(--linha); border-radius: var(--foto-r); pointer-events: none; }
& .bb-topo { inset-inline: var(--goteira) 1.6rem; top: .6rem; }
& .bb-peca { grid-row: 1; }
& .bb-nome { --base: min(7rem, 21svh / var(--linhas)); color: var(--estampa); text-shadow: 0 0 1px rgb(0 0 0 / .8), .02em .02em 0 rgb(0 0 0 / .45); }
& > .bb-quadro { grid-row: 2; margin: 1.2rem 0 0 var(--goteira); border-radius: var(--foto-r) 0 0 var(--foto-r); }
& .bb-hero-texto { grid-row: 3; }
& :is(.bb-hero-p, .bb-apoio) { color: inherit; }
& .bb-menu nav { color: var(--d-text); }
.bb[data-cp]:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .bb-hero[data-bb-f="cheio"] .bb-botao { background: var(--estampa); color: #1c1d20; }
@media (min-width: 64rem) {
  & { grid-template: minmax(0, 1fr) auto / minmax(0, 1.5fr) 1fr; column-gap: 3rem; padding-top: 6rem; }
  & .bb-peca { grid-area: 1 / 1; align-self: center; }
  & .bb-nome { --base: min(12rem, 44svh / var(--linhas)); }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; margin: 0; }
  & .bb-hero-texto { grid-area: 2 / 1; gap: 1rem; max-width: 40rem; }
}`),
  /* Tudo na parede; no pé, a foto larga presa pelo cinto. */
  formato("hero", "rodape", `
${NOME_NA_PAREDE}
& { grid-template-rows: auto auto minmax(12rem, 1fr); padding: 4.6rem 0 0; }
& .bb-peca { grid-area: 1 / 1; }
& .bb-nome { --base: min(6.4rem, 19svh / var(--linhas)); }
& .bb-hero-texto { grid-area: 2 / 1; padding-bottom: 1.6rem; }
& > .bb-quadro { grid-area: 3 / 1; margin: 0 var(--foto-m) var(--foto-m); }
&::before { content: ""; grid-area: 3 / 1; z-index: 1; align-self: start; justify-self: end; width: 74%; height: 2.2rem; margin-top: -1.1rem; border-radius: var(--ponta) 0 0 var(--ponta); background: linear-gradient(90deg, var(--linha) 0 .5rem, transparent 0 .9rem) 0 .3rem / .9rem 2px repeat-x, linear-gradient(90deg, var(--linha) 0 .5rem, transparent 0 .9rem) 0 calc(100% - .3rem) / .9rem 2px repeat-x, ${DEITADA}; box-shadow: 0 .4rem .7rem rgb(94 32 30 / .4); }
@media (min-width: 64rem) {
  & { grid-template: auto minmax(18rem, 1fr) / 1.4fr 1fr; padding-top: 6rem; }
  & .bb-peca { grid-area: 1 / 1; margin-bottom: 3rem; }
  & .bb-nome { --base: min(9rem, 32svh / var(--linhas)); }
  & .bb-hero-texto { grid-area: 1 / 2; align-content: end; gap: 1rem; padding: 0 var(--goteira) 3rem 1rem; }
  & > .bb-quadro, &::before { grid-area: 2 / 1 / 3 / 3; }
  &::before { height: 3.2rem; margin-top: -1.6rem; }
}`),

  formato("agendamentoRapido", "direto", `
& { padding-top: var(--d-sec-y); }
& .bb-quadro { display: none; }
& .bb-titulo { margin: 0 0 1rem; padding: 0; background: none; color: inherit; transform: none; box-shadow: none; font-size: clamp(2.4rem, 10vw, 4.4rem); }
& .bb-titulo::before { display: none; }
& .bb-rapido-texto { padding: 1.5rem 0 0; border-top: 3px dashed currentColor; }
@media (min-width: 64rem) { & .bb-titulo { padding: 0; font-size: 4rem; } & .bb-rapido-texto { max-width: 46rem; } }`),
  formato("agendamentoRapido", "ao-lado", `
& { padding-block: var(--d-sec-y); }
& .bb-caixa { display: grid; grid-template-columns: 38% minmax(0, 1fr); gap: 1.2rem; }
& .bb-quadro { height: 100%; min-height: 24rem; margin: 0 0 0 calc(-1 * var(--goteira)); border-radius: 0 var(--foto-r) var(--foto-r) 0; }
& .bb-titulo { margin: 0 0 1rem; padding: 0; background: none; color: inherit; transform: none; box-shadow: none; font-size: clamp(1.8rem, 7.4vw, 4rem); }
& .bb-titulo::before { display: none; }
& .bb-opcao { flex-basis: 100%; }
@media (min-width: 64rem) { & .bb-caixa { gap: 4rem; } & .bb-quadro { min-height: 34rem; margin: 0; } & .bb-rapido-texto { align-self: center; } }`),
  formato("agendamentoRapido", "sobre-foto", `
& .bb-caixa { width: 100%; max-width: none; }
& .bb-quadro { height: clamp(26rem, 118vw, 40rem); margin: 0; }
& .bb-rapido-texto { position: relative; z-index: 2; margin: -9rem 1rem 0; padding: 1.8rem 1.5rem; border-radius: var(--foto-r); background: ${PANO}; color: var(--estampa); ${COSTURA} }
& .bb-titulo { margin: 0 0 .8rem; padding: 0; background: none; transform: none; box-shadow: none; font-size: clamp(2rem, 8.4vw, 3.4rem); }
& .bb-titulo::before { display: none; }
& .bb-opcao input:checked + span { border-color: var(--estampa); background: var(--estampa); color: #1c1d20; }
& .bb-botao { background: var(--estampa); color: #1c1d20; }
@media (min-width: 64rem) { & .bb-quadro { height: 40rem; } & .bb-rapido-texto { width: 34rem; margin: -34rem 0 3rem max(var(--goteira), calc((100% - 76rem) / 2)); padding: 2.6rem; } }`),

  formato("filosofia", "blocos", `
& { background: var(--d-bg); }
& .bb-titulo { max-width: 22ch; font-family: var(--d-display); font-size: clamp(1.9rem, 7vw, 3.2rem); font-weight: 400; line-height: 1.08; }
& .bb-filosofia-lista { grid-template-columns: 1fr 1fr; gap: .7rem; margin-inline: -.5rem; }
& .bb-filosofia-lista li { padding: 1.4rem 1.1rem 1.5rem; border-radius: min(var(--foto-r), 1.5rem); background: var(--d-bg-elev); outline: 2px dashed var(--d-text); outline-offset: -.45rem; }
& h3 { font-size: clamp(1.25rem, 5.4vw, 1.9rem); line-height: 1.1; }
& .bb-item-texto { font-size: 1rem; line-height: 1.4; }
@media (min-width: 64rem) { & .bb-filosofia-lista { grid-template-columns: repeat(4, 1fr); gap: 1.2rem; margin-inline: 0; } & .bb-filosofia-lista li { padding: 2rem 1.6rem; } }`),
  formato("filosofia", "gigante", `
& { background: ${PANO}; color: var(--estampa); }
& .bb-filosofia-lista { gap: 2.2rem; }
& .bb-filosofia-lista li:nth-child(even) { text-align: right; }
& .bb-filosofia-lista li:nth-child(even) .bb-item-texto { margin-left: auto; }
& .bb-filosofia-lista li + li { padding-top: 2.2rem; border-top: 3px dashed var(--linha); }
& h3 { font-size: clamp(3rem, 14.5vw, 7rem); line-height: .92; }
@media (min-width: 64rem) { & .bb-filosofia-lista { grid-template-columns: minmax(0, 1fr); } }`),
  formato("filosofia", "linhas", `
& { background: var(--d-bg); }
& .bb-filosofia-lista { gap: 0; }
& .bb-filosofia-lista li { display: grid; grid-template-columns: 9.5rem minmax(0, 1fr); gap: .3rem 1rem; align-items: baseline; padding: 1.2rem 0; border-top: 2px dashed currentColor; }
& h3 { font-size: 1.45rem; line-height: 1.1; }
& .bb-item-texto { margin: 0; }
@media (max-width: 23.99rem) { & .bb-filosofia-lista li { grid-template-columns: 7.6rem minmax(0, 1fr); } & h3 { font-size: 1.3rem; } }
@media (min-width: 64rem) { & .bb-filosofia-lista { grid-template-columns: minmax(0, 1fr); } & .bb-filosofia-lista li { grid-template-columns: 22rem minmax(0, 1fr); padding: 1.8rem 0; } & h3 { font-size: 2.4rem; } }`),

  formatos("servicos", ["blocos", "tabela", "cartaz", "preco-antes"], `
& { background: var(--d-bg); color: var(--d-text); }
& .bb-quadro { border-radius: 0; }
& .bb-servicos-lista li, & .bb-servicos-lista li:nth-child(even) { margin: 0; border-width: 0; border-radius: 0; text-align: left; }
& .bb-servicos-lista li:nth-child(even) .bb-servico-linha { flex-direction: row; }
@media (min-width: 64rem) { & .bb-caixa { display: grid; grid-template-columns: minmax(0, 1fr); } & .bb-quadro { grid-area: auto; height: 22rem; min-height: 0; margin: 0 0 2.5rem; } }`),
  formato("servicos", "blocos", `
& .bb-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; gap: .7rem; margin-inline: -.6rem; }
& .bb-servicos-lista li, & .bb-servicos-lista li:nth-child(even) { display: grid; align-content: start; padding: 1.2rem 1rem 1.3rem; border-radius: min(var(--foto-r), 1.5rem); background: ${PANO}; color: var(--estampa); ${COSTURA} }
& .bb-servicos-lista li .bb-servico-linha { display: grid; gap: .3rem; }
& h3 { font-size: clamp(1.25rem, 5.2vw, 1.9rem); line-height: 1.08; overflow-wrap: anywhere; }
& .bb-preco { font-size: 1.3rem; }
& .bb-servico-texto { font-size: .95rem; font-weight: 400; }
@media (min-width: 64rem) { & .bb-servicos-lista { grid-template-columns: repeat(3, 1fr); gap: 1.2rem; margin-inline: 0; } & .bb-servicos-lista li, & .bb-servicos-lista li:nth-child(even) { padding: 1.8rem 1.6rem; } }`),
  formato("servicos", "tabela", `
& { padding-top: var(--d-sec-y); }
& .bb-quadro { order: 2; height: 9rem; margin-block: 2rem 0; }
& .bb-servicos-lista li, & .bb-servicos-lista li:nth-child(even) { padding: .95rem 0; border-top: 2px dashed currentColor; }
& .bb-servicos-lista li:last-child { border-bottom: 2px dashed currentColor; }
& .bb-servico-linha { flex-wrap: nowrap; }
& h3 { min-width: 0; font-size: 1.4rem; }
& .bb-preco { flex: none; font-size: 1.3rem; }
& .bb-servico-texto { max-width: 30ch; font-size: 1rem; font-weight: 400; color: var(--d-muted); }
@media (min-width: 64rem) { & .bb-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; column-gap: 4rem; } & .bb-quadro { margin-top: 2.5rem; } }`),
  formato("servicos", "cartaz", `
& { background: repeating-linear-gradient(0deg, rgb(120 90 60 / .1) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgb(120 90 60 / .1) 0 1px, transparent 1px 4px), var(--lona); }
& .bb-servicos-lista li, & .bb-servicos-lista li:nth-child(even) { padding: 1.1rem 0 1.2rem; }
& .bb-servicos-lista li + li { border-top: 3px dashed currentColor; }
& h3 { font-size: clamp(2.5rem, 12vw, 5.4rem); line-height: .95; }
& .bb-preco { font-size: 1.5rem; }
& .bb-servico-texto { font-weight: 400; color: var(--d-muted); }
& .bb-botao { background: var(--d-accent); color: var(--d-accent-ink); }`),
  formato("servicos", "preco-antes", `
& .bb-servicos-lista li, & .bb-servicos-lista li:nth-child(even) { padding: 1rem 0; }
& .bb-servicos-lista li .bb-servico-linha { display: grid; grid-template-columns: 7.4rem minmax(0, 1fr); align-items: center; gap: 1rem; }
& .bb-preco { order: -1; display: grid; place-items: center; min-height: 3.4rem; padding: .4rem .3rem; border-radius: 0 var(--ponta) var(--ponta) 0; margin-left: calc(-1 * var(--goteira)); padding-left: var(--goteira); background: ${DEITADA}; color: var(--estampa); font-size: 1.25rem; white-space: normal; text-align: center; }
& .bb-servico-linha:not(:has(.bb-preco)) h3 { grid-column: 2; }
& h3 { font-size: clamp(1.6rem, 6.8vw, 2.4rem); }
& .bb-servico-texto { margin-left: 8.4rem; font-weight: 400; color: var(--d-muted); }
@media (min-width: 64rem) { & .bb-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; column-gap: 4rem; } & .bb-preco { margin-left: 0; padding-left: .3rem; border-radius: var(--ponta); } }`),

  formato("equipe", "uma-grande", `
& .bb-equipe-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6rem 4px; }
& .bb-equipe-lista li, & .bb-equipe-lista li:last-child { padding: 0; }
& .bb-equipe-lista li:first-child { grid-column: 1 / -1; }
& .bb-equipe-lista li:first-child .bb-quadro { height: clamp(18rem, 84vw, 34rem); }
& .bb-equipe-lista li .bb-quadro { height: clamp(14rem, 62vw, 28rem); }
& .bb-equipe-lista li .bb-equipe-texto { width: auto; max-width: 24rem; margin: -3rem var(--goteira) 0; }
& .bb-equipe-lista li:not(:first-child) .bb-equipe-texto { max-width: none; margin: 0; padding: 1rem .9rem; border-radius: 0; background: none; color: inherit; outline: 0; }
& .bb-equipe-lista li:not(:first-child) h3 { font-size: 1.45rem; }
@media (min-width: 64rem) { & .bb-equipe-lista { grid-template: 1fr 1fr / 1.5fr 1fr; gap: 1.5rem; } & .bb-equipe-lista li:first-child { grid-area: 1 / 1 / 3 / 2; } & .bb-equipe-lista li:first-child .bb-quadro { height: 40rem; } & .bb-equipe-lista li .bb-quadro { height: 15rem; } }`),
  formato("equipe", "alternado", `
& .bb-equipe-lista { display: grid; }
& .bb-equipe-lista li, & .bb-equipe-lista li:last-child { display: grid; grid-template-columns: 1fr 1fr; padding: 0; }
& .bb-equipe-lista li:nth-child(even) .bb-quadro { order: 1; }
& .bb-quadro { height: 100%; min-height: clamp(15rem, 66vw, 30rem); }
& .bb-equipe-lista li .bb-equipe-texto, & .bb-equipe-lista li:nth-child(even) .bb-equipe-texto { display: grid; align-content: center; width: auto; margin: 0; padding: 1.4rem 1.3rem; border-radius: 0; outline-offset: -.6rem; }
& .bb-equipe-lista li:nth-child(even) .bb-equipe-texto { background: var(--d-bg-elev); color: var(--d-text); outline-color: var(--d-text); }
@media (min-width: 64rem) { & .bb-equipe-lista { grid-template-columns: minmax(0, 1fr); gap: 0; } & .bb-quadro { min-height: 24rem; height: 24rem; } & .bb-equipe-lista li .bb-equipe-texto { padding: 3rem; } & h3 { font-size: 3rem; } }`),
  formato("equipe", "lista", `
& .bb-equipe-lista { display: grid; gap: 1.4rem; margin-inline: var(--goteira); }
& .bb-equipe-lista li, & .bb-equipe-lista li:last-child { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: 1.2rem; align-items: center; padding: 0; }
& .bb-quadro { width: 7rem; height: 7rem; border-radius: 50%; }
& .bb-equipe-lista li .bb-equipe-texto, & .bb-equipe-lista li:nth-child(even) .bb-equipe-texto { width: auto; margin: 0; padding: 0; border-radius: 0; background: none; color: inherit; outline: 0; }
@media (min-width: 64rem) { & .bb-equipe-lista { gap: 2.5rem; margin-inline: 0; } & .bb-quadro { height: 7rem; } }`),

  formato("ritual", "gigante", `
& { background: none; }
& .bb-ritual-frase { font-size: clamp(3rem, 14vw, 7.5rem); line-height: .96; }`),
  formato("ritual", "bloco", `
& { background: ${PANO}; color: var(--estampa); padding-block: calc(var(--d-sec-y) * 1.1); }
& .bb-caixa { padding: 2.4rem 0; border-block: 3px dashed var(--linha); }
& .bb-ritual-sub { padding: 0; border: 0; color: inherit; }`),
  formato("ritual", "discreto", `
& { background: none; }
& .bb-caixa { max-width: 44rem; }
& .bb-ritual-frase { padding-left: 1.4rem; border-left: 4px dashed currentColor; font-size: clamp(1.7rem, 7vw, 2.8rem); line-height: 1.14; }
& .bb-ritual-sub { padding: 0 0 0 calc(1.4rem + 4px); border: 0; }`),

  formato("depoimentos", "cartoes", `
& .bb-depoimentos-lista { gap: 1rem; }
& .bb-depoimentos-lista li { padding: 1.6rem 1.4rem; border-radius: var(--foto-r); background: ${PANO}; color: var(--estampa); ${COSTURA} }
& blockquote { font-size: 1.35rem; }
& .bb-autor { color: inherit; }
@media (min-width: 64rem) { & .bb-depoimentos-lista { grid-template-columns: repeat(2, 1fr); } }`),
  formato("depoimentos", "um-grande", `
& .bb-depoimentos-lista li:first-child blockquote { font-size: clamp(2.1rem, 9vw, 4.4rem); line-height: 1.04; }
& .bb-depoimentos-lista li + li { padding-top: 1.6rem; border-top: 2px dashed currentColor; }
& .bb-depoimentos-lista li + li blockquote { font-size: 1.3rem; }`),
  formato("depoimentos", "bloco", `
& { background: ${PANO}; color: var(--estampa); }
& .bb-depoimentos-lista li + li { padding-top: 1.8rem; border-top: 3px dashed var(--linha); }
& .bb-autor { color: inherit; }
@media (min-width: 64rem) { & blockquote { font-size: 2.2rem; } }`),

  formato("agendamento", "horarios-antes", `
& .bb-caixa { display: flex; flex-direction: column; }
& .bb-passos-lista { order: 3; margin: 2.2rem 0 0; padding: 0; gap: 1rem; }
& .bb-passos-lista::before { display: none; }
& .bb-passos-lista li { grid-template: none; grid-template-columns: 2.6rem minmax(0, 1fr); gap: 1rem; min-height: 0; align-items: start; }
& .bb-passo-numero { width: 2.4rem; height: 2.4rem; margin: 0; background: var(--couro); color: var(--estampa); box-shadow: none; font-size: 1.1rem; align-self: start; }
& h3 { font-size: 1.35rem; }
& .bb-botao { align-self: flex-start; }
& .agv { margin-top: 1.4rem; }
& .bb-titulo + .bb-passos-lista + .bb-botao { margin-top: 1.4rem; }`),
  formato("agendamento", "cartoes", `
& .bb-passos-lista { gap: .7rem; padding: 0; }
& .bb-passos-lista::before { display: none; }
& .bb-passos-lista li { grid-template: none; grid-template-columns: 3.4rem minmax(0, 1fr); gap: 1rem; min-height: 0; padding: 1.4rem 1.3rem; border-radius: var(--foto-r); background: var(--d-bg-elev); outline: 2px dashed var(--d-text); outline-offset: -.45rem; }
& .bb-passo-numero { margin: 0; }
& h3 { font-size: 1.45rem; }
@media (min-width: 64rem) { & .bb-passos-lista li { grid-template-columns: minmax(0, 1fr); align-content: start; padding: 2rem 1.8rem; } }`),
  formato("agendamento", "bloco", `
& { background: ${PANO}; color: var(--estampa); }
& .bb-passos-lista { padding: 0; gap: 0; }
& .bb-passos-lista::before { display: none; }
& .bb-passos-lista li { min-height: 0; padding: 1.2rem 0; border-top: 3px dashed var(--linha); }
& .bb-item-texto { color: inherit; }
& .bb-botao { background: var(--estampa); color: #1c1d20; }
& .agv .agv-dia { background: var(--estampa); color: #1c1d20; }
& .agv .agv-hora { border-color: #1c1d20; background: #fffaf0; }
@media (min-width: 64rem) { & .bb-passos-lista { gap: 2.5rem; } }`),

  formatos("contato", ["foto-antes", "linhas"], `
& .bb-caixa { width: min(100% - 2 * var(--goteira), 76rem); padding: var(--d-sec-y) 0 0; border-radius: 0; background: none; color: inherit; }
& .bb-caixa::after { display: none; }
& .bb-quadro { width: auto; height: 17rem; margin: 0 calc(-1 * var(--goteira)); padding: 0; border: 0; border-radius: 0; }
& .bb-quadro img { border-radius: 0; }
& .bb-botao { background: var(--d-accent); color: var(--d-accent-ink); }`),
  formato("contato", "foto-antes", `
& .bb-caixa { display: flex; flex-direction: column; padding-top: 0; }
& .bb-quadro { order: -1; height: clamp(17rem, 78vw, 34rem); }
& .bb-contato-corpo { position: relative; margin: -4rem 0 0; padding: 2rem 1.6rem; border-radius: var(--foto-r); background: ${PANO}; color: var(--estampa); ${COSTURA} }
& .bb-botao { background: var(--estampa); color: #1c1d20; }
@media (min-width: 64rem) { & .bb-contato-corpo { width: 44rem; margin: -10rem 0 0; padding: 3rem; } }`),
  formato("contato", "linhas", `
& .bb-dados { gap: 0; }
& .bb-dados > div { display: grid; grid-template-columns: 6.6rem minmax(0, 1fr); gap: 1rem; align-items: baseline; padding: 1rem 0; border-top: 2px dashed currentColor; }
& .bb-quadro { height: 11rem; margin-top: 2.4rem; }
@media (min-width: 64rem) { & .bb-dados { grid-template-columns: minmax(0, 1fr); } & .bb-dados > div { grid-template-columns: 14rem minmax(0, 1fr); } & .bb-caixa { display: grid; grid-template-columns: 1.4fr 1fr; gap: 4rem; } & .bb-quadro { height: 100%; min-height: 24rem; margin: 0; } }`),
  /* Nome deitado: o alinhamento volta a ser o de uma linha comum. */
  `
.bb[data-cp][data-bb-alinha="centro"] .bb-hero:is([data-bb-f="foto-antes"], [data-bb-f="retrato"], [data-bb-f="atravessa"], [data-bb-f="cheio"], [data-bb-f="rodape"]) .bb-linha { margin: 0 auto; }
.bb[data-cp][data-bb-alinha="direita"] .bb-hero:is([data-bb-f="foto-antes"], [data-bb-f="retrato"], [data-bb-f="atravessa"], [data-bb-f="cheio"], [data-bb-f="rodape"]) .bb-linha { margin: 0 0 0 auto; }
`,
].join("\n");
