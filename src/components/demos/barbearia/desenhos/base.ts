/**
 * O que as quatro folhas da `barbearia-editorial` têm em comum: reset, caixa,
 * botão, menu e quadro de foto. Nenhuma cor fixa e nenhuma composição: isso é
 * de cada desenho.
 *
 * Regras de casa: sai no servidor junto do HTML; nenhum desenho esconde
 * TEXTO, nem no primeiro quadro do movimento; todo movimento respeita
 * `data-d-anim` e prefers-reduced-motion; nada de `filter` animado.
 */
export const BASE_CSS = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.be { position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 1rem; line-height: 1.5; --be-gutter: clamp(1.25rem, 4vw, 3rem); --be-util: min(100vw - 2 * var(--be-gutter), 76rem); --be-fora: calc((100vw - var(--be-util)) / -2); }
.be :is(h1, h2, h3, p, ul, ol, dl, dd, blockquote) { margin: 0; padding: 0; }
.be :is(ul, ol) { list-style: none; }
.be :is(h1, h2, h3) { font-family: var(--d-display); font-weight: 400; line-height: 1.1; overflow-wrap: break-word; }
.be a { color: inherit; text-decoration: none; }
.be :is(a, summary):focus-visible { outline: 3px solid var(--be-realce); outline-offset: 3px; }
.be section[id] { scroll-margin-top: 3.5rem; }
.be .be-caixa { width: min(100% - 2 * var(--be-gutter), 76rem); margin-inline: auto; }
.be .be-secao { padding-block: var(--d-sec-y); }
.be .be-titulo { text-wrap: balance; }
.be :is(.be-lide, .be-hero-p) { text-wrap: pretty; max-width: 34rem; }
.be .be-cabeca { display: grid; gap: .75rem; }
.be .be-preco { white-space: nowrap; }
.be [data-be-centro] :is(.be-cabeca, .be-equipe-texto, .be-principios > li, .be-falas > li) { text-align: center; justify-items: center; }

.be .be-foto { position: relative; min-width: 0; overflow: clip; }
.be .be-foto img { display: block; width: 100%; height: 100%; object-fit: cover; }
.be[data-d-hover="zoom"] .be-foto img { transition: transform .5s; }
.be[data-d-hover="zoom"] .be-foto:hover img { transform: scale(1.04); }

.be .be-nome { font-family: var(--d-hero-font); letter-spacing: var(--d-hero-espaco); }
.be .be-hero-texto { display: grid; gap: .9rem; justify-items: start; }
.be[data-be-alinha="centro"] .be-hero-texto { text-align: center; justify-items: center; }
.be[data-be-alinha="direita"] .be-hero-texto { text-align: right; justify-items: end; }
.be .be-acoes { display: flex; flex-wrap: wrap; gap: .75rem; }
.be[data-be-alinha="centro"] .be-hero .be-acoes { justify-content: center; }
.be .be-acoes:empty { display: none; }

.be .be-botao { display: inline-flex; align-items: center; justify-content: center; min-height: 3rem; padding: .7rem 1.35rem; border: 2px solid var(--d-accent); border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 600; line-height: 1.25; text-align: center; transition: background-color .2s, color .2s, transform .2s; }
.be .be-botao-linha { border-color: currentColor; background: transparent; color: var(--d-text); }
.be .be-secao .be-caixa > .be-botao { margin-top: 2rem; }
.be[data-d-hover="lift"] .be-botao:hover { transform: translateY(-3px); }
.be[data-d-hover="zoom"] .be-botao:hover { transform: scale(1.03); }
.be[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .be-botao:active { transform: scale(.97); }
@keyframes be-pulso { 40% { transform: scale(1.05); } }
.be[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .be-botao:active { animation: be-pulso 280ms ease; }

.be .be-nav { position: sticky; top: 0; z-index: 40; background: var(--d-bg); }
.be .be-nav-linha { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; min-height: 3.5rem; }
.be .be-nav-nome { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
.be .be-nav-links { display: none; flex: none; gap: 1.4rem; font-size: .95rem; white-space: nowrap; }
.be .be-nav-links a { padding-block: .5rem; border-bottom: 2px solid transparent; }
.be .be-nav-links a:hover { border-color: currentColor; }
.be .be-nav-menu { position: relative; flex: none; }
.be .be-nav-menu summary { display: flex; align-items: center; gap: .6rem; min-height: 2.75rem; font-weight: 600; cursor: pointer; list-style: none; }
.be .be-nav-menu summary::-webkit-details-marker { display: none; }
.be .be-nav-icone { width: 1.2rem; height: .5rem; border-block: 2px solid currentColor; }
.be .be-nav-menu[open] .be-nav-icone { height: 2px; border-bottom: 0; }
.be .be-nav-menu nav { position: absolute; right: 0; top: calc(100% + .25rem); display: grid; width: min(17rem, calc(100vw - 2 * var(--be-gutter))); border: 1px solid var(--d-border); border-radius: var(--d-radius); overflow: hidden; background: var(--d-bg-elev); color: var(--d-text); }
.be .be-nav-menu nav a { padding: .75rem 1.1rem; border-bottom: 1px solid var(--d-border); }
.be .be-nav-menu nav a:last-child { border-bottom: 0; }
@media (min-width: 70rem) { .be .be-nav-links { display: flex; } .be .be-nav-menu { display: none; } }

.be .be-dados { display: grid; gap: .9rem; }
.be .be-dados dt { font-size: .9rem; }
.be .be-dados dd { font-weight: 600; font-size: 1.1rem; line-height: 1.35; overflow-wrap: anywhere; }
.be .be-dados dd > span { white-space: pre-line; }
.be .be-dados a { text-decoration: underline; text-underline-offset: .2em; }
.be .be-contato { padding-bottom: 0; }
.be .be-contato-corpo { display: grid; gap: 1.5rem; }
.be .be-rodape p { font-size: .9rem; overflow-wrap: anywhere; }
.be blockquote { white-space: pre-line; }
`;
