/**
 * O que as quatro folhas da `barbearia2-sul` têm em comum: reset, menu, botão
 * e quadro de imagem. Nenhuma cor fixa e nenhuma composição: isso é de cada
 * desenho.
 *
 * Regras de casa: sai no servidor junto do HTML; nenhum desenho esconde TEXTO
 * nem o põe sobre foto; todo movimento respeita `data-d-anim`, o interruptor
 * da seção (`data-d-secao-anim`) e prefers-reduced-motion.
 *
 * Corpo do nome: cada folha declara `--base` (o tamanho que o desenho quer) e
 * `--av` (largura média de uma letra da fonte dela, em em). O nome cresce até
 * `--base` e nunca passa da largura de `.bs-nome-caixa`.
 */
export const BASE_CSS = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.bs { --goteira: clamp(1.25rem, 5vw, 4rem); position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 1.0625rem; line-height: 1.45; }
.bs :is(h1, h2, h3, p, ul, ol, dl, dd) { margin: 0; padding: 0; }
.bs :is(ul, ol) { list-style: none; }
.bs :is(h1, h2, h3) { font-family: var(--d-display); font-weight: 400; overflow-wrap: break-word; }
.bs a { color: inherit; text-decoration: none; }
.bs :is(a, summary, input):focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.bs .bs-secao { position: relative; scroll-margin-top: 1rem; }
.bs .bs-caixa { position: relative; width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; }
.bs .bs-titulo { white-space: pre-line; text-wrap: balance; }
.bs :is(.bs-lide, .bs-item-texto, .bs-servico-texto, .bs-hero-p) { text-wrap: pretty; white-space: pre-line; }
.bs [data-bs-centro] { text-align: center; }

.bs .bs-nome-caixa { container-type: inline-size; min-width: 0; }
.bs .bs-nome { font-family: var(--d-hero-font); font-size: min(calc(var(--base) * var(--d-hero-escala)), calc(100cqi / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); letter-spacing: var(--d-hero-espaco); }
.bs .bs-linha { display: block; width: fit-content; white-space: nowrap; }
.bs[data-bs-alinha="centro"] .bs-linha { margin-inline: auto; }
.bs[data-bs-alinha="direita"] .bs-linha { margin-inline: auto 0; }

.bs .bs-topo { position: relative; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3rem; padding-inline: var(--goteira); font-size: 1rem; font-weight: 600; }
.bs .bs-menu { position: relative; margin-left: auto; }
.bs .bs-menu summary { display: flex; align-items: center; gap: .6rem; min-height: 2.75rem; cursor: pointer; list-style: none; }
.bs .bs-menu summary::-webkit-details-marker { display: none; }
.bs .bs-menu-icone { width: 1.3rem; height: .55rem; border-block: 2px solid currentColor; }
.bs .bs-menu[open] .bs-menu-icone { height: 2px; border-bottom: 0; }
.bs .bs-menu nav { position: absolute; right: 0; top: 100%; display: grid; width: min(17rem, 80vw); background: var(--d-bg-elev); color: var(--d-text); border-radius: min(var(--d-radius), 1.25rem); box-shadow: 0 1rem 2.5rem rgb(0 0 0 / .3); overflow: hidden; }
.bs .bs-menu nav a { padding: .75rem 1.2rem; }
.bs .bs-menu nav a:hover { background: var(--d-bg-alt); }

.bs .bs-botao { display: inline-flex; align-items: center; justify-content: center; min-height: 3.5rem; padding: .75rem 1.6rem; border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 700; line-height: 1.2; text-align: center; transition: transform .2s, filter .2s; }
.bs .bs-link { display: inline-flex; align-items: center; min-height: 2.75rem; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .3em; }
.bs .bs-acoes { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1.5rem; }
.bs[data-d-hover="brilho"] .bs-botao:hover { filter: brightness(1.12); }
.bs[data-d-hover="lift"] .bs-botao:hover { transform: translateY(-3px); }
.bs[data-d-hover="zoom"] .bs-botao:hover { transform: scale(1.03); }
.bs[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .bs-botao:active { transform: scale(.97); }
@keyframes bs-pulso { 40% { transform: scale(1.05); } }
.bs[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .bs-botao:active { animation: bs-pulso 280ms ease; }

.bs .bs-quadro { position: relative; min-width: 0; min-height: 0; overflow: hidden; }
.bs .bs-quadro img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
/* A foto nunca dá tamanho à moldura: quem dá é a folha. */
/* Recorte de cada foto padrão: o assunto fica dentro em qualquer proporção. */
.bs :where(.bs-quadro[data-bs-slot="hero"][data-bs-padrao]) img { object-position: 72% 30%; }
.bs :where(.bs-quadro[data-bs-slot="galeria-1"][data-bs-padrao]) img { object-position: 45% 30%; }
.bs :where(.bs-quadro[data-bs-slot="galeria-3"][data-bs-padrao]) img { object-position: 40% 60%; }
.bs :where(.bs-quadro[data-bs-slot="galeria-4"][data-bs-padrao]) img { object-position: 40% 35%; }
.bs :where(.bs-quadro[data-bs-slot="galeria-5"][data-bs-padrao]) img { object-position: 45% 32%; }
.bs :where(.bs-quadro[data-bs-slot="equipe-1"][data-bs-padrao]) img { object-position: 45% 25%; }
.bs :where(.bs-quadro[data-bs-slot="casa"][data-bs-padrao]) img { object-position: 60% 70%; }

/* O bloco inteiro é tocável: a mensagem sai com o nome do serviço ou do corte. */
.bs :is(.bs-servicos-lista, .bs-galeria-lista) li { position: relative; }
.bs .bs-toque::after { content: ""; position: absolute; z-index: 1; inset: 0; }
.bs .bs-toque:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .15em; }

.bs .bs-dados dt { font-size: .95rem; }
.bs .bs-dados dd { font-weight: 600; line-height: 1.3; white-space: pre-line; overflow-wrap: anywhere; }
.bs .bs-dados a { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .2em; }
.bs .bs-rodape { width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; padding-right: 4.5rem; font-size: .95rem; }
.bs .bs-rodape-nome { font-weight: 700; }
`;
