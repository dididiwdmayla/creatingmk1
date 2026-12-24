/**
 * `risca`: um corte na diagonal, sempre no mesmo ângulo, separa foto de
 * informação da abertura ao rodapé. `--t` é a tangente (12,4°) e `--d` a
 * altura que o corte sobe de uma borda à outra da tela.
 *
 * Regra que vale em qualquer ordem de seções: toda seção tem o topo cortado,
 * sobe `--d` por cima da anterior e reserva `--d` de respiro embaixo.
 */
export const RISCA_CSS = `
.bs { --t: .22; --d: calc(100vw * var(--t)); --ang: -12.4deg; --av: .63; }
.bs .bs-secao { margin-top: calc(-1 * var(--d)); padding-block: calc(var(--d) + var(--d-sec-y) * .8) calc(var(--d) + var(--d-sec-y) * .7); background: var(--fundo-s, var(--d-bg)); color: var(--tinta-s, var(--d-text)); clip-path: polygon(0 var(--d), 100% 0, 100% 100%, 0 100%); }
.bs :is(.bs-titulo, h3) { font-weight: 900; font-style: italic; letter-spacing: -.02em; }
.bs .bs-titulo { font-size: clamp(2.5rem, 11vw, 6.5rem); line-height: .98; }
.bs .bs-lide { margin-top: 1rem; font-size: 1.2rem; }
.bs .bs-botao { padding-inline: 2rem; font-size: 1.15rem; clip-path: polygon(.75rem 0, 100% 0, calc(100% - .75rem) 100%, 0 100%); }

.bs .bs-hero { display: flex; flex-direction: column; min-height: 100svh; }
.bs .bs-foto-hero { order: 9; flex: 1 0 20rem; }
.bs .bs-hero > :is(.bs-nome-caixa, .bs-hero-texto, .bs-acoes) { margin-inline: var(--goteira); }
.bs .bs-nome-caixa { position: relative; }
.bs .bs-nome { --base: min(25vw, 13rem); position: relative; width: fit-content; max-width: 100%; margin-left: -.03em; font-weight: 900; font-style: italic; line-height: .9; letter-spacing: calc(-.02em + var(--d-hero-espaco)); padding-block: .06em .1em; }
.bs[data-bs-alinha="centro"] .bs-nome { margin-inline: auto; }
.bs[data-bs-alinha="direita"] .bs-nome { margin-inline: auto 0; }
/* Uma risca fina corta CADA linha pelo meio, no ângulo da página: letra cortada
   de propósito, e não falha numa palavra só. */
.bs .bs-linha { position: relative; }
.bs .bs-linha::after { content: ""; position: absolute; left: -2%; width: 104%; top: 50%; height: max(2px, .045em); background: var(--d-bg); transform: rotate(var(--ang)); }
@keyframes bs-risca { from { transform: rotate(var(--ang)) translateX(-105%); } }
@media (prefers-reduced-motion: no-preference) {
  .bs:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bs-linha::after { animation: bs-risca .5s .4s cubic-bezier(.6, 0, .2, 1) backwards; }
}
.bs .bs-hero-texto { margin-top: .9rem; }
.bs .bs-slogan { font-size: 1.35rem; font-weight: 700; line-height: 1.2; text-wrap: balance; }
.bs .bs-apoio { margin-top: .35rem; font-weight: 700; }
.bs .bs-hero-p { margin-top: .4rem; }
.bs .bs-hero .bs-acoes { margin-top: 1.1rem; position: relative; z-index: 1; }
.bs .bs-foto-hero { margin-top: calc(1.4rem - var(--d) * .35); clip-path: polygon(0 var(--d), 100% 0, 100% 100%, 0 100%); padding-bottom: 0; }

/* Serviços no preto: o preço vai num paralelogramo do mesmo ângulo. */
.bs .bs-servicos { --fundo-s: var(--d-accent-2); --tinta-s: var(--d-accent-3); }
.bs .bs-servicos-lista { margin-top: 1.8rem; display: grid; gap: 1.5rem; }
.bs .bs-servicos-lista li { display: grid; grid-template-columns: 1fr auto; align-items: center; gap: .1rem 1rem; }
.bs .bs-servicos-lista h3 { font-size: clamp(1.55rem, 6.6vw, 2.5rem); line-height: 1.02; }
.bs .bs-preco { padding: .5rem 1.15rem; background: var(--d-bg); color: var(--d-text); clip-path: polygon(.6rem 0, 100% 0, calc(100% - .6rem) 100%, 0 100%); font-size: 1.2rem; font-weight: 800; white-space: nowrap; }
.bs .bs-servico-texto { grid-column: 1; }
.bs .bs-servicos .bs-link { margin-top: 1.6rem; }

/* Galeria: cinco fotos que se encaixam, com a legenda deitada no corte entre elas. */
.bs .bs-galeria { --faixa: 5.4rem; --alto: 94vw; padding-bottom: calc(var(--d) + 1rem); }
.bs .bs-galeria .bs-caixa { width: 100%; }
.bs .bs-galeria-titulo { width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; }
.bs .bs-galeria-lista { margin-top: .75rem; }
.bs .bs-galeria-lista li { padding-bottom: 0; margin-bottom: calc(var(--faixa) - var(--d)); }
.bs .bs-galeria-lista .bs-quadro { height: var(--alto); clip-path: polygon(0 var(--d), 100% 0, 100% calc(100% - var(--d)), 0 100%); }
.bs .bs-galeria-lista .bs-quadro[data-bs-slot="galeria-2"][data-bs-padrao] img { object-position: 60% 85%; }
.bs .bs-galeria-lista .bs-quadro[data-bs-slot="galeria-3"][data-bs-padrao] img { object-position: 50% 48%; }
.bs .bs-corte { position: absolute; left: 0; top: calc(100% + var(--faixa) / 2); width: calc(100% / cos(12.4deg)); padding-inline: var(--goteira) calc(var(--goteira) + .5rem); transform: translateY(-50%) rotate(var(--ang)); transform-origin: 0 50%; display: grid; grid-template-columns: 1fr auto; align-items: baseline; gap: .1rem 1rem; line-height: 1.15; }
.bs .bs-corte h3 { grid-area: 1 / 1; font-size: clamp(1.6rem, 6.8vw, 2rem); line-height: 1.05; }
.bs .bs-corte-servico { display: contents; }
.bs .bs-corte-servico span { grid-area: 2 / 1; font-size: 1.1rem; font-weight: 600; }
.bs .bs-corte-servico b { grid-area: 1 / 2; justify-self: end; font-size: 1.35rem; font-weight: 800; }
.bs .bs-corte-selo { grid-area: 2 / 2; justify-self: end; font-size: 1.1rem; font-weight: 600; }

.bs .bs-ritual { --fundo-s: var(--d-bg-elev); }
.bs .bs-ritual-lista { margin-top: 1.8rem; display: grid; gap: 1.5rem; }
.bs .bs-ritual-lista li { display: grid; grid-template-columns: auto 1fr; gap: 1rem; }
.bs [data-bs-centro] .bs-ritual-lista li { justify-content: center; }
.bs .bs-passo { display: grid; place-items: center; width: 3.6rem; height: 3.2rem; background: var(--d-bg); clip-path: polygon(.7rem 0, 100% 0, calc(100% - .7rem) 100%, 0 100%); font-family: var(--d-display); font-weight: 900; font-style: italic; font-size: 1.8rem; line-height: 1; }
.bs .bs-ritual-lista h3 { font-size: 1.8rem; line-height: 1.1; }

/* Quem corta: duas fotos divididas pela mesma diagonal, virada de pé. */
.bs .bs-barbeiros { --corte: 3.4rem; }
.bs .bs-barbeiros-lista { margin-top: 1.6rem; display: grid; grid-template-columns: .82fr 1fr; gap: 0 1.2rem; }
.bs .bs-barbeiros-lista li { display: grid; grid-template-rows: auto 1fr; gap: 1rem; }
.bs .bs-barbeiros-lista .bs-quadro { height: 66vw; max-height: 34rem; }
.bs .bs-barbeiros-lista li:nth-child(odd) .bs-quadro { margin-left: calc(-1 * var(--goteira)); margin-right: calc(-.6rem - var(--corte) / 2 + 3px); clip-path: polygon(0 0, 100% 0, calc(100% - var(--corte)) 100%, 0 100%); }
.bs .bs-barbeiros-lista li:nth-child(even) .bs-quadro { margin-right: calc(-1 * var(--goteira)); margin-left: calc(-.6rem - var(--corte) / 2 + 3px); clip-path: polygon(var(--corte) 0, 100% 0, 100% 100%, 0 100%); }
.bs .bs-barbeiro-texto h3 { font-size: clamp(1.4rem, 6vw, 2.4rem); line-height: 1.02; min-height: 2.04em; }
.bs .bs-item-sub, .bs .bs-item-detalhe { margin-top: .4rem; font-weight: 700; }
.bs .bs-item-texto { margin-top: .4rem; }

.bs .bs-manifesto { --fundo-s: var(--d-bg-elev); }
.bs .bs-manifesto .bs-titulo { font-size: clamp(3rem, 14.5vw, 9rem); line-height: .94; }

.bs .bs-agendamento { --fundo-s: var(--d-accent-2); --tinta-s: var(--d-accent-3); }
.bs .bs-agendamento .bs-botao { margin-top: 1.6rem; min-height: 4rem; background: var(--d-bg); color: var(--d-text); font-size: 1.3rem; }

.bs .bs-contato { padding-bottom: 1.5rem; }
.bs .bs-dados { margin-top: 1.5rem; display: grid; gap: 1.1rem; }
.bs .bs-dados dt { font-weight: 600; }
.bs .bs-dados dd { font-size: 1.25rem; font-weight: 700; }
.bs [data-bs-dado="endereco"] dd { font-family: var(--d-display); font-weight: 900; font-style: italic; font-size: clamp(1.9rem, 8.4vw, 4rem); line-height: 1.02; letter-spacing: -.02em; text-wrap: balance; }
.bs [data-bs-dado="endereco"] a { text-decoration: none; }
.bs .bs-contato .bs-caixa { display: flex; flex-direction: column; }
.bs .bs-contato .bs-quadro { order: 2; width: 100vw; height: 84vw; max-height: 44rem; margin-top: calc(1.5rem - var(--d) * .4); margin-left: calc(50% - 50vw); clip-path: polygon(0 var(--d), 100% 0, 100% calc(100% - var(--d)), 0 100%); }
.bs .bs-contato .bs-acoes { margin-top: 1.6rem; position: relative; z-index: 1; }
.bs .bs-rodape { margin-top: 1rem; }

@media (min-width: 720px) {
  .bs { --t: .16; --ang: -9.1deg; }
  .bs .bs-corte { width: calc(100% / cos(9.1deg)); }
  .bs .bs-servicos-lista { grid-template-columns: 1fr 1fr; gap: 2.2rem 4rem; }
  .bs .bs-galeria { --alto: 46vw; }
  .bs .bs-galeria-lista { display: grid; grid-template-columns: repeat(6, 1fr); gap: .5rem; width: min(100% - 2 * var(--goteira), 84rem); margin: 2rem auto 0; --corte: 3rem; }
  .bs .bs-galeria-lista li { grid-column: span 2; margin: 0; }
  .bs .bs-galeria-lista li:nth-child(-n + 2) { grid-column: span 3; }
  .bs .bs-galeria-lista .bs-quadro { height: 24rem; clip-path: polygon(var(--corte) 0, 100% 0, calc(100% - var(--corte)) 100%, 0 100%); }
  .bs .bs-galeria-lista li:nth-child(-n + 2) .bs-quadro { height: 30rem; }
  .bs .bs-corte { position: static; width: auto; transform: none; padding: .9rem 1rem 1.6rem 0; }
  .bs .bs-ritual-lista { grid-template-columns: repeat(3, 1fr); }
  .bs .bs-ritual-lista li { margin-top: calc((2 - var(--i)) * 3rem); align-content: start; }
  .bs .bs-barbeiros-lista .bs-quadro { height: 34rem; }
  .bs .bs-barbeiros { --corte: 7rem; }
  .bs .bs-barbeiro-texto h3 { min-height: 0; }
}
@media (min-width: 1000px) {
  .bs .bs-hero { display: grid; grid-template-columns: minmax(0, 1.12fr) minmax(0, 1fr); grid-template-rows: auto 1fr auto auto 1fr; min-height: min(100svh, 60rem); padding-bottom: calc(var(--d) * .6); }
  .bs .bs-topo { grid-area: 1 / 1 / 2 / -1; z-index: 6; }
  .bs .bs-hero > .bs-nome-caixa { grid-area: 2 / 1; align-self: end; margin-right: 0; }
  .bs .bs-nome { --base: min(12vw, 34svh / var(--linhas) * 1.7); }
  .bs .bs-hero > .bs-hero-texto { grid-area: 3 / 1; max-width: 32rem; }
  .bs .bs-hero > .bs-acoes { grid-area: 4 / 1; }
  .bs .bs-foto-hero { grid-area: 1 / 2 / 6 / 3; margin: 0 0 calc(var(--d) * -.6) -4rem; clip-path: polygon(24% 0, 100% 0, 100% 100%, 0 100%); }
  .bs .bs-topo { color: var(--d-text); }
  .bs .bs-menu { background: var(--d-bg); padding-inline: 1rem; }
  .bs .bs-contato .bs-quadro { height: 44rem; }
}
`;
