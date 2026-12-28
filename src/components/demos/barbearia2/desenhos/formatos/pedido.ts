import { formato } from "./formato";

/**
 * Os formatos do `pedido`: a página continua um pedido aberto, com caixa de
 * marcar em todo serviço e a barra que soma. Muda o papel em que ele vem.
 */
export const PEDIDO_FORMATOS_CSS = [
  formato("hero", "nome-antes", `
@media (max-width: 999px) {
  & > .bs-nome-caixa { order: 1; margin-top: .3rem; }
  & > .bs-hero-texto { order: 2; }
  & .bs-foto-hero { order: 3; margin: .8rem var(--goteira) 0; border-radius: var(--r); }
}
@media (min-width: 1000px) {
  & { grid-template-columns: 1fr 1.1fr; padding: 0 0 0 var(--goteira); }
  & .bs-topo { padding: 0 var(--goteira) 0 0; }
  & .bs-foto-hero { grid-area: 2 / 2 / 7 / 3; }
  & > .bs-nome-caixa { grid-area: 2 / 1; }
  & > .bs-hero-texto { grid-area: 3 / 1; }
  & > .bs-atalhos { grid-area: 4 / 1; }
  & > .bs-acoes { grid-area: 5 / 1; }
}`),
  formato("hero", "espelho", `
@media (max-width: 999px) {
  & { display: grid; grid-template: auto minmax(auto, 1fr) auto auto auto / 42% minmax(0, 1fr); column-gap: 1rem; padding-inline: var(--goteira); }
  & > :not(.bs-foto-hero) { margin-inline: 0; }
  & .bs-topo { grid-area: 1 / 1 / 2 / 3; }
  & .bs-foto-hero { grid-area: 2 / 1 / 4 / 2; min-height: 11.5rem; border-radius: var(--r); }
  & > .bs-nome-caixa { grid-area: 2 / 2; align-self: end; margin: 0; }
  & .bs-nome { --base: min(13vw, 7rem); }
  & > .bs-hero-texto { grid-area: 3 / 2; }
  & > .bs-atalhos { grid-area: 4 / 1 / 5 / 3; grid-template-columns: 1fr; margin-top: 1rem; }
  & .bs-atalhos label { grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 1rem; min-height: 3.1rem; padding-right: 2.8rem; }
  & > .bs-acoes { grid-area: 5 / 1 / 6 / 3; align-content: start; }
}
@media (min-width: 1000px) {
  & { grid-template: auto auto auto minmax(16rem, 1fr) auto / 1fr 1fr; padding: 0 var(--goteira) 5.5rem; }
  & .bs-topo { padding: 0; }
  & > .bs-nome-caixa { grid-area: 2 / 1; }
  & > .bs-hero-texto { grid-area: 3 / 1; }
  & .bs-foto-hero { grid-area: 4 / 1 / 6 / 2; margin-top: 1.6rem; border-radius: var(--r); }
  & > .bs-atalhos { grid-area: 2 / 2 / 5 / 3; grid-template-columns: 1fr; }
  & .bs-atalhos label { grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 1rem; padding-right: 3.4rem; font-size: 1.3rem; }
  & > .bs-acoes { grid-area: 5 / 2; }
}`),

  /* Fundo escuro de ponta a ponta: o nome cresce e a foto vira uma peça só, ao lado do slogan. */
  formato("hero", "noite", `
& { background: var(--d-text); color: var(--d-bg-elev); }
& .bs-atalhos label { color: var(--d-text); }
& .bs-atalhos label::after { border-color: var(--d-text); }
& .bs-caixa-servico:focus-visible + label { outline-color: var(--d-bg-elev); }
.bs[data-cp]:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .bs-hero[data-bs-f="noite"] .bs-botao { background: var(--d-bg); color: var(--d-text); }
& .bs-foto-hero { max-height: none; min-height: 0; border-radius: var(--r); }
.bs[data-cp-canto="redondo"] .bs-hero[data-bs-f="noite"] .bs-foto-hero { border-radius: 50%; }
.bs[data-cp-canto="reto"] .bs-hero[data-bs-f="noite"] .bs-foto-hero { margin-right: calc(-1 * var(--goteira)); }
@media (max-width: 999px) {
  & { display: grid; grid-template: auto minmax(auto, 1fr) auto auto auto / minmax(0, 1fr) min(46vw, 27svh); column-gap: 1rem; padding-inline: var(--goteira); }
  & > :not(.bs-foto-hero) { margin-inline: 0; }
  & .bs-topo { grid-area: 1 / 1 / 2 / 3; }
  & > .bs-nome-caixa { grid-area: 2 / 1 / 3 / 3; align-self: center; margin-block: .6rem; }
  & .bs-nome { --base: min(30vw, 19svh / var(--linhas) * 1.7); }
  & > .bs-hero-texto { grid-area: 3 / 1; align-self: end; margin: 0; }
  & .bs-foto-hero { grid-area: 3 / 2; aspect-ratio: 1; }
  & > .bs-atalhos { grid-area: 4 / 1 / 5 / 3; margin-top: 1rem; }
  & > .bs-acoes { grid-area: 5 / 1 / 6 / 3; }
}
@media (min-width: 1000px) {
  & { grid-template-columns: 1.3fr .7fr; padding: 0 var(--goteira); }
  & .bs-topo { grid-area: 1 / 1 / 2 / 3; padding: 0; }
  & > .bs-nome-caixa { grid-area: 2 / 1; }
  & .bs-nome { --base: 8.4vw; }
  & > .bs-hero-texto { grid-area: 3 / 1; }
  & > .bs-atalhos { grid-area: 4 / 1; }
  & > .bs-acoes { grid-area: 5 / 1; }
  & .bs-foto-hero { grid-area: 2 / 2 / 7 / 3; align-self: center; aspect-ratio: 1; }
}`),
  /* A foto é uma tira alta do lado da lista. O canto muda a ponta dela: encostada na borda, solta ou em cápsula. */
  formato("hero", "tira", `
& .bs-foto-hero { max-height: none; border-radius: var(--r); }
.bs[data-cp-canto="reto"] .bs-hero[data-bs-f="tira"] .bs-foto-hero { margin-right: calc(-1 * var(--goteira)); }
.bs[data-cp-canto="redondo"] .bs-hero[data-bs-f="tira"] .bs-foto-hero { border-radius: 99rem; }
& > .bs-atalhos { grid-template-columns: 1fr; }
@media (max-width: 999px) {
  & { display: grid; grid-template: auto auto auto minmax(auto, 1fr) auto / minmax(0, 1fr) 40vw; column-gap: 1rem; padding-inline: var(--goteira); }
  & > :not(.bs-foto-hero) { margin-inline: 0; }
  & .bs-topo { grid-area: 1 / 1 / 2 / 3; }
  & > .bs-nome-caixa { grid-area: 2 / 1 / 3 / 3; margin-top: .3rem; }
  & > .bs-hero-texto { grid-area: 3 / 1; }
  & > .bs-atalhos { grid-area: 4 / 1; }
  & .bs-foto-hero { grid-area: 3 / 2 / 5 / 3; margin-top: .8rem; }
  & > .bs-acoes { grid-area: 5 / 1 / 6 / 3; }
}
@media (min-width: 1000px) {
  & { grid-template: auto 1fr auto auto 1fr / 1fr 1fr 26vw; padding: 0 var(--goteira) 4rem; }
  & .bs-topo { grid-area: 1 / 1 / 2 / 4; padding: 0; }
  & > .bs-nome-caixa { grid-area: 2 / 1 / 3 / 3; align-self: end; }
  & .bs-nome { --base: 7.4vw; }
  & > .bs-hero-texto { grid-area: 3 / 1 / 4 / 3; }
  & > .bs-atalhos { grid-area: 4 / 1 / 5 / 3; grid-template-columns: 1fr 1fr; }
  & > .bs-acoes { grid-area: 5 / 1 / 6 / 3; align-self: start; }
  & .bs-foto-hero { grid-area: 2 / 3 / 6 / 4; }
}`),
  /* O pedido inteiro num cartão em cima da foto. Reto, ele vai de borda a borda; arredondado, a foto aparece dos lados. */
  formato("hero", "cartao", `
& { display: grid; padding: 0; }
& > :is(.bs-nome-caixa, .bs-hero-texto, .bs-atalhos, .bs-acoes) { position: relative; z-index: 1; margin-inline: calc(var(--goteira) * 2); }
& .bs-atalhos label { background: var(--d-bg); }
& .bs-atalhos :checked + label { background: var(--d-accent); }
& .bs-foto-hero { max-height: none; min-height: 0; border-radius: 0; }
&::before { content: ""; z-index: 1; margin-inline: var(--goteira); border-radius: var(--r); background: var(--d-bg-elev); }
.bs[data-cp-canto="reto"] .bs-hero[data-bs-f="cartao"]::before { margin-inline: 0; }
.bs[data-cp-canto="reto"] .bs-hero[data-bs-f="cartao"] > :is(.bs-nome-caixa, .bs-hero-texto, .bs-atalhos, .bs-acoes) { margin-inline: var(--goteira); }
@media (max-width: 999px) {
  & { grid-template: auto minmax(6.5rem, 1fr) auto auto auto auto 5.2rem / 100%; }
  & .bs-topo { grid-area: 1 / 1; margin-inline: var(--goteira); }
  & .bs-foto-hero { grid-area: 2 / 1 / 5 / 2; }
  &::before { grid-area: 3 / 1 / 7 / 2; }
  & > .bs-nome-caixa { grid-area: 3 / 1; margin-top: 1.1rem; }
  & .bs-nome { --base: min(12.4vw, 7rem); }
  & > .bs-hero-texto { grid-area: 4 / 1; }
  & > .bs-atalhos { grid-area: 5 / 1; }
  & > .bs-acoes { grid-area: 6 / 1; padding-bottom: .6rem; }
}
@media (min-width: 1000px) {
  & { grid-template: auto 1fr auto auto auto auto 1fr / minmax(0, 46rem) 1fr; min-height: min(100svh, 60rem); }
  & .bs-topo { grid-area: 1 / 1 / 2 / 3; padding: 0 var(--goteira); }
  & .bs-foto-hero { grid-area: 2 / 1 / 8 / 3; }
  &::before { grid-area: 3 / 1 / 7 / 2; }
  & > .bs-nome-caixa { grid-area: 3 / 1; margin-top: 2.6rem; }
  & .bs-nome { --base: 5vw; }
  & > .bs-hero-texto { grid-area: 4 / 1; }
  & > .bs-atalhos { grid-area: 5 / 1; }
  & > .bs-acoes { grid-area: 6 / 1; margin-bottom: 2.4rem; }
  .bs[data-cp-canto="reto"] .bs-hero[data-bs-f="cartao"]::before { grid-row: 2 / 8; }
}`),
  /* O canto também muda a foto das outras três aberturas: encostada, solta ou em arco. */
  `
@media (max-width: 999px) {
  .bs[data-cp-canto="reto"] .bs-hero[data-bs-f="nome-antes"] .bs-foto-hero { margin-inline: 0; }
  .bs[data-cp-canto="suave"] .bs-hero[data-bs-f="balcao"] .bs-foto-hero { margin-inline: var(--goteira); border-radius: var(--r); }
  .bs[data-cp-canto="redondo"] .bs-hero[data-bs-f="balcao"] .bs-foto-hero { border-radius: 0 0 var(--r) var(--r); }
  .bs[data-cp-canto="reto"] .bs-hero[data-bs-f="espelho"] .bs-foto-hero { margin-left: calc(-1 * var(--goteira)); }
  .bs[data-cp-canto="redondo"] .bs-hero[data-bs-f="espelho"] .bs-foto-hero { border-radius: 99rem 99rem var(--r) var(--r); }
}
`,

  formato("manifesto", "cartao", `
& .bs-faixa + .bs-caixa { width: min(100% - 2 * var(--goteira), 60rem); margin-top: -3.2rem; padding: 1.8rem 1.4rem; border-radius: var(--r); background: var(--d-bg-elev); }
& .bs-titulo { font-size: clamp(2.1rem, 9vw, 4rem); }
@media (min-width: 1000px) { & .bs-faixa + .bs-caixa { padding: 3rem; } }`),
  formato("manifesto", "dividido", `
& { display: grid; grid-template-columns: 38% minmax(0, 1fr); padding-block: 0; }
& .bs-faixa { height: auto; min-height: 17rem; }
& .bs-faixa + .bs-caixa { align-self: center; width: auto; margin: 0; padding: 2rem var(--goteira) 2rem 1.1rem; }
& .bs-titulo { font-size: clamp(1.9rem, 7.8vw, 4.6rem); }
@media (min-width: 1000px) { & { grid-template-columns: 1fr 1fr; } & .bs-faixa { min-height: 30rem; } & .bs-faixa + .bs-caixa { padding: 4rem var(--goteira) 4rem 4rem; } }`),

  formato("servicos", "blocos", `
& .bs-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; padding: 0; border-radius: 0; background: none; }
& .bs-servicos-lista li { grid-template: auto 1fr auto / minmax(0, 1fr); align-items: start; min-height: 11.5rem; padding: 3.3rem 1.1rem 1rem; background: var(--d-bg-elev); }
& .bs-servicos-lista li:has(:checked) { background: var(--d-accent); }
& .bs-servicos-lista li::before { display: none; }
& .bs-servicos-lista h3::before { left: 1.1rem; top: 1.1rem; margin: 0; }
& .bs-servicos-lista h3 { font-size: 1.2rem; overflow-wrap: anywhere; hyphens: auto; }
& .bs-servicos-lista .bs-servico-texto { grid-row: 2; font-size: 1rem; }
& .bs-servicos-lista .bs-preco { grid-row: 3; margin-top: .7rem; font-size: 1.4rem; white-space: normal; }
@media (min-width: 1000px) { & .bs-servicos-lista { grid-template-columns: repeat(4, 1fr); } & .bs-servicos-lista li { min-height: 14rem; } }`),
  formato("servicos", "escuro", `
& { background: var(--d-text); color: var(--d-bg-elev); }
& .bs-servicos-lista { display: grid; gap: .5rem; padding: 0; border-radius: 0; background: none; color: var(--d-text); }
& .bs-servicos-lista li { background: var(--d-bg-elev); }
& .bs-servicos-lista li::before { display: none; }
& .bs-servicos-lista li:has(:checked) { background: var(--d-bg); color: var(--d-text); }
@media (min-width: 1000px) { & .bs-servicos-lista { gap: .5rem .75rem; } }`),

  formato("ritual", "cartoes", `
& .bs-ritual-lista { gap: .6rem; }
& .bs-ritual-lista li { grid-template-columns: minmax(0, 1fr) auto; align-items: start; padding: 1.2rem 1.2rem 1.4rem; border-radius: var(--r); background: var(--d-bg-elev); }
& .bs-ritual-lista li:nth-child(n)::before { display: none; }
& .bs-passo { order: 2; }
@media (min-width: 1000px) { & .bs-ritual-lista li { padding: 2rem; min-height: 13rem; } }`),
  formato("ritual", "numerao", `
& .bs-ritual-lista li { grid-template-columns: 4.6rem minmax(0, 1fr); align-items: center; padding-block: 1rem; border-top: 3px solid currentColor; }
& .bs-ritual-lista li:nth-child(n)::before { display: none; }
& .bs-passo { place-items: center start; width: auto; height: auto; background: none; color: inherit; font-size: 5.4rem; line-height: .9; letter-spacing: -.06em; }
& .bs-ritual-lista h3 { padding: 0; }
@media (min-width: 1000px) { & .bs-ritual-lista { grid-template-columns: 1fr; } & .bs-ritual-lista li { grid-template-columns: 9rem minmax(0, 1fr); padding-right: 0; } & .bs-ritual-lista li > div { display: grid; grid-template-columns: 1fr 1fr; align-items: baseline; gap: 2rem; } & .bs-passo { font-size: 7rem; } & .bs-ritual-lista h3 { font-size: 2.2rem; } }`),

  formato("galeria", "pares", `
& .bs-galeria-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.4rem .75rem; margin-inline: 0; padding-inline: 0; overflow: visible; }
& .bs-galeria-lista li:first-child { grid-column: 1 / -1; }
& .bs-galeria-lista li:first-child .bs-quadro { aspect-ratio: 1; }
& .bs-corte-servico { display: grid; gap: 0; }
& .bs-galeria-lista li:first-child .bs-corte-servico { display: flex; }
@media (min-width: 1000px) { & .bs-galeria-lista { grid-template-columns: repeat(4, 1fr); } & .bs-galeria-lista li:first-child { grid-area: 1 / 1 / 3 / 3; display: grid; grid-template-rows: 1fr auto; } & .bs-galeria-lista li:first-child .bs-quadro { aspect-ratio: auto; } }`),
  formato("galeria", "xadrez", `
& .bs-galeria-lista { display: grid; gap: .6rem; margin-inline: 0; padding-inline: 0; overflow: visible; }
& .bs-galeria-lista li { display: grid; grid-template-columns: 1fr 1fr; align-items: center; border-radius: var(--r); background: var(--d-bg-elev); overflow: hidden; }
& .bs-galeria-lista li:nth-child(even) .bs-quadro { order: 2; }
& .bs-galeria-lista .bs-quadro { aspect-ratio: 1; border-radius: 0; }
& .bs-corte { padding: 1.1rem; }
& .bs-corte-selo { position: static; justify-self: start; margin-bottom: .5rem; font-size: .95rem; }
& .bs-corte-servico { display: grid; gap: .2rem; }
@media (min-width: 1000px) { & .bs-galeria-lista { grid-template-columns: 1fr 1fr; } & .bs-galeria-lista li:nth-child(4n + 3) .bs-quadro { order: 2; } & .bs-galeria-lista li:nth-child(4n) .bs-quadro { order: 0; } & .bs-galeria-lista li:last-child:nth-child(odd) { grid-column: 1 / -1; } & .bs-galeria-lista li:last-child:nth-child(odd) .bs-quadro { aspect-ratio: 2; } & .bs-corte { padding: 2rem; } }`),

  formato("barbeiros", "pares", `
& .bs-barbeiros-lista { grid-template-columns: 1fr 1fr; gap: .6rem; }
& .bs-barbeiros-lista li { grid-template: auto 1fr / minmax(0, 1fr); align-items: start; min-height: 0; }
& .bs-barbeiros-lista .bs-quadro { height: auto; aspect-ratio: 4 / 5; }
& .bs-barbeiro-texto h3 { font-size: 1.2rem; }
@media (min-width: 1000px) { & .bs-barbeiros-lista .bs-quadro { aspect-ratio: 5 / 4; } & .bs-barbeiro-texto h3 { font-size: 2rem; } }`),
  formato("barbeiros", "alternado", `
& .bs-barbeiros-lista { grid-template-columns: 1fr; gap: 0; margin-inline: calc(50% - 50vw); }
& .bs-barbeiros-lista li { grid-template-columns: 1fr 1fr; min-height: 15rem; border-radius: 0; background: none; }
& .bs-barbeiros-lista li:nth-child(even) .bs-quadro { order: 2; }
& .bs-barbeiro-texto { padding-inline: var(--goteira); }
@media (min-width: 1000px) { & .bs-barbeiros-lista li { min-height: 26rem; } & .bs-barbeiro-texto { padding-inline: 4rem; } }`),

  formato("agendamento", "escuro", `
& { padding-block: calc(var(--d-sec-y) * 1.1); background: var(--d-text); color: var(--d-bg-elev); }
& .bs-caixa { padding: 0; border-radius: 0; background: none; color: inherit; }
& .bs-titulo { font-size: clamp(2.8rem, 13vw, 6.5rem); }`),
  formato("agendamento", "claro", `
& .bs-caixa { background: var(--d-bg-elev); color: var(--d-text); }
& .bs-botao { background: var(--d-accent); color: var(--d-accent-ink); }`),

  formato("contato", "foto-depois", `
& .bs-caixa { display: flex; flex-direction: column; }
& .bs-contato-corpo { margin-top: 0; }
& .bs-quadro { order: 2; margin-top: 1.4rem; }
@media (min-width: 1000px) { & .bs-caixa { display: grid; } & .bs-quadro { margin: 0; } }`),
  formato("contato", "cartao", `
& .bs-caixa { padding: 0; border-radius: var(--r); background: var(--d-bg-elev); overflow: hidden; }
& .bs-quadro { aspect-ratio: 16 / 9; border-radius: 0; }
& .bs-contato-corpo { margin: 0; padding: 1.4rem 1.2rem; }
& .bs-dados { padding: 0; }
@media (min-width: 1000px) { & .bs-caixa { gap: 0; grid-template-columns: 5fr 6fr; } & .bs-quadro { aspect-ratio: auto; } & .bs-contato-corpo { padding: 3.5rem; } }`),
].join("\n");
