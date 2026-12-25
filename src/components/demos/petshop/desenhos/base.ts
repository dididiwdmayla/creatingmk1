/**
 * O que as quatro folhas da skin de pet shop têm em comum: reset, menu,
 * botão, quadro de foto e o miolo do pedido. Nenhuma cor fixa e nenhuma
 * composição: isso é de cada desenho.
 *
 * Regras de casa: sai no servidor junto do HTML; nenhum desenho esconde TEXTO
 * nem o põe sobre foto; todo movimento respeita `data-d-anim`, o interruptor
 * da seção (`data-d-secao-anim`) e prefers-reduced-motion. Classes por
 * `.pf .x`, na mesma força, para a folha de cada desenho vencer pela ordem.
 *
 * Corpo do nome: cada folha declara `--base` (o tamanho que o desenho quer) e
 * `--av` (largura média de uma letra da fonte dela, em em). O nome cresce até
 * `--base` e nunca passa da largura de `.pf-nome-caixa`.
 */
export const BASE_CSS = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.pf { --goteira: clamp(1.15rem, 5vw, 4rem); position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 1.0625rem; line-height: 1.45; }
.pf :is(h1, h2, h3, p, ul, ol, dl, dd, figure, blockquote, fieldset, legend) { margin: 0; padding: 0; border: 0; min-width: 0; }
.pf :is(ul, ol) { list-style: none; }
.pf :is(h1, h2, h3) { font-family: var(--d-display); font-weight: 400; overflow-wrap: break-word; }
.pf a { color: inherit; text-decoration: none; }
.pf :is(a, summary):focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.pf .pf-secao { position: relative; scroll-margin-top: 1rem; }
.pf .pf-caixa { position: relative; width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; }
.pf .pf-titulo { white-space: pre-line; text-wrap: balance; }
.pf :is(.pf-lide, .pf-item-texto, .pf-hero-p, .pf-servico-texto p) { text-wrap: pretty; white-space: pre-line; }
.pf [data-pf-centro] { text-align: center; }

.pf .pf-nome-caixa { container-type: inline-size; min-width: 0; }
.pf .pf-nome { font-family: var(--d-hero-font); font-size: min(calc(var(--base) * var(--d-hero-escala)), calc(100cqi / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); letter-spacing: var(--d-hero-espaco); }
.pf .pf-linha { display: block; width: fit-content; white-space: nowrap; }
.pf[data-pf-alinha="centro"] .pf-linha { margin-inline: auto; }
.pf[data-pf-alinha="direita"] .pf-linha { margin-inline: auto 0; }

.pf .pf-topo { position: relative; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3rem; padding-inline: var(--goteira); font-size: 1rem; font-weight: 600; }
.pf .pf-menu { position: relative; margin-left: auto; }
.pf .pf-menu summary { display: flex; align-items: center; gap: .6rem; min-height: 2.75rem; cursor: pointer; list-style: none; }
.pf .pf-menu summary::-webkit-details-marker { display: none; }
.pf .pf-menu-icone { width: 1.3rem; height: .55rem; border-block: 2px solid currentColor; }
.pf .pf-menu[open] .pf-menu-icone { height: 2px; border-bottom: 0; }
.pf .pf-menu nav { position: absolute; right: 0; top: 100%; display: grid; width: min(17rem, 80vw); background: var(--d-bg-elev); color: var(--d-text); border-radius: var(--d-radius); box-shadow: 0 1rem 2.5rem rgb(0 0 0 / .3); overflow: hidden; }
.pf .pf-menu nav a { padding: .75rem 1.2rem; }
.pf .pf-menu nav a:hover { background: var(--d-bg-alt); color: var(--d-text); }

.pf .pf-botao { display: inline-flex; align-items: center; justify-content: center; min-height: 3.5rem; padding: .75rem 1.6rem; border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 700; font-size: 1.1rem; line-height: 1.2; text-align: center; transition: transform .2s, filter .2s; }
.pf .pf-link { display: inline-flex; align-items: center; min-height: 2.75rem; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .3em; }
.pf .pf-marcar { display: inline-flex; align-items: center; justify-content: center; min-height: 2.75rem; padding: .4rem 1.1rem; border-radius: var(--d-radius); font-weight: 700; line-height: 1.2; }
.pf .pf-acoes { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1.5rem; }
.pf .pf-acoes:empty { display: none; }
.pf[data-d-hover="brilho"] :is(.pf-botao, .pf-marcar):hover { filter: brightness(1.12); }
.pf[data-d-hover="lift"] :is(.pf-botao, .pf-marcar):hover { transform: translateY(-3px); }
.pf[data-d-hover="zoom"] :is(.pf-botao, .pf-marcar):hover { transform: scale(1.03); }
.pf[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) :is(.pf-botao, .pf-marcar):active { transform: scale(.97); }
@keyframes pf-pulso { 40% { transform: scale(1.05); } }
.pf[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) :is(.pf-botao, .pf-marcar):active { animation: pf-pulso 280ms ease; }

/* A foto nunca dá tamanho à moldura: quem dá é a folha. */
.pf .pf-quadro { position: relative; min-width: 0; min-height: 0; overflow: hidden; background: var(--d-bg-alt); }
.pf .pf-quadro img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
.pf .pf-recorte { position: relative; min-width: 0; min-height: 0; }
.pf .pf-recorte img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: contain; object-position: 50% 100%; }
/* Recorte de cada foto padrão: o rosto do bicho fica dentro em qualquer proporção. */
.pf :where(.pf-quadro[data-pf-slot="hero"][data-pf-padrao]) img { object-position: 60% 0; }
.pf :where(.pf-quadro[data-pf-slot="servico-1"][data-pf-padrao]) img { object-position: 70% 40%; }
.pf :where(.pf-quadro[data-pf-slot="servico-2"][data-pf-padrao]) img { object-position: 42% 40%; }
.pf :where(.pf-quadro[data-pf-slot="servico-3"][data-pf-padrao]) img { object-position: 92% 50%; }
.pf :where(.pf-quadro[data-pf-slot="servico-4"][data-pf-padrao]) img { object-position: 70% 50%; }
.pf :where(.pf-quadro[data-pf-slot="equipe-1"][data-pf-padrao]) img { object-position: 55% 45%; }
.pf :where(.pf-quadro[data-pf-slot="equipe-2"][data-pf-padrao]) img { object-position: 45% 35%; }
.pf :where(.pf-quadro[data-pf-slot="equipe-3"][data-pf-padrao]) img { object-position: 30% 45%; }
.pf :where(.pf-quadro[data-pf-slot="equipe-4"][data-pf-padrao]) img { object-position: 45% 45%; }
.pf :where(.pf-quadro[data-pf-slot="galeria-1"][data-pf-padrao]) img { object-position: 45% 45%; }
.pf :where(.pf-quadro[data-pf-slot="galeria-2"][data-pf-padrao]) img { object-position: 78% 35%; }
.pf :where(.pf-quadro[data-pf-slot="galeria-3"][data-pf-padrao]) img { object-position: 55% 20%; }
.pf :where(.pf-quadro[data-pf-slot="galeria-4"][data-pf-padrao]) img { object-position: 12% 25%; }
.pf :where(.pf-quadro[data-pf-slot="galeria-5"][data-pf-padrao]) img { object-position: 60% 20%; }
.pf :where(.pf-quadro[data-pf-slot="galeria-6"][data-pf-padrao]) img { object-position: 45% 60%; }

/* Marcar: o <input> cobre o bloco inteiro e o desenho responde ao :checked. */
.pf .pf-input { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.pf .pf-opcao { position: relative; min-width: 0; }
.pf .pf-opcao label { display: grid; height: 100%; }
.pf .pf-input:focus-visible + label, .pf li:has(> .pf-input:focus-visible) { outline: 3px solid currentColor; outline-offset: 2px; }
.pf .pf-servicos-lista li { position: relative; }
.pf .pf-para-quem:empty { display: none; }
.pf .pf-preco { white-space: nowrap; line-height: 1.15; }
.pf .pf-preco small { font-size: .9rem; }
.pf .pf-mensagem { text-wrap: pretty; overflow-wrap: anywhere; }

.pf .pf-dados dt { font-size: .95rem; }
.pf .pf-dados dd { font-weight: 600; line-height: 1.3; white-space: pre-line; overflow-wrap: anywhere; }
.pf .pf-dados a { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .2em; }
.pf .pf-rodape { padding-right: 4.5rem; font-size: .95rem; }
`;
