import { formato } from "./formato";

/**
 * Os formatos da `risca`: o corte continua no mesmo ângulo (`--d`, `--ang`) em
 * toda página. Muda o que fica de cada lado dele.
 */
export const RISCA_FORMATOS_CSS = [
  /* Entre celular e computador a coluna é estreita para nome e preço na mesma linha. */
  formato("servicos", "lista", `
@media (min-width: 720px) and (max-width: 999px) { & .bs-servicos-lista { grid-template-columns: 1fr; } }`),
  formato("galeria", "faixas", `
@media (min-width: 720px) and (max-width: 999px) {
  & .bs-corte { grid-template-columns: minmax(0, 1fr); }
  & .bs-corte > *, & .bs-corte-servico > * { grid-area: auto; justify-self: start; }
}`),
  formato("hero", "foto-inteira", `
& { padding-bottom: calc(var(--d) + 1rem); }
& .bs-foto-hero { order: 1; flex: 1 1 12rem; margin: 0 0 1rem; clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--d)), 0 100%); }
& > .bs-nome-caixa { order: 2; }
& > .bs-hero-texto { order: 3; }
& > .bs-acoes { order: 4; }
@media (min-width: 1000px) {
  & { grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); padding-bottom: calc(var(--d) * .6); }
  & .bs-topo { grid-area: 1 / 2; }
  & > .bs-nome-caixa { grid-area: 2 / 2; margin-top: 0; }
  & > .bs-hero-texto { grid-area: 3 / 2; }
  & > .bs-acoes { grid-area: 4 / 2; }
  & .bs-foto-hero { grid-area: 1 / 1 / 6 / 2; margin: 0 -4rem calc(var(--d) * -.6) 0; clip-path: polygon(0 0, 100% 0, 76% 100%, 0 100%); }
}`),
  formato("hero", "faixa", `
& { padding-bottom: calc(var(--d) + .5rem); }
& > .bs-nome-caixa { order: 1; }
& .bs-foto-hero { order: 2; flex: 1 1 15rem; margin: .2rem 0 .8rem; clip-path: polygon(0 var(--d), 100% 0, 100% calc(100% - var(--d)), 0 100%); }
& > .bs-hero-texto { order: 3; margin-top: 0; }
& > .bs-acoes { order: 4; }
@media (min-width: 1000px) {
  & { grid-template: auto auto minmax(20rem, 1fr) auto / minmax(0, 1fr) auto; min-height: min(100svh, 62rem); padding-bottom: calc(var(--d) + 1rem); }
  & > .bs-nome-caixa { grid-area: 2 / 1 / 3 / 3; }
  & .bs-nome { --base: min(15vw, 26svh / var(--linhas) * 1.6); }
  & .bs-foto-hero { grid-area: 3 / 1 / 4 / 3; margin: calc(var(--d) * -.1) 0 1.2rem; }
  & > .bs-hero-texto { grid-area: 4 / 1; }
  & > .bs-acoes { grid-area: 4 / 2; align-self: end; }
}`),

  formato("hero", "noite", `
& { padding-bottom: 0; background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-topo { color: inherit; }
& .bs-foto-hero { flex: 1 1 14rem; }
& .bs-linha::after { background: var(--d-accent-2); }
.bs[data-cp]:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .bs-hero[data-bs-f="noite"] .bs-botao { background: var(--d-bg); color: var(--d-text); }
@media (min-width: 1000px) {
  & .bs-foto-hero { margin: 0 -4rem calc(var(--d) * -.6) 0; grid-area: 1 / 1 / 6 / 2; clip-path: polygon(0 0, 100% 0, 76% 100%, 0 100%); }
  & { grid-template-columns: minmax(0, 1fr) minmax(0, 1.12fr); }
  & .bs-topo { grid-area: 1 / 2; }
  & .bs-menu { padding-inline: 0; background: none; }
  & > .bs-nome-caixa { grid-area: 2 / 2; }
  & > .bs-hero-texto { grid-area: 3 / 2; }
  & > .bs-acoes { grid-area: 4 / 2; }
}`),
  /* Com o traço na divisória, a abertura encosta à direita. */
  `
.bs[data-cp][data-bs-alinha="direita"] .bs-hero-texto { text-align: right; }
.bs[data-cp][data-bs-alinha="direita"] .bs-hero-p { margin-left: auto; max-width: 24rem; }
.bs[data-cp][data-bs-alinha="direita"] .bs-hero .bs-acoes { flex-direction: row-reverse; }
@media (max-width: 999px) {
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero:is([data-bs-f="faixa"], [data-bs-f="foto-inteira"]) { padding-bottom: calc(var(--d) + 4.5rem); }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] { grid-template-columns: 41vw minmax(0, 1fr); }
  .bs[data-cp-botao="sublinhado"][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] .bs-botao { font-size: .98rem; }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] > .bs-hero-texto { grid-column: 2; margin: .9rem var(--goteira) 0 0; }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] > .bs-acoes { grid-column: 2; flex-direction: column; align-items: flex-end; margin: 1.1rem var(--goteira) 0 0; }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] .bs-foto-hero { grid-column: 1; clip-path: polygon(0 0, 100% 0, 74% 100%, 0 100%); }
}
/* No computador o nome, o texto e os botões fecham na mesma margem; na tira, a foto passa para a esquerda, como no celular. */
@media (min-width: 1000px) {
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero > :is(.bs-hero-texto, .bs-acoes) { justify-self: end; margin-right: 0; }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero:is([data-bs-f="noite"], [data-bs-f="foto-inteira"], [data-bs-f="faixa"], [data-bs-f="tira"]) > :is(.bs-nome-caixa, .bs-hero-texto, .bs-acoes) { margin-right: var(--goteira); }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] { grid-template-columns: minmax(0, .62fr) minmax(0, 1fr) minmax(0, 1fr); }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] .bs-topo { grid-area: 1 / 2 / 2 / 4; padding-left: 10.5rem; }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] > :is(.bs-nome-caixa, .bs-hero-texto, .bs-acoes) { grid-column: 2 / 4; }
  .bs[data-cp][data-bs-alinha="direita"] .bs-hero[data-bs-f="tira"] .bs-foto-hero { grid-area: 1 / 1 / 6 / 2; margin-left: 0; margin-right: -9rem; clip-path: polygon(0 0, 100% 0, 60% 100%, 0 100%); }
}
`,
  formato("hero", "tira", `
@media (max-width: 999px) {
  & { display: grid; grid-template: auto auto auto 1fr / minmax(0, 1fr) 46vw; padding-bottom: calc(var(--d) + 1rem); }
  & .bs-topo { grid-area: 1 / 1 / 2 / -1; }
  & > .bs-nome-caixa { grid-area: 2 / 1 / 3 / -1; }
  & > .bs-hero-texto { grid-area: 3 / 1; margin-right: 0; align-self: start; }
  & > .bs-acoes { grid-area: 4 / 1; margin-right: 0; flex-direction: column; align-items: flex-start; align-self: start; }
  & .bs-foto-hero { grid-area: 3 / 2 / 5 / 3; min-height: 42svh; margin: .8rem 0 0; clip-path: polygon(26% 0, 100% 0, 100% 100%, 0 100%); }
  .bs[data-cp]:not([data-cp-botao="sublinhado"]) .bs-hero[data-bs-f="tira"] .bs-botao { padding-inline: 1.3rem; }
  .bs[data-cp-botao="sublinhado"] .bs-hero[data-bs-f="tira"] .bs-botao { font-size: 1.02rem; white-space: nowrap; }
  & .bs-foto-hero[data-bs-padrao] img { object-position: 62% 40%; }
}
@media (min-width: 1000px) {
  & { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, .62fr); }
  & > .bs-nome-caixa { grid-area: 2 / 1 / 3 / 3; }
  & > .bs-hero-texto { grid-area: 3 / 1 / 4 / 3; }
  & > .bs-acoes { grid-area: 4 / 1 / 5 / 3; }
  & .bs-foto-hero { grid-area: 1 / 3 / 6 / 4; margin-left: -9rem; clip-path: polygon(40% 0, 100% 0, 100% 100%, 0 100%); }
}`),

  /* Com o fio na divisória, a foto se solta das bordas e vira uma peça cortada nos quatro lados. */
  `
@media (max-width: 999px) {
  .bs[data-cp][data-cp-divisoria="fio"] .bs-hero .bs-foto-hero { margin-inline: var(--goteira); clip-path: polygon(0 var(--d), 100% 0, 100% calc(100% - var(--d)), 0 100%); }
  .bs[data-cp][data-cp-divisoria="fio"] .bs-hero:is([data-bs-f="corte"], [data-bs-f="noite"]) .bs-foto-hero { margin-bottom: calc(var(--d) + .4rem); }
  .bs[data-cp][data-cp-divisoria="fio"] .bs-hero[data-bs-f="foto-inteira"] .bs-foto-hero { margin-right: 0; margin-left: calc(var(--goteira) * 2.4); clip-path: polygon(16% 0, 100% 0, 100% calc(100% - var(--d)), 0 100%); }
  .bs[data-cp][data-cp-divisoria="fio"] .bs-hero[data-bs-f="tira"] .bs-foto-hero { margin-inline: 0 var(--goteira); clip-path: polygon(26% 0, 100% 0, 74% 100%, 0 100%); }
}
`,

  formato("manifesto", "escuro", `
& { --fundo-s: var(--d-accent-2); --tinta-s: var(--d-accent-3); text-align: right; }
& .bs-lide { max-width: 26rem; margin-left: auto; }`),
  formato("manifesto", "recado", `
& { --fundo-s: var(--d-bg); padding-block: calc(var(--d) + var(--d-sec-y) * .4) calc(var(--d) + var(--d-sec-y) * .4); }
& .bs-titulo { font-size: clamp(2rem, 8.6vw, 3.6rem); }
& .bs-lide { padding-left: 1.4rem; border-left: .7rem solid var(--d-accent-2); }
@media (min-width: 720px) { & .bs-caixa:has(.bs-lide) { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; } }`),

  formato("servicos", "tabela", `
& { --fundo-s: var(--d-bg-elev); --tinta-s: var(--d-text); }
& .bs-servicos-lista { gap: 0; border-bottom: 3px solid currentColor; }
& .bs-servicos-lista li { align-items: baseline; padding-block: .8rem; border-top: 3px solid currentColor; }
& .bs-servicos-lista h3 { font-size: clamp(1.3rem, 5.4vw, 1.9rem); }
& .bs-preco { padding: 0; background: none; color: inherit; clip-path: none; font-family: var(--d-display); font-size: clamp(1.4rem, 5.8vw, 2rem); font-weight: 900; font-style: italic; letter-spacing: -.02em; }
@media (min-width: 720px) { & .bs-servicos-lista { gap: 0 4rem; } }`),
  formato("servicos", "blocos", `
& { --fundo-s: var(--d-bg); --tinta-s: var(--d-text); }
& .bs-servicos-lista { grid-template-columns: 1fr 1fr; gap: .7rem .1rem; margin-inline: -.4rem; }
& .bs-servicos-lista li { grid-template: auto 1fr auto / minmax(0, 1fr); align-items: start; gap: .3rem; padding: 1.1rem 1.5rem 1.1rem 1.7rem; background: var(--placa, var(--d-bg-elev)); clip-path: polygon(1.1rem 0, 100% 0, calc(100% - 1.1rem) 100%, 0 100%); }
& .bs-servicos-lista li:nth-child(4n + 2), & .bs-servicos-lista li:nth-child(4n + 3) { background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-servicos-lista h3 { font-size: clamp(1.2rem, 5vw, 2rem); }
& .bs-servico-texto { font-size: 1rem; line-height: 1.3; }
& .bs-preco { grid-row: 3; justify-self: start; margin-top: .6rem; padding: 0; background: none; color: inherit; clip-path: none; font-size: 1.35rem; white-space: normal; }
@media (min-width: 1000px) { & .bs-servicos-lista { grid-template-columns: repeat(4, 1fr); } & .bs-servicos-lista li { min-height: 13rem; } & .bs-servicos-lista li:nth-child(n) { background: var(--placa, var(--d-bg-elev)); color: var(--d-text); } & .bs-servicos-lista li:nth-child(8n + 2), & .bs-servicos-lista li:nth-child(8n + 4), & .bs-servicos-lista li:nth-child(8n + 5), & .bs-servicos-lista li:nth-child(8n + 7) { background: var(--d-accent-2); color: var(--d-accent-3); } }`),
  formato("servicos", "cartaz", `
& { --fundo-s: var(--d-bg-elev); --tinta-s: var(--d-text); }
& .bs-servicos-lista { grid-template-columns: 1fr; gap: 1.3rem; }
& .bs-servicos-lista li { grid-template-columns: minmax(0, 1fr); justify-items: start; gap: .35rem; }
& .bs-servicos-lista li:nth-child(even) { justify-items: end; text-align: right; }
& .bs-servicos-lista h3 { font-size: clamp(2rem, 9.6vw, 5rem); line-height: .96; }
& .bs-preco { background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-servico-texto { display: contents; }
@media (min-width: 720px) { & .bs-servicos-lista li { grid-template-columns: auto auto; justify-content: start; align-items: center; column-gap: 2rem; } & .bs-servicos-lista li:nth-child(even) { justify-content: end; } & .bs-servico-texto { display: block; grid-column: 1 / -1; } }`),

  formato("ritual", "numerao", `
& { --fundo-s: var(--d-bg); }
& .bs-ritual-lista li { grid-template-columns: 5rem minmax(0, 1fr); align-items: center; margin-top: 0; }
& .bs-passo { width: auto; height: auto; place-items: center start; background: none; clip-path: none; font-size: 7.2rem; line-height: .86; letter-spacing: -.06em; }
@media (min-width: 720px) { & .bs-ritual-lista li { grid-template-columns: minmax(0, 1fr); align-content: start; } & .bs-passo { font-size: 13rem; } }`),
  formato("ritual", "cartoes", `
& { --fundo-s: var(--d-bg); }
& .bs-ritual-lista { gap: .7rem; margin-inline: -.6rem; }
& .bs-ritual-lista li { grid-template-columns: 2.4rem minmax(0, 1fr); margin-top: 0; padding: 1.3rem 1.8rem 1.4rem 2.2rem; background: var(--placa, var(--d-bg-elev)); clip-path: polygon(1.4rem 0, 100% 0, calc(100% - 1.4rem) 100%, 0 100%); }
& .bs-ritual-lista li:nth-child(even) { background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-passo { width: auto; height: auto; place-items: start; background: none; clip-path: none; font-size: 2.2rem; }
@media (min-width: 720px) { & .bs-ritual-lista { gap: 0; } & .bs-ritual-lista li { grid-template-columns: minmax(0, 1fr); padding: 2.4rem 3rem 2.6rem 3.4rem; clip-path: polygon(2.2rem 0, 100% 0, calc(100% - 2.2rem) 100%, 0 100%); } & .bs-ritual-lista li + li { margin-left: -1.6rem; } & .bs-passo { font-size: 3.6rem; } }`),

  formato("galeria", "pares", `
& .bs-galeria-lista { --corte: 1.5rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem .5rem; width: auto; margin: 1.4rem var(--goteira) 0; }
& .bs-galeria-lista li { margin: 0; }
& .bs-galeria-lista li:first-child { grid-column: 1 / -1; }
& .bs-galeria-lista .bs-quadro { height: 52vw; clip-path: polygon(var(--corte) 0, 100% 0, calc(100% - var(--corte)) 100%, 0 100%); }
& .bs-galeria-lista li:first-child .bs-quadro { height: 78vw; }
& .bs-corte { position: static; display: block; width: auto; padding: .7rem 0 0; transform: none; }
& .bs-corte h3 { font-size: 1.35rem; }
& .bs-galeria-lista li:first-child h3 { font-size: 2.1rem; }
& .bs-corte-servico { display: grid; margin-top: .2rem; }
& :is(.bs-corte-selo, .bs-corte-servico span, .bs-corte-servico b) { grid-area: auto; justify-self: start; }
@media (min-width: 720px) {
  & .bs-galeria-lista { --corte: 2.6rem; grid-template-columns: repeat(4, 1fr); gap: 1.8rem 0; }
  & .bs-galeria-lista li:nth-child(n) { grid-column: auto; }
  & .bs-galeria-lista li:first-child { grid-area: 1 / 1 / 3 / 3; }
  & .bs-galeria-lista .bs-quadro { height: 17rem; }
  & .bs-galeria-lista li:first-child .bs-quadro { height: 42.5rem; clip-path: polygon(6rem 0, 100% 0, calc(100% - 6rem) 100%, 0 100%); }
  & .bs-corte { padding-inline: .3rem 1rem; }
}`),
  formato("galeria", "tira", `
& .bs-galeria-lista { --corte: 2.6rem; display: flex; gap: 0; width: auto; margin: 1.4rem 0 0; padding-inline: var(--goteira); overflow-x: auto; scroll-snap-type: x proximity; scroll-padding-inline: var(--goteira); scrollbar-width: none; }
& .bs-galeria-lista::-webkit-scrollbar { display: none; }
& .bs-galeria-lista li:nth-child(n) { flex: 0 0 70vw; margin: 0; scroll-snap-align: start; }
& .bs-galeria-lista li + li { margin-left: -1.9rem; }
& .bs-galeria-lista li:nth-child(n) .bs-quadro { height: 96vw; clip-path: polygon(var(--corte) 0, 100% 0, calc(100% - var(--corte)) 100%, 0 100%); }
& .bs-corte { position: static; display: block; width: auto; padding: .8rem 2.8rem 0 .2rem; transform: none; }
& .bs-corte-servico { display: grid; margin-top: .2rem; }
& :is(.bs-corte-selo, .bs-corte-servico span, .bs-corte-servico b) { grid-area: auto; justify-self: start; }
@media (min-width: 720px) { & .bs-galeria-lista { --corte: 5rem; } & .bs-galeria-lista li:nth-child(n) { flex-basis: 30rem; } & .bs-galeria-lista li + li { margin-left: -4.2rem; } & .bs-galeria-lista li:nth-child(n) .bs-quadro { height: 36rem; } & .bs-corte { padding-right: 5.4rem; } }`),

  formato("barbeiros", "alternado", `
& .bs-barbeiros-lista { grid-template-columns: 1fr; gap: 1rem; }
& .bs-barbeiros-lista li { grid-template: auto / 1.15fr 1fr; align-items: center; gap: 1.2rem; }
& .bs-barbeiros-lista .bs-quadro { height: 62vw; }
& .bs-barbeiros-lista li:nth-child(odd) .bs-quadro { margin: 0 0 0 calc(-1 * var(--goteira)); }
& .bs-barbeiros-lista li:nth-child(even) { grid-template-columns: 1fr 1.15fr; }
& .bs-barbeiros-lista li:nth-child(even) .bs-quadro { order: 2; margin: 0 calc(-1 * var(--goteira)) 0 0; }
& .bs-barbeiro-texto h3 { min-height: 0; }
@media (min-width: 720px) { & .bs-barbeiros-lista li { gap: 3rem; } & .bs-barbeiros-lista .bs-quadro { height: 27rem; } }`),
  formato("barbeiros", "faixa", `
& .bs-barbeiros-lista { grid-template-columns: 1fr; gap: 1.6rem; }
& .bs-barbeiros-lista li:nth-child(n) .bs-quadro { width: 100vw; height: 82vw; max-height: none; margin: 0 0 0 calc(50% - 50vw); clip-path: polygon(0 var(--d), 100% 0, 100% calc(100% - var(--d)), 0 100%); }
& .bs-barbeiros-lista li + li { margin-top: .4rem; }
& .bs-barbeiros-lista li { gap: 0; }
/* O texto ocupa o vão que o corte abre à direita, embaixo de cada foto. */
& .bs-barbeiro-texto { width: 56%; margin: calc(var(--d) * -.32) 0 0 auto; text-align: right; }
& .bs-barbeiro-texto h3 { min-height: 0; }
@media (min-width: 720px) {
  & .bs-barbeiros-lista { grid-template-columns: 1fr 1fr; gap: 0; margin-inline: calc(50% - 50vw); }
  & .bs-barbeiros-lista li:nth-child(n) { margin: 0; }
  & .bs-barbeiros-lista li:nth-child(n) .bs-quadro { width: auto; height: 38rem; margin: 0; }
  & .bs-barbeiros-lista li:nth-child(odd) .bs-quadro { clip-path: polygon(0 var(--d), 100% calc(var(--d) / 2), 100% calc(100% - var(--d) / 2), 0 100%); }
  & .bs-barbeiros-lista li:nth-child(even) .bs-quadro { clip-path: polygon(0 calc(var(--d) / 2), 100% 0, 100% calc(100% - var(--d)), 0 calc(100% - var(--d) / 2)); }
  & .bs-barbeiros-lista li .bs-barbeiro-texto { margin-top: calc(var(--d) * -.14); padding-right: var(--goteira); }
  & .bs-barbeiros-lista li:nth-child(even) .bs-barbeiro-texto { margin-top: calc(var(--d) * -.64); }
}`),

  formato("agendamento", "botao", `
& { --fundo-s: var(--d-bg); --tinta-s: var(--d-text); }
& .bs-titulo { font-size: clamp(2.1rem, 9vw, 4rem); }
& .bs-botao { width: calc(100% + 2 * var(--goteira) + 2rem); margin: 1.6rem 0 0 calc(-1 * var(--goteira) - 1rem); min-height: 9rem; padding-inline: calc(var(--goteira) + 1rem); justify-content: flex-start; background: var(--d-accent-2); color: var(--d-accent-3); clip-path: polygon(0 1.6rem, 100% 0, 100% calc(100% - 1.6rem), 0 100%); font-family: var(--d-display); font-size: clamp(2.2rem, 10.5vw, 6rem); font-weight: 900; font-style: italic; letter-spacing: -.03em; line-height: 1; text-align: left; }
@media (min-width: 720px) { & .bs-botao { width: 100vw; margin-left: calc(50% - 50vw); min-height: 14rem; padding-inline: max(var(--goteira), calc(50vw - 38rem)); clip-path: polygon(0 3rem, 100% 0, 100% calc(100% - 3rem), 0 100%); } }`),
  formato("agendamento", "centro", `
& { --fundo-s: var(--d-bg); --tinta-s: var(--d-text); text-align: center; }
& .bs-titulo { font-size: clamp(2.6rem, 12vw, 6rem); }
& .bs-botao { background: var(--d-accent-2); color: var(--d-accent-3); }`),

  formato("contato", "foto-antes", `
& { padding-top: 0; }
& .bs-quadro { order: -1; margin-top: 0; clip-path: polygon(0 0, 100% 0, 100% calc(100% - var(--d)), 0 100%); }
& .bs-contato-corpo { margin-top: 1.2rem; }`),
  formato("contato", "escuro", `
& { --fundo-s: var(--d-accent-2); --tinta-s: var(--d-accent-3); }
& .bs-quadro { height: 62vw; }
& .bs-dados { grid-template-columns: 1fr 1fr; }
& .bs-dados > [data-bs-dado="endereco"] { grid-column: 1 / -1; }
& .bs-dados dd { font-size: 1.1rem; }
& [data-bs-dado="endereco"] dd { font-size: clamp(1.6rem, 7vw, 3rem); }
& .bs-botao { background: var(--d-bg); color: var(--d-text); }
@media (min-width: 1000px) {
  & .bs-caixa { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
  & .bs-quadro { order: -1; width: auto; height: auto; min-height: 30rem; margin: 0 0 0 calc(50% - 25vw - 50%); clip-path: polygon(0 0, 100% 0, 78% 100%, 0 100%); }
}`),
].join("\n");
