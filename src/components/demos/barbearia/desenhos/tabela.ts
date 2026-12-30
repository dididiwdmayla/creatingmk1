/**
 * Tabela: a página é a tabela de preços da casa. Régua grossa de ponta a
 * ponta, casas sem vão, foto ocupando casa como se fosse item, e o número do
 * preço na maior letra da linha. Nada de sombra, canto redondo ou cartão.
 *
 * Movimento só dela: a régua preta corre da esquerda para a direita por cima
 * da régua azul, uma vez na abertura e depois conforme cada seção entra (só
 * `transform`). Parada, a página já tem a linha: a azul não se mexe.
 */
const REGUA = "var(--be-regua) solid var(--d-border)";

export const TABELA_CSS = `
.be { --be-l: var(--be-letra, .6); --be-regua: 3px; --be-borda: calc(-1 * var(--be-fora)); }
.be :is(h1, h2, h3) { font-weight: 900; letter-spacing: -.035em; }
.be .be-titulo { font-size: clamp(2.6rem, 12vw, 5.5rem); line-height: .92; }
.be h3 { font-size: 1.35rem; line-height: 1.05; letter-spacing: -.02em; }
.be .be-lide { font-size: 1.05rem; }
.be .be-lide, .be .be-sub { color: var(--d-muted); }
.be .be-sub { font-weight: 600; }
.be .be-botao { min-height: 3.5rem; border-width: var(--be-regua); font-weight: 800; font-size: 1.1rem; }
.be .be-botao:hover, .be .be-botao:active { background: var(--d-accent-2); border-color: var(--d-text); color: #11161b; }
.be .be-nav { border-bottom: ${REGUA}; }
.be .be-nav-nome { font-weight: 700; letter-spacing: -.02em; }
.be .be-nav-menu nav { border: ${REGUA}; }

.be .be-secao { position: relative; box-shadow: inset 0 var(--be-regua) 0 var(--d-accent-3); }
.be .be-secao::before { content: ""; position: absolute; inset: 0 0 auto; height: var(--be-regua); background: var(--d-border); transform-origin: 0 0; }
@keyframes be-corre { from { transform: scaleX(0); } }
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) { .be:not([data-d-anim="nenhuma"]) .be-secao::before { animation: be-corre linear backwards; animation-timeline: view(); animation-range: entry 0% entry 100%; } }
}

.be .be-hero-peca { display: grid; grid-template-columns: 57% 43%; margin-inline: var(--be-fora); }
.be { --be-alto: 100rem; }
.be .be-nome { order: -1; position: relative; grid-column: 1 / -1; padding: 1rem var(--be-borda) 1.15rem; line-height: .9; letter-spacing: calc(-.045em + var(--d-hero-espaco)); font-size: calc(var(--d-hero-escala) * min(8.5rem, var(--be-alto) / (var(--be-linhas) * .9), (100vw - 2 * var(--be-gutter)) / (max(3.4, var(--be-linha)) * (var(--be-l) - .045) * max(1, var(--d-hero-escala))))); }
.be .be-linha { display: block; white-space: nowrap; }
.be .be-nome::after, .be .be-hero-peca::after { content: ""; position: absolute; inset: auto 0 0; height: var(--be-regua); background: var(--d-border); transform-origin: 0 0; }
.be .be-hero-peca, .be .be-nome { box-shadow: inset 0 calc(-1 * var(--be-regua)) 0 var(--d-accent-3); }
.be .be-hero-peca { position: relative; }
@media (prefers-reduced-motion: no-preference) { .be:not([data-d-anim="nenhuma"]) :is(.be-nome, .be-hero-peca)::after { animation: be-corre .9s .1s cubic-bezier(.6,0,.2,1) backwards; } .be:not([data-d-anim="nenhuma"]) .be-hero-peca::after { animation-delay: .35s; } }
.be .be-hero .be-foto { min-height: 18.5rem; }
@media (max-width: 40rem) and (max-height: 50rem) { .be .be-hero .be-foto { min-height: 15rem; } }
/* Nome de três linhas não empurra o botão para fora da tela. */
@media (max-width: 40rem) { .be { --be-alto: max(9rem, 100svh - 36.75rem); } }
@media (max-width: 40rem) and (max-height: 50rem) { .be { --be-alto: max(9rem, 100svh - 33.1rem); } }
.be .be-hero .be-foto img { position: absolute; inset: 0; object-position: 62% 100%; }
.be .be-hero-precos { display: grid; grid-auto-rows: 1fr; border-left: ${REGUA}; margin-bottom: var(--be-regua); }
.be .be-hero-peca > .be-foto:last-child { grid-column: 1 / -1; }
.be .be-hero-precos li + li { border-top: ${REGUA}; }
.be .be-hero-precos li:nth-child(odd) { background: var(--d-accent-2); color: #11161b; }
.be .be-hero-precos a { display: grid; align-content: center; gap: .35rem; height: 100%; padding: .5rem .8rem; box-sizing: border-box; }
.be .be-hero-precos a > span:first-child { font-size: .95rem; font-weight: 700; line-height: 1.15; }
.be .be-hero-precos a:active { background: var(--d-text); color: var(--d-bg); }
.be .be-preco { display: flex; align-items: flex-start; font-weight: 900; line-height: .85; letter-spacing: -.045em; }
.be .be-preco small { flex: none; font-size: .95rem; font-weight: 800; line-height: 1; letter-spacing: -.01em; white-space: pre; }
.be .be-preco b { font-weight: 900; font-size: calc(min(3.2rem, 8.7rem / var(--digitos, 2))); }
.be .be-hero-texto { gap: .75rem; padding-block: 1.25rem 2.5rem; }
.be .be-hero-slogan, .be .be-hero-apoio { font-weight: 900; font-size: clamp(1.45rem, 6vw, 2.2rem); line-height: 1; letter-spacing: -.03em; text-wrap: balance; }
.be .be-hero-cidade { font-weight: 600; color: var(--d-muted); }
/* Celular: os botões ficam um embaixo do outro, à esquerda, longe do botão flutuante. Em tela baixa, o texto corrido espera por eles. */
@media (max-width: 40rem) { .be .be-hero .be-acoes { flex-direction: column; align-items: flex-start; } }
@media (max-width: 40rem) and (max-height: 50rem) { .be .be-hero-texto :is(.be-hero-p, .be-hero-cidade) { order: 1; } }

.be .be-servicos { padding-block: 0; }
.be .be-servicos-topo { display: grid; grid-template-columns: 57% 43%; margin-inline: var(--be-fora); }
.be .be-servicos .be-cabeca { align-content: end; padding: 1.75rem .5rem 1rem var(--be-borda); }
.be .be-servicos .be-foto { min-height: 11rem; border-left: ${REGUA}; }
.be .be-servicos .be-foto img { position: absolute; inset: 0; object-position: 40% 45%; }
.be .be-lista { margin-inline: var(--be-fora); }
.be .be-servico { border-top: ${REGUA}; }
.be .be-servico-corpo { display: grid; grid-template-columns: 1fr 8.5rem; height: 100%; }
.be .be-servico-topo { display: contents; }
.be .be-servico h3 { padding: 1.1rem 1rem 0 var(--be-borda); }
.be .be-servico .be-preco { grid-area: 1 / 2 / 4 / 3; display: grid; grid-template-columns: auto auto; place-content: center start; padding: .75rem .4rem .75rem .9rem; border-left: ${REGUA}; background: var(--d-accent-2); color: #11161b; white-space: normal; }
.be .be-servico .be-preco small { font-size: .9rem; text-align: left; }
.be .be-servico .be-preco small:first-child { grid-column: 1 / -1; margin-bottom: .3rem; }
.be .be-servico .be-preco b { font-size: calc(min(4rem, 9rem / var(--digitos, 2))); }
.be .be-servico-texto { grid-column: 1; padding: .35rem 1rem 0 var(--be-borda); color: var(--d-muted); line-height: 1.35; }
.be .be-servico-texto:last-child { padding-bottom: 1.1rem; }
.be .be-servico-agendar { grid-column: 1; justify-self: start; display: inline-flex; align-items: center; min-height: 2.75rem; margin: .75rem 0 1.1rem var(--be-borda); padding-inline: 1.1rem; border: 2px solid var(--d-text); font-weight: 800; transition: background-color .2s, color .2s; }
.be .be-servico-agendar:is(:hover, :active) { background: var(--d-text); color: var(--d-bg); }
.be .be-servicos .be-caixa > .be-botao, .be .be-equipe .be-caixa > .be-botao, .be .be-agendamento .be-caixa > .be-botao, .be .be-rapido .be-botao { display: flex; margin: 0 var(--be-fora); min-height: 4.75rem; border: 0; border-top: ${REGUA}; border-radius: 0; font-size: 1.3rem; }

.be .be-equipe { padding-block: 0; }
.be .be-equipe .be-caixa > .be-botao { background: var(--d-accent-2); color: #11161b; }
.be .be-equipe .be-caixa > .be-botao:is(:hover, :active) { background: #11161b; color: #fff; }
.be .be-equipe .be-cabeca { padding-block: 1.75rem 1.25rem; }
.be .be-equipe-lista { margin-inline: var(--be-fora); }
.be .be-equipe-lista > li { display: grid; grid-template-columns: 43% 57%; min-height: 11.5rem; border-top: ${REGUA}; }
.be .be-equipe .be-foto { border-right: ${REGUA}; }
.be .be-equipe .be-foto img { position: absolute; inset: 0; object-position: 50% 30%; }
.be .be-equipe [data-be-foto="equipe-2"] img { object-position: 45% 70%; }
.be .be-equipe-texto { display: grid; align-content: center; gap: .3rem; padding: 1rem var(--be-borda) 1rem 1.1rem; }
.be .be-equipe-texto h3 { font-size: 1.9rem; }

.be .be-agendamentoRapido { padding-block: 0; }
.be .be-rapido .be-foto { height: min(25rem, 55svh); margin-inline: var(--be-fora); border-bottom: ${REGUA}; margin-top: var(--be-regua); }
.be .be-rapido .be-foto img { object-position: 70% 40%; }
.be .be-rapido .be-cabeca { padding-block: 1.5rem; }

.be .be-agendamento { padding-block: 0; background: var(--d-bg-alt); }
.be .be-agendamento .be-cabeca { padding-block: 1.75rem 1.25rem; }
.be .be-passos { display: grid; grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr)); margin-inline: var(--be-fora); border-top: ${REGUA}; background: var(--d-bg); }
.be .be-passos > li { display: grid; align-content: start; gap: .75rem; min-width: 0; padding: 1rem .75rem 1.4rem; }
.be .be-passos > li:first-child { padding-left: var(--be-borda); }
.be .be-passos > li + li { border-left: ${REGUA}; }
.be .be-passo-numero { font-weight: 900; font-size: 5.5rem; line-height: .8; letter-spacing: -.05em; }
.be .be-passos h3 { font-size: 1.15rem; }
.be .be-passos p { margin-top: .3rem; font-size: .95rem; line-height: 1.35; color: var(--d-muted); }

.be .be-ritual { background: var(--d-accent-2); color: #11161b; }
.be .be-frase { font-weight: 900; font-size: clamp(2.9rem, 13.6vw, 8rem); line-height: .9; letter-spacing: -.045em; text-wrap: balance; }
.be .be-frase-nota { margin-top: 1.25rem; font-weight: 700; }

.be .be-filosofia { background: #11161b; color: #fff; }
.be .be-filosofia .be-lide { color: #d5dde3; }
.be .be-principios { margin-top: 1.5rem; }
.be .be-principios > li { display: grid; align-content: start; gap: .3rem; padding-block: 1.2rem; border-top: var(--be-regua) solid #fff; }
.be .be-principios > li:last-child { padding-bottom: 0; }
.be .be-principios h3 { font-size: 1.7rem; color: var(--d-accent-2); }
.be .be-principios .be-sub { color: #d5dde3; }

.be .be-falas { display: grid; margin-top: 1.5rem; }
.be .be-falas > li { padding-block: 1.25rem; border-top: ${REGUA}; }
.be .be-falas blockquote { font-size: 1.3rem; font-weight: 700; line-height: 1.25; letter-spacing: -.01em; }
.be .be-falas p { display: flex; flex-wrap: wrap; gap: .25rem .75rem; margin-top: .6rem; }

.be .be-contato { padding-top: 0; }
.be .be-contato .be-foto { height: 14rem; margin-inline: var(--be-fora); margin-top: var(--be-regua); border-bottom: ${REGUA}; }
.be .be-contato .be-foto img { object-position: 60% 28%; }
.be .be-contato-corpo { gap: 0; }
.be .be-contato .be-titulo { padding-block: 1.75rem 1.25rem; }
.be .be-dados { gap: 0; margin-inline: var(--be-fora); }
.be .be-dados > div { display: grid; grid-template-columns: calc(var(--be-borda) + 6rem) 1fr; border-top: ${REGUA}; }
.be .be-dados dt { padding: 1rem .5rem 1rem var(--be-borda); font-weight: 600; font-size: 1rem; line-height: 1.5; color: var(--d-muted); }
.be .be-dados dd { padding: 1rem var(--be-borda) 1rem .9rem; border-left: ${REGUA}; font-weight: 800; font-size: 1.15rem; line-height: 1.3; }
.be .be-contato .be-acoes { gap: 0; margin-inline: var(--be-fora); border-top: ${REGUA}; border-bottom: ${REGUA}; }
.be .be-contato .be-acoes .be-botao { flex: 1; min-height: 4.75rem; border: 0; }
.be .be-rodape { padding-block: 1.75rem 5rem; }
.be .be-rodape-nome { font-weight: 900; font-size: clamp(1.8rem, 8vw, 4rem) !important; line-height: .95; letter-spacing: -.04em; margin-bottom: .75rem !important; }

@media (max-width: 24rem) { .be .be-hero .be-botao { padding-inline: 1rem; font-size: 1rem; } }

@media (min-width: 56rem) {
  .be { --be-regua: 4px; }
  .be h3 { font-size: 1.6rem; }
  .be .be-hero-grade { display: grid; grid-template-columns: 1fr; }
  .be .be-hero-peca { grid-template-columns: 1.35fr 1fr 17rem; grid-template-rows: 1fr auto; min-height: clamp(36rem, 100svh - 3.75rem, 50rem); }
  .be .be-hero-peca::before { content: ""; grid-area: 1 / 1; width: 46vw; height: 0; }
  .be .be-nome { grid-area: 1 / 1; align-self: start; padding: 2rem 1.5rem 0 var(--be-borda); font-size: calc(var(--d-hero-escala) * min(10rem, (52vw - 4rem) / (max(3.4, var(--be-linha)) * (var(--be-l) - .045) * max(1, var(--d-hero-escala))))); }
  .be .be-nome { box-shadow: none; }
  .be .be-nome::after { display: none; }
  .be .be-hero .be-foto { grid-area: 1 / 2 / 3 / 3; border-left: ${REGUA}; }
  .be .be-hero-precos { grid-area: 1 / 3 / 3 / 4; }
  .be .be-hero-precos a { padding-inline: 1.5rem; gap: .5rem; }
  .be .be-hero-precos a > span:first-child { font-size: 1.15rem; }
  .be .be-hero-precos .be-preco b { font-size: calc(min(6rem, 15rem / var(--digitos, 2))); }
  .be .be-hero-grade > * { grid-area: 1 / 1; }
  .be .be-hero-texto { align-self: end; justify-self: start; width: min(34rem, max(46vw, (100vw - 17rem) * .574) - var(--be-borda) - 1.5rem); gap: 1rem; padding-bottom: 2.5rem; }
  .be .be-hero-slogan, .be .be-hero-apoio { font-size: min(3.1rem, 4.2vw); line-height: .95; }

  .be .be-servicos .be-foto { min-height: 17rem; }
  .be .be-servicos .be-cabeca { padding-bottom: 2rem; }
  .be .be-titulo { font-size: 6rem; }
  .be .be-lista { display: grid; grid-template-columns: 1fr 1fr; }
  .be .be-servico-corpo { grid-template-columns: 1fr 13rem; }
  .be .be-servico:nth-child(even) { --be-borda: 1.75rem; border-left: ${REGUA}; }
  .be .be-servico:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .be .be-servico h3 { padding-top: 1.75rem; }
  .be .be-servico .be-preco { padding-left: 1.5rem; }
  .be .be-servico-agendar { margin-block: 1.25rem 1.75rem; }
  .be .be-servico .be-preco b { font-size: calc(min(7rem, 14rem / var(--digitos, 2))); }
  .be .be-servico .be-preco small { font-size: 1.15rem; }

  .be :is(.be-equipe, .be-agendamento) .be-cabeca { padding-block: 2.75rem 2rem; }
  .be .be-equipe-lista { display: grid; grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .be .be-equipe-lista > li { grid-template-columns: 1fr; grid-template-rows: 26rem auto; align-content: start; }
  .be .be-equipe-lista > li + li { border-left: ${REGUA}; }
  .be .be-equipe .be-foto { border-right: 0; border-bottom: ${REGUA}; }
  .be .be-equipe-texto { padding: 1.5rem 1.5rem 2rem; }
  .be .be-equipe-lista > li:first-child .be-equipe-texto { padding-left: var(--be-borda); }
  .be .be-equipe-texto h3 { font-size: 2.6rem; }

  .be .be-rapido { display: grid; grid-template-columns: 1fr 1fr; margin-inline: var(--be-fora); padding-top: var(--be-regua); }
  .be .be-rapido .be-foto { height: 34rem; margin: 0; border: 0; border-right: ${REGUA}; }
  .be .be-rapido > div:last-child { display: grid; grid-template-rows: 1fr auto; }
  .be .be-rapido .be-cabeca { align-content: center; padding: 2rem 2.5rem; }
  .be .be-rapido .be-botao { margin: 0; min-height: 6rem; font-size: 1.6rem; }

  .be .be-passos > li { padding: 1.75rem 1.5rem 2.25rem; gap: 1.5rem; }
  .be .be-passo-numero { font-size: 10rem; }
  .be .be-passos h3 { font-size: 1.9rem; }
  .be .be-passos p { font-size: 1.1rem; }

  .be .be-principios { display: grid; grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); gap: 0 2.5rem; margin-top: 2.5rem; }
  .be .be-principios h3 { font-size: 2.3rem; }
  .be .be-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); gap: 0 2.5rem; }

  .be .be-contato-grade { display: grid; grid-template-columns: 1fr 1fr; width: 100%; }
  .be .be-contato .be-foto { height: auto; min-height: 32rem; margin: var(--be-regua) 0 0; border-right: ${REGUA}; }
  .be .be-contato .be-foto img { position: absolute; inset: 0; }
  .be .be-contato-corpo { --be-borda: 2.5rem; padding-top: var(--be-regua); align-content: end; }
  .be .be-contato .be-titulo { padding: 2.5rem 2.5rem 2rem; }
  .be .be-contato-corpo :is(.be-dados, .be-acoes) { margin-inline: 0; }
}
`;
