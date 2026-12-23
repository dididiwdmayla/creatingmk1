/**
 * O que as quatro folhas da `barbearia-brasileira` têm em comum: reset,
 * caixa, menu, botão e quadro de imagem. Nenhuma cor fixa e nenhuma
 * composição: isso é de cada desenho.
 *
 * Regras de casa: sai no servidor junto do HTML; nenhum desenho esconde
 * TEXTO; todo movimento respeita `data-d-anim`, o interruptor da seção
 * (`data-d-secao-anim`) e prefers-reduced-motion.
 *
 * Corpo do nome: cada folha declara `--base` (o tamanho que o desenho quer) e
 * `--av` (largura média de uma letra da fonte dela, em em). O nome cresce até
 * `--base` e nunca passa de `--largura` (sem ela, 100cqi: a largura de `.bb-peca`).
 */
export const BASE_CSS = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.bb { --goteira: clamp(1.25rem, 5vw, 4rem); position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 1.0625rem; line-height: 1.5; }
.bb :is(h1, h2, h3, p, ul, ol, dl, dd, blockquote) { margin: 0; padding: 0; }
.bb :is(ul, ol) { list-style: none; }
.bb :is(h1, h2, h3) { font-family: var(--d-display); font-weight: 400; overflow-wrap: break-word; }
.bb a { color: inherit; text-decoration: none; }
.bb :is(a, summary):focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.bb .bb-secao { position: relative; padding-block: var(--d-sec-y); }
.bb .bb-caixa { position: relative; width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; }
.bb .bb-titulo { white-space: pre-line; text-wrap: balance; }
.bb :is(.bb-lide, .bb-item-texto, .bb-servico-texto, .bb-hero-p) { text-wrap: pretty; }
.bb [data-bb-centro] { text-align: center; }

.bb .bb-hero { position: relative; }
.bb .bb-peca { container-type: inline-size; }
.bb :is(.bb-nome, .bb-passadas) { font-family: var(--d-hero-font); font-size: min(calc(var(--base) * var(--d-hero-escala)), calc(var(--largura, 100cqi) / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); letter-spacing: var(--d-hero-espaco); }
.bb .bb-linha { display: block; position: relative; width: fit-content; white-space: nowrap; }
.bb[data-bb-alinha="centro"] .bb-linha { margin-inline: auto; }
.bb[data-bb-alinha="direita"] .bb-linha { margin-inline: auto 0; }

.bb .bb-topo { position: absolute; z-index: 5; inset: 0 var(--goteira) auto; display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 4rem; font-weight: 600; }
.bb .bb-menu { position: relative; margin-left: auto; }
.bb .bb-menu summary { display: flex; align-items: center; gap: .6rem; min-height: 2.75rem; cursor: pointer; list-style: none; }
.bb .bb-menu summary::-webkit-details-marker { display: none; }
.bb .bb-menu-icone { width: 1.3rem; height: .55rem; border-block: 2px solid currentColor; }
.bb .bb-menu[open] .bb-menu-icone { height: 2px; border-bottom: 0; }
.bb .bb-menu nav { position: absolute; right: 0; top: 100%; display: grid; width: min(17rem, 80vw); background: var(--d-bg-elev); color: var(--d-text); border-radius: min(var(--d-radius), 1.25rem); box-shadow: 0 1rem 2.5rem rgb(0 0 0 / .3); overflow: hidden; }
.bb .bb-menu nav a { padding: .75rem 1.2rem; }
.bb .bb-menu nav a:hover { background: var(--d-bg-alt); }

.bb .bb-botao { display: inline-flex; align-items: center; justify-content: center; min-height: 3.25rem; padding: .75rem 1.5rem; border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 700; line-height: 1.2; text-align: center; transition: transform .2s, filter .2s; }
.bb .bb-link { display: inline-flex; align-items: center; min-height: 2.75rem; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .3em; }
.bb .bb-acoes { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1.5rem; }
.bb[data-d-hover="brilho"] .bb-botao:hover { filter: brightness(1.1); }
.bb[data-d-hover="lift"] .bb-botao:hover { transform: translateY(-3px); }
.bb[data-d-hover="zoom"] .bb-botao:hover { transform: scale(1.03); }
.bb[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .bb-botao:active { transform: scale(.97); }
@keyframes bb-pulso { 40% { transform: scale(1.05); } }
.bb[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .bb-botao:active { animation: bb-pulso 280ms ease; }

.bb .bb-quadro { position: relative; min-width: 0; overflow: hidden; }
.bb .bb-quadro img { display: block; width: 100%; height: 100%; object-fit: cover; }
/* Recorte de cada foto padrão: o assunto fica dentro em qualquer proporção. */
.bb .bb-quadro[data-bb-slot="hero"][data-bb-padrao] img { object-position: 60% 45%; }
.bb .bb-quadro[data-bb-slot="equipe-2"][data-bb-padrao] img { object-position: 50% 42%; }
.bb .bb-quadro[data-bb-slot="equipe-3"][data-bb-padrao] img { object-position: 60% 45%; }

/* O serviço inteiro é tocável: a mensagem sai com o nome dele. */
.bb .bb-servicos-lista li { position: relative; }
.bb .bb-servico-link::after { content: ""; position: absolute; z-index: 1; inset: 0; }
.bb .bb-servico-link:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .15em; }

.bb .bb-so-leitor { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.bb .bb-escolha fieldset { display: flex; flex-wrap: wrap; gap: .6rem; min-width: 0; margin: 0 0 1.25rem; padding: 0; border: 0; }
.bb .bb-opcao { position: relative; flex: 1 1 auto; cursor: pointer; }
.bb .bb-opcao input { position: absolute; inset: 0; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.bb .bb-opcao > span { display: grid; align-content: center; min-height: 3.25rem; padding: .5rem 1rem; border: 2px solid currentColor; border-radius: var(--d-radius); text-align: center; line-height: 1.2; }
.bb .bb-opcao small { font-size: .95rem; }
.bb .bb-opcao input:focus-visible + span { outline: 3px solid currentColor; outline-offset: 3px; }

.bb .bb-dados { display: grid; gap: 1rem; }
.bb .bb-dados dt { font-size: .95rem; }
.bb .bb-dados dd { font-size: 1.2rem; font-weight: 600; line-height: 1.35; white-space: pre-line; overflow-wrap: anywhere; }
.bb .bb-dados a { display: inline-block; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .25em; }
.bb .bb-autor { display: flex; flex-wrap: wrap; gap: .1rem .8rem; margin-top: .75rem; font-size: .95rem; }
.bb .bb-rodape { width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; font-size: .95rem; }
`;
