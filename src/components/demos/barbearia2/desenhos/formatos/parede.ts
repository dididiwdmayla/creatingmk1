import { formato } from "./formato";

/**
 * Os formatos da `parede`: as mesmas peças encostadas, em outra parede. A
 * junta, o bloco cheio e a foto que encosta na foto não mudam; muda onde cada
 * peça assenta.
 */
export const PAREDE_FORMATOS_CSS = [
  /* Entre celular e computador os quatro blocos por linha ficam estreitos para o nome. */
  formato("servicos", "blocos", `
@media (min-width: 720px) and (max-width: 999px) { & .bs-servicos-lista h3 { font-size: 1.5rem; } }`),
  formato("hero", "nome-antes", `
@media (max-width: 999px) {
  & { grid-template-rows: auto auto minmax(11rem, 1fr) auto auto 34vw; }
  & .bs-nome-caixa { grid-area: 2 / 1 / 3 / 11; }
  & .bs-foto-hero { grid-area: 3 / 1 / 4 / 11; }
  & .bs-acoes { grid-area: 4 / 1 / 5 / 11; }
  & .bs-hero-texto { grid-area: 5 / 1 / 6 / 11; padding-bottom: 5.5rem; }
  & .bs-foto-b { grid-area: 6 / 1 / 7 / 6; }
  & .bs-foto-c { grid-area: 6 / 6 / 7 / 11; }
}
@media (min-width: 1000px) {
  & { grid-template-rows: auto auto minmax(16rem, 1fr) auto; }
  & .bs-nome-caixa { grid-area: 2 / 1 / 3 / 13; }
  & .bs-nome { --base: min(15vw, 26svh / var(--linhas) * 1.6); }
  & .bs-foto-hero { grid-area: 3 / 1 / 4 / 7; }
  & .bs-foto-b { grid-area: 3 / 7 / 4 / 10; }
  & .bs-foto-c { grid-area: 3 / 10 / 4 / 13; }
  & .bs-hero-texto { grid-area: 4 / 7 / 5 / 13; padding: var(--peca) 13rem var(--peca) var(--peca); }
  & .bs-acoes { grid-area: 4 / 1 / 5 / 7; grid-template: 1fr / 2fr 1fr; }
}`),
  formato("hero", "coluna", `
& { grid-template: auto repeat(3, minmax(auto, 1fr)) / 2fr 3fr; }
& .bs-foto-hero { grid-area: 2 / 1; }
& .bs-foto-b { grid-area: 3 / 1; min-height: 0; }
& .bs-foto-c { grid-area: 4 / 1; }
& .bs-nome-caixa { grid-area: 2 / 2; display: grid; align-content: end; }
& .bs-acoes { grid-area: 3 / 2; grid-template: 2fr 1fr / 1fr; align-items: stretch; }
& .bs-acoes > :only-child { grid-row: 1 / -1; }
& .bs-hero-texto { grid-area: 4 / 2; padding-bottom: 5.5rem; }
@media (min-width: 1000px) {
  & { grid-template: auto auto minmax(9rem, 1fr) auto / 5fr 7fr; }
  & .bs-nome { --base: min(12vw, 24svh / var(--linhas) * 1.6); }
  & .bs-acoes { grid-template: 1fr / 2fr 1fr; }
  & .bs-slogan { font-size: 1.6rem; }
}`),
  formato("hero", "foto-inteira", `
& :is(.bs-foto-b, .bs-foto-c) { display: none; }
@media (max-width: 999px) {
  & { grid-template-rows: auto minmax(12rem, 1fr) auto auto auto; }
  & .bs-foto-hero { grid-area: 2 / 1 / 3 / 11; }
  & .bs-acoes { grid-area: 4 / 1 / 5 / 11; }
  & .bs-hero-texto { grid-area: 5 / 1 / 6 / 11; padding-bottom: 5.5rem; }
}
@media (min-width: 1000px) {
  & .bs-foto-hero { grid-area: 2 / 1 / 3 / 13; }
  & .bs-nome-caixa { grid-area: 3 / 1 / 5 / 8; display: grid; align-content: center; }
  & .bs-acoes { grid-area: 3 / 8 / 4 / 13; grid-template: minmax(6rem, 1fr) / 2fr 1fr; align-items: stretch; }
  & .bs-hero-texto { grid-area: 4 / 8 / 5 / 13; padding: var(--peca) 13rem var(--peca) var(--peca); }
}`),
  /* Três fileiras iguais, foto e bloco trocando de lado. */
  formato("hero", "xadrez", `
& { grid-template: auto repeat(3, minmax(auto, 1fr)) / 1fr 1fr; }
& .bs-nome-caixa { grid-area: 2 / 1; display: grid; align-content: end; }
& .bs-foto-hero { grid-area: 2 / 2; }
& .bs-foto-b { grid-area: 3 / 1; min-height: 0; }
& .bs-acoes { grid-area: 3 / 2; grid-template: 2fr 1fr / 1fr; align-items: stretch; }
& .bs-acoes > :only-child { grid-row: 1 / -1; }
& .bs-hero-texto { grid-area: 4 / 1; padding: var(--peca); }
& .bs-foto-c { grid-area: 4 / 2; }
@media (max-width: 999px) { & .bs-hero-p { font-size: 1rem; line-height: 1.35; } }
@media (min-width: 1000px) {
  & { grid-template: auto minmax(0, 1fr) minmax(0, 1fr) / 4fr 4fr 4fr; }
  & .bs-nome-caixa { grid-area: 2 / 1; }
  & .bs-nome { --base: min(9vw, 24svh / var(--linhas) * 1.6); }
  & .bs-foto-hero { grid-area: 2 / 2; }
  & .bs-acoes { grid-area: 2 / 3; }
  & .bs-foto-b { grid-area: 3 / 1; }
  & .bs-hero-texto { grid-area: 3 / 2; display: grid; align-content: end; }
  & .bs-foto-c { grid-area: 3 / 3; }
}`),
  /* O nome é a parede: um bloco escuro até o meio da tela, e as fotos numa fileira no pé. */
  formato("hero", "cartaz", `
& .bs-nome-caixa { display: grid; align-content: end; background: var(--d-accent-2); color: var(--d-accent-3); }
.bs[data-cp]:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .bs-hero[data-bs-f="cartaz"] .bs-botao { background: var(--d-bloco-botao, var(--d-accent)); color: var(--d-bloco-botao-ink, var(--d-accent-ink)); }
@media (max-width: 999px) {
  & { grid-template: auto minmax(11rem, 1fr) auto auto minmax(8.5rem, 34vw) / repeat(3, 1fr); }
  & .bs-nome-caixa { grid-area: 2 / 1 / 3 / 4; }
  & .bs-nome { --base: min(34vw, 25svh / var(--linhas) * 1.7); }
  & .bs-acoes { grid-area: 3 / 1 / 4 / 4; }
  & .bs-hero-texto { grid-area: 4 / 1 / 5 / 4; }
  & .bs-foto-hero { grid-area: 5 / 1; }
  & .bs-foto-b { grid-area: 5 / 2; }
  & .bs-foto-c { grid-area: 5 / 3; }
}
@media (min-width: 1000px) {
  & { grid-template-rows: auto minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) auto; }
  & .bs-nome-caixa { grid-area: 2 / 1 / 5 / 10; }
  & .bs-nome { --base: min(17vw, 46svh / var(--linhas) * 1.6); }
  & .bs-foto-hero { grid-area: 2 / 10 / 3 / 13; }
  & .bs-foto-b { grid-area: 3 / 10 / 4 / 13; min-height: 0; }
  & .bs-foto-c { grid-area: 4 / 10 / 5 / 13; }
  & .bs-acoes { grid-area: 5 / 1 / 6 / 6; grid-template: 1fr / 2fr 1fr; }
  & .bs-hero-texto { grid-area: 5 / 6 / 6 / 13; padding: var(--peca) 13rem var(--peca) var(--peca); }
}`),
  /* Sem junta as peças se encaixam de outro jeito: a coluna e o xadrez trocam de lado, e o nome entra na foto. */
  `
.bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="coluna"] { grid-template-columns: 3fr 2fr; }
.bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="coluna"] .bs-quadro { grid-column: 2; }
.bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="coluna"] > :is(.bs-nome-caixa, .bs-acoes, .bs-hero-texto) { grid-column: 1; }
.bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="foto-inteira"] .bs-foto-hero { grid-row-end: 4; }
.bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="foto-inteira"] .bs-nome-caixa { z-index: 1; margin-right: 14%; }
@media (min-width: 1000px) {
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="foto-inteira"] .bs-foto-hero { grid-row-end: 5; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="foto-inteira"] :is(.bs-acoes, .bs-hero-texto) { z-index: 1; }
}
@media (max-width: 999px) {
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="mosaico"] .bs-foto-hero { grid-area: 2 / 1 / 3 / 7; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="mosaico"] .bs-foto-b { grid-area: 2 / 7 / 3 / 11; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="xadrez"] .bs-nome-caixa { grid-area: 2 / 2; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="xadrez"] .bs-foto-hero { grid-area: 2 / 1; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="xadrez"] .bs-acoes { grid-area: 3 / 1; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="xadrez"] .bs-foto-b { grid-area: 3 / 2; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="cartaz"] { grid-template-rows: auto minmax(8.5rem, 34vw) minmax(11rem, 1fr) auto auto; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="cartaz"] .bs-quadro { grid-row: 2; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="cartaz"] .bs-nome-caixa { grid-row: 3; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="cartaz"] .bs-acoes { grid-row: 4; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="cartaz"] .bs-hero-texto { grid-row: 5; padding-bottom: 5.5rem; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="nome-antes"] { grid-template-rows: auto auto 34vw auto auto minmax(9rem, 1fr); }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="nome-antes"] .bs-foto-b { grid-area: 3 / 1 / 4 / 6; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="nome-antes"] .bs-foto-c { grid-area: 3 / 6 / 4 / 11; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="nome-antes"] .bs-foto-hero { grid-area: 6 / 1 / 7 / 11; }
  .bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero[data-bs-f="nome-antes"] .bs-hero-texto { padding-bottom: var(--peca); }
}
`,

  formato("manifesto", "dividido", `
& .bs-caixa { padding: 0; gap: var(--junta); background: none; color: inherit; }
& .bs-titulo { padding: calc(var(--peca) * 2) var(--peca); background: var(--d-accent); color: var(--d-accent-ink); }
& .bs-lide { display: grid; align-content: end; max-width: none; padding: calc(var(--peca) * 1.6) var(--peca); background: var(--d-accent-2); color: var(--d-accent-3); }
@media (min-width: 720px) {
  & .bs-caixa:has(.bs-titulo):has(.bs-lide) { grid-template-columns: 7fr 4fr; }
  & .bs-titulo { font-size: clamp(3.2rem, 8.4vw, 7rem); }
}`),
  formato("manifesto", "recado", `
& .bs-caixa { padding: calc(var(--peca) * 1.6) var(--peca); border-left: clamp(1.25rem, 6vw, 4rem) solid var(--d-accent); background: var(--d-bg-elev); color: var(--d-text); }
& .bs-titulo { font-size: clamp(2.1rem, 9vw, 4rem); line-height: 1.08; }
@media (min-width: 720px) { & .bs-caixa:has(.bs-lide) { grid-template-columns: 1fr 1fr; align-items: center; gap: 3rem; } }`),

  formato("servicos", "lista", `
& .bs-servicos-lista { grid-template-columns: 1fr; }
& .bs-servicos-lista li { grid-template: auto auto / minmax(0, 1fr) auto; column-gap: 1rem; align-items: baseline; min-height: 0; padding-block: 1.15rem; }
& .bs-servicos-lista li:nth-child(n) { background: var(--d-bg-elev); color: var(--d-text); }
& .bs-servicos-lista li:nth-child(even) { background: var(--d-bg-alt); }
& .bs-servicos-lista .bs-servico-texto { grid-column: 1; }
& .bs-servicos-lista .bs-preco { grid-area: 1 / 2; max-width: 9.5rem; margin: 0; font-size: clamp(1.6rem, 7vw, 2.4rem); text-align: right; }
@media (min-width: 1000px) {
  & .bs-servicos-lista { grid-template-columns: 1fr 1fr; }
  & .bs-servicos-lista li:nth-child(4n), & .bs-servicos-lista li:nth-child(4n + 1) { background: var(--d-bg-elev); }
  & .bs-servicos-lista li:nth-child(4n + 2), & .bs-servicos-lista li:nth-child(4n + 3) { background: var(--d-bg-alt); }
  & .bs-servicos-lista .bs-preco { max-width: 16rem; }
}`),
  formato("servicos", "preco-antes", `
& .bs-servicos-lista { grid-template-columns: 1fr; }
& .bs-servicos-lista li { grid-template: auto 1fr / 9rem minmax(0, 1fr); min-height: 6.5rem; padding: 0; }
& .bs-servicos-lista li:nth-child(n) { background: var(--d-bg-elev); color: var(--d-text); }
& .bs-servicos-lista .bs-preco { grid-area: 1 / 1 / 3 / 2; display: grid; align-content: center; margin: 0; padding: .8rem; background: var(--d-accent-2); color: var(--d-accent-3); font-size: 1.9rem; }
& .bs-servicos-lista h3 { grid-area: 1 / 2; padding: 1rem var(--peca) 0; }
& .bs-servicos-lista .bs-servico-texto { grid-area: 2 / 2; padding: 0 var(--peca) 1rem; }
& .bs-servicos-lista li:not(:has(.bs-preco)) :is(h3, .bs-servico-texto) { grid-column: 1 / -1; }
@media (min-width: 1000px) {
  & .bs-servicos-lista { grid-template-columns: 1fr 1fr; }
  & .bs-servicos-lista li { grid-template-columns: 13rem minmax(0, 1fr); min-height: 8.5rem; }
  & .bs-servicos-lista .bs-preco { padding-inline: 1.4rem; font-size: 2.7rem; }
}`),
  formato("servicos", "cartaz", `
& .bs-caixa { gap: 0; padding: calc(var(--peca) * 1.6) var(--peca); background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-titulo { padding: 0 0 var(--peca); font-size: clamp(1.5rem, 6vw, 2.2rem); }
& .bs-lide { padding: 0 0 var(--peca); }
& .bs-servicos-lista { grid-template-columns: 1fr; gap: 0; }
& .bs-servicos-lista li { display: block; min-height: 0; padding: 1.1rem 0 1.2rem; border-top: 3px solid currentColor; }
& .bs-servicos-lista li:nth-child(n) { background: none; color: inherit; }
& .bs-servicos-lista h3 { font-size: clamp(2.3rem, 11.4vw, 6.2rem); line-height: 1; }
& .bs-servicos-lista .bs-preco { display: inline-block; margin-top: .7rem; padding: .3rem .7rem; background: var(--d-accent); color: var(--d-accent-ink); font-size: 1.7rem; }
& > .bs-caixa > .bs-link { background: none; padding-inline: 0; border-top: 3px solid currentColor; }
@media (min-width: 720px) {
  & .bs-servicos-lista li { display: grid; grid-template: auto auto / minmax(0, 1fr) auto; column-gap: 2rem; align-items: center; }
  & .bs-servicos-lista .bs-preco { grid-area: 1 / 2 / 3 / 3; margin: 0; font-size: 2.4rem; }
}`),

  formato("galeria", "xadrez", `
& .bs-galeria-lista { grid-template: none / 1fr; }
& .bs-galeria-lista li, & .bs-galeria-lista li:first-child { grid-area: auto; grid-template: auto / 1fr 1fr; gap: var(--junta); }
& .bs-galeria-lista .bs-quadro, & .bs-galeria-lista li:first-child .bs-quadro { aspect-ratio: 1; }
& .bs-galeria-lista li:nth-child(even) .bs-quadro { order: 2; }
& .bs-galeria-lista .bs-corte { display: grid; align-content: center; }
& .bs-galeria-lista li:nth-child(even) .bs-corte { background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-galeria-lista li:first-child h3 { font-size: clamp(1.7rem, 7.6vw, 3rem); }
@media (min-width: 720px) {
  & .bs-galeria-lista { grid-template-columns: 1fr 1fr; }
  & .bs-galeria-lista li:last-child:nth-child(odd) { grid-column: 1 / -1; }
  & .bs-galeria-lista li:last-child:nth-child(odd) .bs-quadro { aspect-ratio: 2; }
  & .bs-corte { padding: 1.5rem; }
}`),
  formato("galeria", "tira", `
& .bs-galeria-lista { grid-template: auto / none; grid-auto-flow: column; grid-auto-columns: 68vw; overflow-x: auto; scroll-snap-type: x mandatory; scrollbar-width: none; }
& .bs-galeria-lista::-webkit-scrollbar { display: none; }
& .bs-galeria-lista li, & .bs-galeria-lista li:first-child { grid-area: auto; grid-template-rows: auto 1fr; scroll-snap-align: start; }
& .bs-galeria-lista .bs-quadro, & .bs-galeria-lista li:first-child .bs-quadro { aspect-ratio: 3 / 4; }
& .bs-galeria-lista li:first-child h3 { font-size: 1.45rem; }
@media (min-width: 720px) { & .bs-galeria-lista { grid-auto-columns: 27vw; } }`),
  formato("galeria", "faixas", `
@media (max-width: 719px) {
  & .bs-galeria-lista { grid-template-columns: 1fr; }
  & .bs-galeria-lista .bs-quadro, & .bs-galeria-lista li:first-child .bs-quadro { aspect-ratio: 2; }
  & .bs-galeria-lista li .bs-corte { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 0 1rem; }
  & .bs-galeria-lista li .bs-corte-servico { display: contents; }
  & .bs-corte-servico span { grid-area: 2 / 1; }
  & .bs-corte-servico b { grid-area: 1 / 2; }
  & .bs-corte h3 { grid-area: 1 / 1; }
  & .bs-corte-selo { grid-area: 2 / 2; }
  & .bs-galeria-lista li:first-child h3 { font-size: 1.9rem; }
}
@media (min-width: 720px) {
  & .bs-galeria-lista { grid-template: minmax(0, 46vw) / none; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
  & .bs-galeria-lista li:first-child { grid-area: auto; }
  & .bs-galeria-lista li:first-child h3 { font-size: 1.7rem; }
}`),

  formato("barbeiros", "alternado", `
& .bs-barbeiros-lista { grid-template-columns: 1fr; gap: var(--junta); background: none; }
& .bs-barbeiros-lista li:nth-child(n) { grid-template: 1fr / 1fr 1fr; gap: var(--junta); border: 0; }
& .bs-barbeiros-lista li:nth-child(even) .bs-quadro { order: 2; }
& .bs-barbeiros-lista .bs-quadro { aspect-ratio: 4 / 5; }
& .bs-barbeiro-texto { display: grid; align-content: end; }
@media (min-width: 1000px) {
  & .bs-barbeiros-lista li:nth-child(n) { grid-template: 27rem / 7fr 5fr; }
  & .bs-barbeiros-lista li:nth-child(even) { grid-template-columns: 5fr 7fr; }
  & .bs-barbeiros-lista .bs-quadro { aspect-ratio: auto; }
}`),
  formato("barbeiros", "faixa", `
& .bs-barbeiros-lista { grid-template-columns: 1fr; gap: var(--junta); background: none; }
& .bs-barbeiros-lista li:nth-child(n) { grid-template: auto auto / 1fr; border: 0; }
& .bs-barbeiros-lista .bs-quadro { aspect-ratio: 5 / 4; }
& .bs-barbeiro-texto { background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-barbeiro-texto h3 { font-size: clamp(2rem, 9vw, 3rem); }
@media (min-width: 720px) { & .bs-barbeiros-lista { grid-template-columns: 1fr 1fr; } }`),

  formato("ritual", "escada", `
& .bs-ritual-lista li { grid-template-columns: calc(4.2rem + var(--i) * 3.6rem) minmax(0, 1fr); }
& .bs-passo { font-size: calc(2.6rem + var(--i) * 1.3rem); }
@media (min-width: 720px) {
  & .bs-ritual-lista { align-items: end; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); }
  & .bs-ritual-lista li { grid-template: calc(6rem + var(--i) * 5rem) auto / 1fr; }
  & .bs-passo { font-size: calc(4rem + var(--i) * 1.6rem); }
}`),
  formato("ritual", "lista", `
& .bs-ritual-lista { gap: 0; padding-inline: var(--peca); background: var(--d-bg-elev); }
& .bs-ritual-lista li { grid-template-columns: 2.6rem minmax(0, 1fr); padding-block: 1.1rem; background: none; }
& .bs-ritual-lista li + li { border-top: 2px solid var(--d-border); }
& .bs-ritual-lista li > div { padding: 0; }
& .bs-passo { place-items: start; background: none; color: inherit; font-size: 1.7rem; line-height: 1.14; }
@media (min-width: 720px) {
  & .bs-ritual-lista { grid-template-columns: 1fr; }
  & .bs-ritual-lista li > div { display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: baseline; }
}`),

  formato("agendamento", "cor", `
& .bs-caixa { padding-block: calc(var(--peca) * 2.8); background: var(--d-accent); color: var(--d-accent-ink); }
& .bs-titulo { font-size: clamp(3.4rem, 17vw, 9rem); line-height: .98; }
& .bs-botao { background: var(--d-accent-2); color: var(--d-accent-3); }
@media (min-width: 720px) { & .bs-botao { justify-self: start; min-width: 24rem; } }`),
  formato("agendamento", "botao", `
& .bs-caixa { gap: 0; padding: 0; background: none; }
& .bs-titulo { padding: calc(var(--peca) * 1.4) var(--peca) .6rem; background: var(--d-bg-elev); font-size: clamp(2.2rem, 9.4vw, 4rem); }
& .bs-lide { padding: 0 var(--peca) calc(var(--peca) * 1.4); background: var(--d-bg-elev); }
& .bs-botao { justify-content: flex-start; min-height: 8.5rem; margin-top: var(--junta); padding-inline: var(--peca); background: var(--d-accent-2); color: var(--d-accent-3); font-size: clamp(2.4rem, 11.5vw, 6rem); text-align: left; line-height: 1; }`),

  formato("contato", "foto-depois", `
& .bs-quadro { order: 2; }
& .bs-contato-corpo { background: var(--d-bg-elev); color: var(--d-text); }
@media (min-width: 1000px) { & .bs-caixa { grid-template-columns: 7fr 5fr; } }`),
  formato("contato", "pecas", `
& .bs-quadro { aspect-ratio: 2; }
& .bs-contato-corpo { display: grid; gap: var(--junta); padding: 0; background: none; color: inherit; }
& .bs-titulo { padding: calc(var(--peca) * 1.4) var(--peca); background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-dados { grid-template-columns: 1fr 1fr; gap: var(--junta); margin: 0; }
& .bs-dados > div { padding: var(--peca); background: var(--d-bg-elev); }
& .bs-dados > [data-bs-dado="endereco"], & .bs-dados > :last-child:nth-child(even) { grid-column: 1 / -1; }
& .bs-dados dd { font-size: 1.1rem; }
& .bs-acoes { display: grid; grid-template-columns: 2fr 1fr; align-items: stretch; gap: var(--junta); margin: 0; }
& .bs-acoes > :only-child { grid-column: 1 / -1; }
& .bs-acoes .bs-botao { justify-content: flex-start; min-height: 4.5rem; padding-inline: var(--peca); }
& .bs-acoes .bs-link { justify-content: center; padding: .5rem; background: var(--d-bg-alt); text-align: center; text-decoration: none; }
@media (min-width: 1000px) { & .bs-caixa { grid-template-columns: 1fr; } & .bs-quadro { aspect-ratio: 4; } & .bs-dados { grid-template-columns: repeat(4, 1fr); } & .bs-dados > [data-bs-dado="endereco"] { grid-column: span 2; } & .bs-dados > :last-child:nth-child(even) { grid-column: auto; } }`),
].join("\n");
