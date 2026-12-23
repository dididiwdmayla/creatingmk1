/**
 * O que as quatro folhas da `barbearia-editorial` têm em comum: reset,
 * caixa, menu, botão e quadro de imagem. Nenhuma cor fixa e nenhuma
 * composição: isso é de cada desenho.
 *
 * Regras de casa: sai no servidor junto do HTML; nenhum desenho esconde
 * TEXTO; todo movimento respeita `data-d-anim`, o interruptor da seção
 * (`data-d-secao-anim`) e prefers-reduced-motion.
 *
 * Corpo do nome: cada folha declara `--base` (o tamanho que o desenho quer) e
 * `--av` (largura média de uma letra da fonte dela, em em). O nome cresce até
 * `--base` e nunca passa de `--largura` (sem ela, 100cqi: a largura de `.be-peca`).
 */
export const BASE_CSS = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.be { --goteira: clamp(1.25rem, 5vw, 4rem); position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 1.0625rem; line-height: 1.5; }
.be :is(h1, h2, h3, p, ul, ol, dl, dd, blockquote) { margin: 0; padding: 0; }
.be :is(ul, ol) { list-style: none; }
.be :is(h1, h2, h3) { font-family: var(--d-display); font-weight: 400; overflow-wrap: break-word; }
.be a { color: inherit; text-decoration: none; }
.be :is(a, summary):focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.be .be-secao { position: relative; padding-block: var(--d-sec-y); }
.be .be-caixa { position: relative; width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; }
.be .be-titulo { white-space: pre-line; text-wrap: balance; }
.be :is(.be-lide, .be-item-texto, .be-servico-texto, .be-hero-p) { text-wrap: pretty; }
.be [data-be-centro] { text-align: center; }

.be .be-hero { position: relative; }
.be .be-peca { container-type: inline-size; }
.be .be-nome { font-family: var(--d-hero-font); font-size: min(calc(var(--base) * var(--d-hero-escala)), calc(var(--largura, 100cqi) / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); letter-spacing: var(--d-hero-espaco); }
.be .be-linha { display: block; position: relative; width: fit-content; white-space: nowrap; }
.be[data-be-alinha="centro"] .be-linha { margin-inline: auto; }
.be[data-be-alinha="direita"] .be-linha { margin-inline: auto 0; }

.be .be-topo { position: absolute; z-index: 5; inset: 0 var(--goteira) auto; display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 4rem; font-weight: 600; }
.be .be-menu { position: relative; margin-left: auto; }
.be .be-menu summary { display: flex; align-items: center; gap: .6rem; min-height: 2.75rem; cursor: pointer; list-style: none; }
.be .be-menu summary::-webkit-details-marker { display: none; }
.be .be-menu-icone { width: 1.3rem; height: .55rem; border-block: 2px solid currentColor; }
.be .be-menu[open] .be-menu-icone { height: 2px; border-bottom: 0; }
.be .be-menu nav { position: absolute; right: 0; top: 100%; display: grid; width: min(17rem, 80vw); background: var(--d-bg-elev); color: var(--d-text); border-radius: min(var(--d-radius), 1.25rem); box-shadow: 0 1rem 2.5rem rgb(0 0 0 / .3); overflow: hidden; }
.be .be-menu nav a { padding: .75rem 1.2rem; }
.be .be-menu nav a:hover { background: var(--d-bg-alt); }

.be .be-botao { display: inline-flex; align-items: center; justify-content: center; min-height: 3.25rem; padding: .75rem 1.5rem; border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 700; line-height: 1.2; text-align: center; transition: transform .2s, filter .2s; }
.be .be-link { display: inline-flex; align-items: center; min-height: 2.75rem; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .3em; }
.be .be-acoes { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1.5rem; }
.be[data-d-hover="brilho"] .be-botao:hover { filter: brightness(1.1); }
.be[data-d-hover="lift"] .be-botao:hover { transform: translateY(-3px); }
.be[data-d-hover="zoom"] .be-botao:hover { transform: scale(1.03); }
.be[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .be-botao:active { transform: scale(.97); }
@keyframes be-pulso { 40% { transform: scale(1.05); } }
.be[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .be-botao:active { animation: be-pulso 280ms ease; }

.be .be-quadro { position: relative; min-width: 0; overflow: hidden; }
.be .be-quadro img { display: block; width: 100%; height: 100%; object-fit: cover; }
/* A foto padrão da navalha é quase preta: em tamanho pequeno precisa de luz. */
.be .be-quadro[data-be-slot="equipe-3"][data-be-padrao] img[src*="/foto/"] { filter: brightness(1.7); }
/* A foto padrão da capa tem uma placa no rodapé: nunca entra no recorte. */
.be .be-quadro[data-be-slot="equipe-1"][data-be-padrao] img { object-position: 50% 12%; }

.be .be-quadro[data-be-slot="mapa"][data-be-padrao] img { object-position: 85% 42%; }

.be .be-dados { display: grid; gap: 1rem; }
.be .be-dados dt { font-size: .95rem; }
.be .be-dados dd { font-size: 1.2rem; font-weight: 600; line-height: 1.35; white-space: pre-line; overflow-wrap: anywhere; }
.be .be-dados a { display: inline-block; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .25em; }
.be .be-autor { display: flex; flex-wrap: wrap; gap: .1rem .8rem; margin-top: .75rem; font-size: .95rem; }
.be .be-rodape { width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; font-size: .95rem; }
`;
