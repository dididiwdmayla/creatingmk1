/**
 * `lateral`: a tela é dividida de cima a baixo. Na coluna estreita, encostada
 * na borda, vai uma tira de fotos; na larga, o texto. Nos serviços a tira fica
 * parada (`sticky`) enquanto a lista passa; na galeria os papéis se trocam e a
 * foto toma a coluna larga. Seção sem foto não tem coluna: ela é um bloco
 * inteiro, para nunca sobrar uma faixa vazia.
 *
 * A coluna estreita fica à direita: é onde mora o botão fixo de WhatsApp, que
 * assim cai sobre a foto e não sobre preço.
 */
export const LATERAL_CSS = `
.bs { --lado: 38vw; --ar: clamp(1rem, 4vw, 4.5rem); --av: .545; }
.bs .bs-secao { display: grid; grid-template-columns: minmax(0, 1fr); position: relative; border-top: 1px solid var(--d-border); }
.bs :is(.bs-servicos, .bs-barbeiros) { padding-right: var(--lado); }
.bs .bs-caixa { position: static; width: 100%; padding: var(--d-sec-y) var(--ar); }
.bs .bs-lado { position: absolute; z-index: 1; inset: 0 0 0 auto; width: var(--lado); overflow: visible; }
.bs .bs-lado > img { position: sticky; inset: auto; top: 0; height: 100svh; max-height: 100%; }
.bs .bs-tira { position: sticky; top: 0; display: grid; grid-auto-rows: 1fr; gap: 4px; height: 100svh; max-height: 100%; }
.bs .bs-titulo { font-size: clamp(2.35rem, 9.6vw, 5rem); line-height: 1.06; letter-spacing: -.015em; }
.bs .bs-lide { margin-top: 1.1rem; font-size: 1.15rem; color: var(--d-muted); }
.bs h3 { line-height: 1.12; }
.bs .bs-link { text-decoration-color: var(--d-accent-2); }

/* Abertura: três fotos na tira e o texto em três andares, na mesma altura delas. */
.bs .bs-hero { display: grid; grid-template-columns: minmax(0, 1fr) var(--lado); grid-template-rows: repeat(3, minmax(auto, 1fr)); row-gap: 4px; min-height: 100svh; }
.bs .bs-topo { grid-area: 1 / 1; align-self: start; padding: .4rem var(--ar); gap: .5rem; }
.bs .bs-topo-cidade { color: var(--d-muted); line-height: 1.2; }
.bs .bs-menu nav { width: min(17rem, 56vw); }
.bs .bs-hero > .bs-nome-caixa { grid-area: 1 / 1; align-self: end; margin: 4.5rem var(--ar) 1.25rem; }
.bs .bs-nome { --base: min(21vw, 11rem); line-height: 1.02; letter-spacing: calc(-.02em + var(--d-hero-espaco)); }
.bs .bs-hero-texto { grid-area: 2 / 1; padding: 1.25rem var(--ar); border-top: 1px solid var(--d-border); }
.bs .bs-slogan { font-family: var(--d-display); font-size: clamp(1.75rem, 7.4vw, 2.6rem); line-height: 1.1; text-wrap: balance; }
.bs .bs-apoio { margin-top: .5rem; font-weight: 600; }
.bs .bs-hero-p { margin-top: .8rem; color: var(--d-muted); }
.bs .bs-hero .bs-acoes { grid-area: 3 / 1; align-self: stretch; align-content: center; display: grid; justify-items: start; gap: .5rem; padding: 1.4rem var(--ar); border-top: 1px solid var(--d-border); }
.bs .bs-botao { padding-inline: 1.3rem; }
/* Em tela baixa, centrado no andar de baixo, o botão encostava no flutuante. */
@media (max-width: 719px) { .bs .bs-hero .bs-acoes { align-content: start; } }
.bs .bs-hero .bs-botao { width: 100%; min-height: 4.25rem; font-size: 1.15rem; }
.bs .bs-foto-hero { grid-area: 1 / 2; }
.bs .bs-foto-b { grid-area: 2 / 2; }
.bs .bs-foto-c { grid-area: 3 / 2; }
.bs .bs-foto-hero[data-bs-padrao] img { object-position: 62% 50%; }
/* O movimento: a foto da coluna corre um pouco dentro da moldura com a rolagem. */
@keyframes bs-desliza { from { transform: scale(1.12) translateY(-3%); } to { transform: scale(1.12) translateY(3%); } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .bs:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] :is(.bs-hero .bs-quadro, .bs-barbeiros-lista .bs-quadro, .bs-galeria-lista .bs-quadro) img { animation: bs-desliza linear both; animation-timeline: view(); }
  }
}

/* Blocos inteiros, sem coluna: o recado na cor cheia e o convite no verde fundo. */
.bs .bs-manifesto { background: var(--d-accent-2); color: var(--d-accent-3); }
.bs .bs-manifesto .bs-lide { color: inherit; max-width: 34rem; }
.bs .bs-manifesto .bs-titulo { font-size: clamp(3rem, 14.5vw, 8rem); line-height: 1; }

.bs .bs-servicos-lista { margin-top: 2rem; display: grid; gap: 2rem; }
.bs .bs-servicos-lista li { display: grid; gap: .2rem; }
.bs .bs-servicos-lista h3 { font-size: clamp(1.6rem, 6.6vw, 2.4rem); }
.bs .bs-preco { order: 2; color: var(--d-text); font-size: 1.35rem; font-weight: 700; }
.bs .bs-preco span { display: inline-block; padding: .1rem .55rem; margin-top: .25rem; background: var(--d-accent-2); color: var(--d-accent-3); }
.bs .bs-servico-texto { order: 1; color: var(--d-muted); }
.bs .bs-servicos .bs-link { margin-top: 2rem; }

/* Quem atende: cada foto ocupa a coluna na altura do próprio texto. */
.bs .bs-barbeiros .bs-caixa { padding-bottom: 0; }
.bs .bs-barbeiros-lista { margin: 2rem calc(-1 * var(--ar)) 0; }
.bs .bs-barbeiros-lista li { position: relative; display: grid; align-content: center; min-height: 17rem; padding: 2rem var(--ar); border-top: 1px solid var(--d-border); }
.bs .bs-barbeiros-lista .bs-quadro { position: absolute; z-index: 1; inset: 0 calc(-1 * var(--lado)) 0 auto; width: var(--lado); }
.bs .bs-barbeiro-texto h3 { font-size: clamp(1.9rem, 7.6vw, 3rem); }
.bs :is(.bs-item-sub, .bs-item-detalhe) { margin-top: .5rem; font-weight: 700; }
.bs .bs-item-texto { margin-top: .4rem; color: var(--d-muted); }

/* Galeria: os papéis se trocam. A foto toma a coluna larga e o texto vai para a estreita. */
.bs .bs-galeria { padding: 0; }
.bs .bs-galeria .bs-caixa { max-width: none; padding: 0; }
.bs .bs-galeria-titulo { padding: var(--d-sec-y) var(--ar) 2rem; }
.bs .bs-galeria-lista li { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1fr) var(--lado); border-top: 1px solid var(--d-border); }
.bs .bs-galeria-lista .bs-quadro { aspect-ratio: 1; }
.bs .bs-corte { display: grid; align-content: center; background: var(--d-bg-elev); padding: 1rem clamp(.8rem, 2.5vw, 2.5rem) 1.2rem; }
.bs .bs-corte h3 { font-size: clamp(1.5rem, 6.2vw, 3rem); }
.bs .bs-corte-selo { width: fit-content; margin-bottom: .8rem; padding: .15rem .45rem; font-size: clamp(.8rem, 3.35vw, 1.0625rem); white-space: nowrap; background: var(--d-accent-2); color: var(--d-accent-3); font-weight: 700; line-height: 1.2; }
.bs .bs-corte-servico { display: grid; margin-top: .5rem; line-height: 1.3; color: var(--d-text); }
.bs .bs-corte-servico b { font-weight: 700; font-size: 1.2rem; }

.bs .bs-ritual-lista { margin-top: 2rem; display: grid; gap: 1.8rem; }
.bs .bs-ritual-lista li { display: grid; grid-template-columns: 2.6rem 1fr; }
.bs .bs-passo { font-family: var(--d-display); font-size: 2.2rem; line-height: 1; color: var(--d-text); }
.bs .bs-ritual-lista h3 { font-size: 1.65rem; }

.bs .bs-agendamento { background: var(--d-bg-alt); }
.bs .bs-agendamento .bs-titulo { font-size: clamp(2.8rem, 12.5vw, 6.5rem); }
.bs .bs-agendamento .bs-botao { margin-top: 1.6rem; width: 100%; min-height: 4rem; }

.bs .bs-dados { margin-top: 2rem; display: grid; gap: 1.3rem; }
.bs .bs-dados dt { color: var(--d-muted); }
.bs .bs-dados dd { margin-top: .1rem; font-size: 1.2rem; text-wrap: balance; }
.bs .bs-contato .bs-acoes { margin-top: 2rem; }
/* No celular a casa entra deitada, de borda a borda: na coluna estreita não se via o salão. */
.bs .bs-contato .bs-caixa { padding-top: 0; }
.bs .bs-contato .bs-lado { position: relative; width: calc(100% + 2 * var(--ar)); margin: 0 calc(-1 * var(--ar)) 2.5rem; aspect-ratio: 5 / 4; }
.bs .bs-contato .bs-lado > img { position: absolute; height: 100%; }
.bs .bs-rodape { width: 100%; padding: 0 var(--ar) 1.6rem; color: var(--d-muted); }

@media (min-width: 720px) {
  .bs .bs-contato { padding-right: var(--lado); }
  .bs .bs-contato .bs-caixa { padding-top: var(--d-sec-y); }
  .bs .bs-contato .bs-lado { position: absolute; width: var(--lado); margin: 0; aspect-ratio: auto; }
  .bs .bs-contato .bs-lado > img { position: sticky; height: 100svh; }
  .bs .bs-contato .bs-lado[data-bs-padrao] img { object-position: 68% 50%; }
  .bs .bs-ritual .bs-caixa, .bs .bs-agendamento .bs-caixa, .bs .bs-manifesto .bs-caixa { padding-block: calc(var(--d-sec-y) * 1.1); }
  .bs .bs-ritual-lista h3 { font-size: 2.2rem; }
  .bs .bs-hero { grid-template-rows: auto 1fr auto auto; row-gap: 0; }
  .bs .bs-topo { justify-content: space-between; }
  .bs .bs-hero > .bs-nome-caixa { grid-area: 2 / 1; align-self: start; margin-top: clamp(2rem, 7svh, 5rem); }
  .bs .bs-hero-texto { grid-area: 3 / 1; border-top: 0; }
  .bs .bs-hero .bs-acoes { grid-area: 4 / 1; display: flex; align-items: center; padding-bottom: 3rem; gap: 1.8rem; border-top: 0; }
  .bs .bs-foto-hero { grid-area: 1 / 2 / 5 / 3; }
  .bs .bs-foto-hero[data-bs-padrao] img { object-position: 44% 50%; }
  .bs .bs-hero :is(.bs-foto-b, .bs-foto-c) { display: none; }
  .bs .bs-ritual-lista { grid-template-columns: repeat(3, 1fr); gap: 3rem; }
  .bs .bs-hero .bs-botao, .bs .bs-agendamento .bs-botao { width: auto; }
  .bs .bs-hero-texto { max-width: 38rem; }
  .bs .bs-servicos-lista li { grid-template-columns: 1fr auto; column-gap: 2rem; align-items: baseline; }
  .bs .bs-preco { order: 0; }
  .bs .bs-servico-texto { grid-column: 1; }
  .bs .bs-barbeiros-lista li { min-height: 28rem; }
  .bs .bs-barbeiros-lista { margin-right: calc(-1 * var(--ar)); }
  .bs .bs-galeria-lista .bs-quadro { aspect-ratio: 8 / 5; }
  .bs .bs-corte { padding-block: 2rem; }
  .bs .bs-corte-servico { font-size: 1.2rem; }
  .bs .bs-corte-servico b { font-size: 1.5rem; }
}
`;
