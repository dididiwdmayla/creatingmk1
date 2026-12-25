/**
 * O que as quatro folhas da `imobiliaria-curada` têm em comum: reset, menu,
 * botão, filtro e quadro de imagem. Nenhuma cor fixa e nenhuma composição:
 * isso é de cada desenho.
 *
 * Regras de casa: sai no servidor junto do HTML; nenhum desenho esconde TEXTO
 * nem o põe sobre foto sem fundo próprio; todo movimento respeita
 * `data-d-anim`, o interruptor da seção (`data-d-secao-anim`) e
 * prefers-reduced-motion.
 *
 * Corpo do nome: cada folha declara `--base` (o tamanho que o desenho quer) e
 * `--av` (largura média de uma letra da fonte dela, em em). O nome cresce até
 * `--base` e nunca passa da largura de `.im-nome-caixa`.
 */
export const BASE_CSS = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.im { --goteira: clamp(1.25rem, 5vw, 4rem); position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 1.0625rem; line-height: 1.45; }
.im :is(h1, h2, h3, p, ul, ol, dl, dd, blockquote) { margin: 0; padding: 0; }
.im :is(ul, ol) { list-style: none; }
.im :is(h1, h2, h3) { font-family: var(--d-display); font-weight: 400; overflow-wrap: break-word; }
.im a { color: inherit; text-decoration: none; }
.im button { font: inherit; color: inherit; cursor: pointer; }
.im [hidden] { display: none !important; }
.im :is(a, summary, button):focus-visible { outline: 3px solid currentColor; outline-offset: 3px; }
.im .im-secao { position: relative; scroll-margin-top: 0; padding-block: var(--d-sec-y); }
.im .im-caixa { position: relative; width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; }
.im .im-titulo { white-space: pre-line; text-wrap: balance; }
.im :is(.im-lide, .im-hero-p, .im-item-texto, .im-item-subtitulo) { text-wrap: pretty; white-space: pre-line; }
.im .im-lide { margin-top: .8rem; max-width: 38rem; }
.im [data-im-centro] .im-cabeca { text-align: center; }
.im [data-im-centro] .im-lide { margin-inline: auto; }

.im .im-nome-caixa { container-type: inline-size; min-width: 0; }
.im .im-nome { font-family: var(--d-hero-font); font-size: min(calc(var(--base) * var(--d-hero-escala)), calc(100cqi / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); letter-spacing: var(--d-hero-espaco); }
.im .im-linha { display: block; width: fit-content; white-space: nowrap; }
.im[data-im-alinha="centro"] .im-linha { margin-inline: auto; }
.im[data-im-alinha="direita"] .im-linha { margin-inline: auto 0; }

.im .im-topo { position: relative; z-index: 5; display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3rem; padding-inline: var(--goteira); font-size: 1rem; font-weight: 600; }
.im .im-menu { position: relative; margin-left: auto; }
.im .im-menu summary { display: flex; align-items: center; gap: .6rem; min-height: 2.75rem; cursor: pointer; list-style: none; }
.im .im-menu summary::-webkit-details-marker { display: none; }
.im .im-menu-icone { width: 1.3rem; height: .55rem; border-block: 2px solid currentColor; }
.im .im-menu[open] .im-menu-icone { height: 2px; border-bottom: 0; }
.im .im-menu nav { position: absolute; right: 0; top: 100%; display: grid; width: min(17rem, 80vw); background: var(--d-bg-elev); color: var(--d-text); box-shadow: 0 1rem 2.5rem rgb(0 0 0 / .3); }
.im .im-menu nav a { padding: .75rem 1.2rem; }
.im .im-menu nav a:hover { background: var(--d-bg-alt); }

.im .im-botao { display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: 3.25rem; padding: .7rem 1.5rem; border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 700; line-height: 1.2; text-align: center; transition: transform .2s, filter .2s; }
.im .im-link { display: inline-flex; align-items: center; min-height: 2.75rem; font-weight: 700; line-height: 1.25; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .3em; }
.im .im-acoes { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1.5rem; }
.im[data-d-hover="brilho"] .im-botao:hover { filter: brightness(1.1); }
.im[data-d-hover="lift"] .im-botao:hover { transform: translateY(-3px); }
.im[data-d-hover="zoom"] .im-botao:hover { transform: scale(1.03); }
.im[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .im-botao:active { transform: scale(.97); }
@keyframes im-pulso { 40% { transform: scale(1.05); } }
.im[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .im-botao:active { animation: im-pulso 280ms ease; }

.im .im-filtro { display: grid; gap: .5rem; }
.im .im-filtro > div { display: flex; flex-wrap: wrap; gap: .5rem; }
.im .im-filtro button { flex: 1 1 auto; max-width: 100%; display: flex; align-items: center; justify-content: center; min-height: 2.9rem; padding: .4rem .5rem; border: 2px solid currentColor; border-radius: var(--d-radius); background: none; font-weight: 700; line-height: 1.15; overflow-wrap: anywhere; }
.im .im-filtro button[aria-pressed="true"] { background: var(--d-accent-2); color: var(--d-accent-3); border-color: var(--d-accent-2); }
.im .im-filtro [data-eixo="negocio"] button { flex-basis: 0; }
.im .im-contagem { display: flex; flex-wrap: wrap; align-items: center; gap: .2rem 1.2rem; min-height: 2.75rem; font-weight: 600; }
.im .im-contagem button { min-height: 2.75rem; padding: 0; border: 0; background: none; font-weight: 700; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .25em; }

/* A foto nunca dá tamanho à moldura: quem dá é a folha. */
.im .im-quadro { position: relative; min-width: 0; min-height: 0; overflow: hidden; background: var(--d-bg-alt); }
.im .im-quadro img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; object-fit: cover; }
/* Recorte de cada foto padrão: o assunto fica dentro em qualquer proporção. */
.im :where(.im-quadro[data-im-slot="hero"][data-im-padrao]) img { object-position: 40% 36%; }
.im :where(.im-quadro[data-im-slot="imovel-1"][data-im-padrao]) img { object-position: 52% 100%; }
.im :where(.im-quadro[data-im-slot="imovel-2"][data-im-padrao]) img { object-position: 12% 34%; }
.im :where(.im-quadro[data-im-slot="imovel-3"][data-im-padrao]) img { object-position: 50% 60%; }
.im :where(.im-quadro[data-im-slot="imovel-4"][data-im-padrao]) img { object-position: 45% 70%; }
.im :where(.im-quadro[data-im-slot="imovel-5"][data-im-padrao]) img { object-position: 40% 30%; }
.im :where(.im-quadro[data-im-slot="bairro-1"][data-im-padrao]) img { object-position: 50% 70%; }
.im :where(.im-quadro[data-im-slot="bairro-2"][data-im-padrao]) img { object-position: 50% 62%; }
.im :where(.im-quadro[data-im-slot="bairro-3"][data-im-padrao]) img { object-position: 50% 62%; }
.im :where(.im-quadro[data-im-slot="bairro-4"][data-im-padrao]) img { object-position: 50% 45%; }
.im :where(.im-quadro[data-im-slot="bairro-5"][data-im-padrao]) img { object-position: 60% 60%; }
.im :where(.im-quadro[data-im-slot="anunciar"][data-im-padrao]) img { object-position: 50% 42%; }

.im .im-imovel { position: relative; }
.im .im-ficha { position: relative; min-width: 0; }
.im .im-preco { line-height: 1; overflow-wrap: anywhere; }
.im .im-preco strong { font-weight: inherit; white-space: nowrap; }
.im .im-preco small { font-family: var(--d-corpo); font-size: 1.05rem; font-weight: 600; letter-spacing: 0; }
.im .im-preco em { font-style: normal; font-size: .8em; }
.im .im-fatos b { font-weight: 800; }
.im .im-extras::first-letter { text-transform: uppercase; }
.im .im-fim { margin-top: 1.75rem; }
.im .im-notas { display: grid; gap: .8rem; margin-top: 1.2rem; }
.im .im-item-nome { font-weight: 700; }

/* O bloco inteiro é tocável: a mensagem sai com o nome do lugar. */
.im .im-bairros-lista li { position: relative; }
.im .im-toque::after { content: ""; position: absolute; z-index: 1; inset: 0; }
.im .im-toque:hover { text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .15em; }

.im .im-depoimentos { display: grid; gap: 2rem; margin-top: 1.75rem; }
.im .im-depoimentos blockquote { font-size: 1.3rem; line-height: 1.4; text-wrap: pretty; }
.im .im-autor { display: flex; align-items: center; gap: 1rem; margin-top: 1rem; font-weight: 700; }
.im .im-autor .im-quadro { flex: none; width: 4rem; height: 4rem; }

.im .im-dados dt { font-size: .95rem; }
.im .im-dados dd { font-weight: 600; line-height: 1.3; white-space: pre-line; overflow-wrap: anywhere; }
.im .im-dados a { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .2em; }
.im .im-rodape { width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; padding: 2.5rem 4.5rem 1.6rem 0; font-size: .95rem; }
.im .im-contato { padding-bottom: 0; }
.im .im-rodape-nome { font-weight: 700; }
`;
