/**
 * `lateral`: a tela é dividida de cima a baixo. Na coluna estreita, encostada
 * na borda, a foto fica parada (`sticky`); na larga, o texto passa. A coluna
 * existe em TODA seção: onde não há foto ela é uma faixa de cor, então a
 * divisa nunca some. Na galeria os papéis se trocam: a coluna larga é foto e
 * o nome do corte, com preço, fica na estreita.
 *
 * A coluna estreita fica à direita: é onde mora o botão fixo de WhatsApp, que
 * assim cai sobre a foto e não sobre preço.
 */
export const LATERAL_CSS = `
.bs { --lado: 38vw; --ar: clamp(1rem, 4vw, 4.5rem); --av: .545; }
.bs .bs-secao, .bs .bs-hero { display: grid; grid-template-columns: minmax(0, 1fr); padding-right: var(--lado); position: relative; border-top: 1px solid var(--d-border); }
.bs .bs-secao::after { content: ""; position: absolute; z-index: 0; inset: 0 0 0 auto; width: var(--lado); background: var(--faixa, var(--d-bg-elev)); }
.bs .bs-caixa { position: static; width: 100%; padding: var(--d-sec-y) var(--ar); }
.bs .bs-lado { position: absolute; z-index: 1; inset: 0 0 0 auto; width: var(--lado); overflow: visible; }
.bs .bs-lado img { position: sticky; inset: auto; top: 0; height: 100svh; max-height: 100%; }
.bs .bs-titulo { font-size: clamp(2.35rem, 9.6vw, 5rem); line-height: 1.06; letter-spacing: -.015em; }
.bs .bs-lide { margin-top: 1.1rem; font-size: 1.15rem; color: var(--d-muted); }
.bs h3 { line-height: 1.12; }
.bs .bs-link { text-decoration-color: var(--d-accent-2); }

.bs .bs-hero { min-height: 100svh; border-top: 0; align-content: stretch; grid-template-rows: auto 1fr auto auto; }
.bs .bs-topo { padding-inline: var(--ar); }
.bs .bs-topo { grid-row: 1; display: grid; justify-items: start; gap: 0; padding-block: .5rem; }
.bs .bs-topo-cidade { order: 2; color: var(--d-muted); }
.bs .bs-menu { margin: 0; }
.bs .bs-menu nav { right: auto; left: 0; }
.bs .bs-hero > .bs-nome-caixa { grid-row: 2; align-self: start; margin: clamp(1.75rem, 7svh, 5rem) var(--ar) 1.5rem; }
.bs .bs-nome { --base: min(21vw, 11rem); line-height: 1.02; letter-spacing: calc(-.02em + var(--d-hero-espaco)); }
.bs .bs-hero-texto { grid-row: 3; padding-inline: var(--ar); }
.bs .bs-slogan { font-family: var(--d-display); font-size: clamp(1.7rem, 7vw, 2.6rem); line-height: 1.12; text-wrap: balance; }
.bs .bs-apoio { margin-top: .5rem; font-weight: 600; }
.bs .bs-hero-p { margin-top: .6rem; color: var(--d-muted); }
.bs .bs-hero .bs-acoes { grid-row: 4; display: grid; justify-items: start; gap: .3rem; padding: 1.4rem var(--ar) 1.6rem; }
.bs .bs-botao { padding-inline: 1.3rem; }
.bs .bs-hero .bs-botao { width: 100%; }
/* Na abertura a foto não é parada: ela já tem o tamanho da tela. */
.bs .bs-foto-hero { position: absolute; inset: 0 0 0 auto; width: var(--lado); }
.bs .bs-foto-hero[data-bs-padrao] img { object-position: 44% 50%; }
/* O movimento: a foto da coluna corre um pouco dentro da moldura com a rolagem. */
@keyframes bs-desliza { from { transform: scale(1.12) translateY(-3%); } to { transform: scale(1.12) translateY(3%); } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .bs:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] :is(.bs-foto-hero, .bs-barbeiros-lista .bs-quadro, .bs-galeria-lista .bs-quadro) img { animation: bs-desliza linear both; animation-timeline: view(); }
  }
}

.bs .bs-manifesto { --faixa: var(--d-accent-2); }
.bs .bs-manifesto .bs-titulo { font-size: clamp(2.6rem, 11.4vw, 6.5rem); }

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
.bs .bs-barbeiros-lista li { position: relative; display: grid; align-content: end; min-height: 21rem; padding: 2rem var(--ar); border-top: 1px solid var(--d-border); }
.bs .bs-barbeiros-lista .bs-quadro { position: absolute; z-index: 1; inset: 0 calc(-1 * var(--lado)) 0 auto; width: var(--lado); }
.bs .bs-barbeiros-lista .bs-quadro[data-bs-slot="equipe-1"][data-bs-padrao] img { object-position: 52% 30%; }
.bs .bs-barbeiro-texto h3 { font-size: clamp(1.9rem, 7.6vw, 3rem); }
.bs :is(.bs-item-sub, .bs-item-detalhe) { margin-top: .5rem; font-weight: 700; }
.bs .bs-item-texto { margin-top: .4rem; color: var(--d-muted); }

/* Galeria: os papéis se trocam. A foto toma a coluna larga e o texto vai para a estreita. */
.bs .bs-galeria { --faixa: var(--d-bg-elev); padding: 0; }
.bs .bs-galeria .bs-caixa { max-width: none; padding: 0; }
.bs .bs-galeria-titulo { width: calc(100% - var(--lado)); padding: var(--d-sec-y) var(--ar) 2rem; }
.bs .bs-galeria-lista li { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(0, 1fr) var(--lado); border-top: 1px solid var(--d-border); }
.bs .bs-galeria-lista .bs-quadro { aspect-ratio: 5 / 6; }
.bs .bs-corte { display: grid; align-content: end; padding: 1rem clamp(.8rem, 2.5vw, 2.5rem) 1.2rem; }
.bs .bs-corte h3 { font-size: clamp(1.5rem, 6.2vw, 3rem); }
.bs .bs-corte-selo { width: fit-content; margin-bottom: auto; padding: .1rem .55rem; background: var(--d-accent-2); color: var(--d-accent-3); font-weight: 700; line-height: 1.2; }
.bs .bs-corte:has(.bs-corte-selo) { align-content: stretch; grid-template-rows: 1fr auto auto; }
.bs .bs-corte-servico { display: grid; margin-top: .5rem; line-height: 1.3; color: var(--d-text); }
.bs .bs-corte-servico b { font-weight: 700; font-size: 1.2rem; }

.bs .bs-ritual-lista { margin-top: 2rem; display: grid; gap: 1.8rem; }
.bs .bs-ritual-lista li { display: grid; grid-template-columns: 2.6rem 1fr; }
.bs .bs-passo { font-family: var(--d-display); font-size: 2.2rem; line-height: 1; color: var(--d-text); }
.bs .bs-ritual-lista h3 { font-size: 1.65rem; }

.bs .bs-agendamento { --faixa: var(--d-accent-2); background: var(--d-bg-alt); }
.bs .bs-agendamento .bs-botao { margin-top: 1.6rem; width: 100%; min-height: 4rem; }

.bs .bs-contato { padding-right: var(--lado); }
.bs .bs-dados { margin-top: 2rem; display: grid; gap: 1.3rem; }
.bs .bs-dados dt { color: var(--d-muted); }
.bs .bs-dados dd { margin-top: .1rem; font-size: 1.2rem; }
.bs .bs-contato .bs-acoes { margin-top: 2rem; }
.bs .bs-contato .bs-lado[data-bs-padrao] img { object-position: 68% 50%; }
.bs .bs-rodape { width: 100%; padding: 0 var(--ar) 1.6rem; color: var(--d-muted); }

@media (min-width: 720px) {
  .bs { --lado: 38vw; }
  .bs .bs-caixa { max-width: 62rem; }
  .bs .bs-hero .bs-acoes { display: flex; padding-bottom: 3rem; gap: 1.8rem; }
  .bs .bs-hero .bs-botao, .bs .bs-agendamento .bs-botao { width: auto; }
  .bs .bs-topo { display: flex; justify-content: flex-start; gap: 2rem; }
  .bs .bs-topo-cidade { order: 0; }
  .bs .bs-hero-texto { max-width: 38rem; }
  .bs .bs-servicos-lista li { grid-template-columns: 1fr auto; column-gap: 2rem; align-items: baseline; }
  .bs .bs-preco { order: 0; }
  .bs .bs-servico-texto { grid-column: 1; }
  .bs .bs-barbeiros-lista li { min-height: 30rem; }
  .bs .bs-barbeiros-lista { margin-right: calc(-1 * var(--ar)); }
  .bs .bs-galeria-lista .bs-quadro { aspect-ratio: 8 / 5; }
  .bs .bs-corte { padding-block: 2rem; }
  .bs .bs-corte-servico { font-size: 1.2rem; }
  .bs .bs-corte-servico b { font-size: 1.5rem; }
}
`;
