/**
 * O que as quatro folhas da `estetica-estudio-nove` têm em comum: reset,
 * caixa, corpo do nome, botão, cabeçalho e quadro de imagem. Nenhuma cor
 * fixa e nenhuma composição: isso é de cada desenho.
 *
 * Regras de casa: sai no servidor junto do HTML; nenhum desenho esconde
 * TEXTO; todo movimento respeita `data-d-anim` e prefers-reduced-motion.
 */
export const BASE_CSS = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.es { position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 1rem; line-height: 1.55; --es-gutter: clamp(1.25rem, 4vw, 3rem); }
.es :is(h1, h2, h3, h4, p, ul, ol, dl, dd, figure) { margin: 0; padding: 0; }
.es :is(ul, ol) { list-style: none; }
.es :is(h1, h2, h3, h4) { font-family: var(--d-display); font-weight: 400; overflow-wrap: break-word; }
.es a { color: inherit; text-decoration: none; }
.es :is(a, summary, ul):focus-visible { outline: 2px solid var(--d-accent); outline-offset: 3px; }
.es section[id] { scroll-margin-top: 4rem; }
.es .es-caixa { width: min(100% - 2 * var(--es-gutter), 80rem); margin-inline: auto; }
.es .es-secao { padding-block: var(--d-sec-y); }
.es .es-titulo { text-wrap: balance; }
.es .es-lide { text-wrap: pretty; }
.es summary { cursor: pointer; list-style: none; }
.es summary::-webkit-details-marker { display: none; }

.es .es-hero-nome { --porte: 1; font-family: var(--d-hero-font); letter-spacing: var(--d-hero-espaco); }
.es .es-hero-nome[data-es-porte="curto"] { --porte: 1.45; }
.es .es-hero-nome[data-es-porte="longo"] { --porte: .72; }
.es[data-es-alinha="centro"] .es-hero-texto { text-align: center; justify-items: center; }
.es[data-es-alinha="direita"] .es-hero-texto { text-align: right; justify-items: end; }

.es .es-botao { display: inline-flex; align-items: center; justify-content: center; min-height: 3rem; padding: .75rem 1.4rem; border: 1px solid var(--d-accent); border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 600; line-height: 1.25; text-align: center; transition: background-color .2s, color .2s, transform .2s; }
.es .es-hero-acao { display: flex; flex-wrap: wrap; gap: .75rem; }
.es[data-d-hover="lift"] .es-botao:hover { transform: translateY(-3px); }
.es[data-d-hover="zoom"] .es-botao:hover { transform: scale(1.03); }
.es[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .es-botao:active { transform: scale(.97); }
@keyframes es-pulso { 40% { transform: scale(1.05); } }
.es[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .es-botao:active { animation: es-pulso 280ms ease; }

.es .es-nav { position: sticky; top: 0; z-index: 40; background: var(--d-bg); }
.es .es-nav-linha { display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; min-height: 4rem; }
.es .es-nav-nome { min-width: 0; padding-block: .5rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.es .es-nav-links { display: none; flex: none; gap: 1.4rem; font-size: .95rem; white-space: nowrap; }
.es .es-nav-links a { padding-block: .5rem; border-bottom: 1px solid transparent; }
.es .es-nav-links a:hover { border-color: currentColor; }
.es .es-nav-menu { position: relative; flex: none; }
.es .es-nav-menu summary { display: flex; align-items: center; gap: .6rem; min-height: 2.75rem; font-weight: 600; }
.es .es-nav-icone { width: 1.2rem; height: .5rem; border-block: 2px solid currentColor; }
.es .es-nav-menu[open] .es-nav-icone { height: 2px; border-bottom: 0; }
.es .es-nav-menu nav { position: absolute; right: 0; top: calc(100% + .5rem); display: grid; width: min(18rem, calc(100vw - 2 * var(--es-gutter))); border: 1px solid var(--d-border); border-radius: var(--d-radius); overflow: hidden; background: var(--d-bg-elev); }
.es .es-nav-menu nav a { padding: .75rem 1.1rem; border-bottom: 1px solid var(--d-border); }
.es .es-nav-menu nav a:last-child { border-bottom: 0; }
@media (min-width: 72rem) { .es .es-nav-links { display: flex; } .es .es-nav-menu { display: none; } }

.es .es-quadro { position: relative; min-width: 0; overflow: clip; }
.es .es-quadro img { display: block; width: 100%; height: 100%; object-fit: contain; }
.es .es-quadro[data-es-foto] img { padding: 0; object-fit: cover; }
.es .es-chips { display: flex; flex-wrap: wrap; gap: .4rem; }
.es .es-mapa { display: block; width: fit-content; margin-top: .25rem; text-decoration: underline; text-underline-offset: .2em; }
.es .es-dados dd { overflow-wrap: anywhere; }
.es .es-dados dd > span { white-space: pre-line; }
`;
