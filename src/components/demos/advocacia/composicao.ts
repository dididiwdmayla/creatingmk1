import type { AdvocaciaComposicao } from "@/lib/demos/types";

/**
 * O desenho da `advocacia-acervo`. O esqueleto default é o da variante
 * `acervo` (fiel ao material bruto); cada knob de `AdvocaciaComposicao` vira
 * um `data-ad-*` na raiz e um bloco de regras aqui.
 *
 * Regras de casa: sai no servidor junto do HTML (ordem e coluna são layout);
 * nenhuma composição esconde TEXTO; nenhuma gravura fica atrás de texto ou
 * botão — toda imagem ocupa a própria célula da grade.
 */
export function atributosDaComposicao(c: AdvocaciaComposicao) {
  return {
    "data-ad-abertura": c.abertura,
    "data-ad-areas": c.areas,
    "data-ad-escritorio": c.escritorio,
    "data-ad-metodo": c.metodo,
    "data-ad-artigos": c.artigos,
    "data-ad-duvidas": c.duvidas,
    "data-ad-contato": c.contato,
  };
}

const BASE = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.ad { position: relative; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 17px; line-height: 1.6; }
.ad :is(h1, h2, h3, p, ul, ol, dl, dd, figure) { margin: 0; padding: 0; }
.ad :is(ul, ol) { list-style: none; }
.ad :is(h1, h2, h3) { font-family: var(--d-display); font-weight: 400; overflow-wrap: break-word; }
.ad a { color: inherit; text-decoration: none; }
.ad :is(a, summary):focus-visible { outline: 2px solid var(--d-accent); outline-offset: 4px; }
.ad section[id] { scroll-margin-top: 64px; }
.ad .ad-caixa { width: 100%; max-width: 1180px; margin-inline: auto; padding-inline: 20px; }
.ad .ad-gravura { display: block; max-width: 100%; height: auto; }
.ad .ad-foto { display: block; width: 100%; height: 100%; object-fit: cover; border-radius: var(--d-radius); }
.ad .ad-balanca { display: inline-block; width: 36px; height: 33px; flex: none; background: currentColor; -webkit-mask: url(/demos/advocacia/acervo/balanca-escura.webp) center / contain no-repeat; mask: url(/demos/advocacia/acervo/balanca-escura.webp) center / contain no-repeat; }
.ad .ad-rotulo { font-family: var(--d-mono); font-size: 11px; line-height: 1.6; letter-spacing: .22em; text-transform: uppercase; color: var(--d-accent); }
.ad .ad-titulo { margin-top: 20px; font-size: clamp(30px, 5vw, 46px); line-height: 1.12; letter-spacing: -.01em; text-wrap: balance; }
.ad .ad-lide { max-width: 56ch; color: var(--d-muted); }
.ad .ad-secao { padding-block: var(--d-sec-y); border-top: 1px solid var(--d-border); }

.ad .ad-botao { display: inline-block; padding: 15px 26px; border: 1px solid var(--d-accent); border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-size: 16px; line-height: 1.4; transition: background-color .25s, color .25s, transform .25s; }
.ad .ad-botao:hover { background: transparent; color: var(--d-accent); }
.ad[data-d-hover="lift"] .ad-botao:hover { transform: translateY(-3px); }
.ad[data-d-hover="zoom"] .ad-botao:hover { transform: scale(1.03); }
.ad[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .ad-botao:active { transform: scale(.97); }
@keyframes ad-pulso { 40% { transform: scale(1.05); } }
.ad[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .ad-botao:active { animation: ad-pulso 280ms ease; }

/* Cabeçalho: uma linha em qualquer largura. */
.ad .ad-nav { position: sticky; top: 0; z-index: 40; background: color-mix(in srgb, var(--d-bg) 94%, transparent); border-bottom: 1px solid var(--d-border); }
.ad .ad-nav-linha { display: flex; align-items: center; gap: 28px; padding-block: 18px; transition: padding .3s ease; }
.ad .ad-nav[data-rolou] .ad-nav-linha { padding-block: 11px; }
.ad .ad-nav-marca { display: flex; align-items: center; gap: 11px; min-width: 0; }
.ad .ad-nav-marca .ad-balanca { width: 26px; height: 24px; }
.ad .ad-nav-nome { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-family: var(--d-display); font-size: 19px; line-height: 1.35; }
.ad .ad-nav-rotulo { display: none; font-family: var(--d-mono); font-size: 9.5px; letter-spacing: .22em; text-transform: uppercase; color: var(--d-accent); }
.ad .ad-nav-links { display: none; margin-left: auto; flex: none; gap: 22px; font-size: 14px; white-space: nowrap; }
.ad .ad-nav-links a { padding: 2px 0; border-bottom: 1px solid transparent; }
.ad .ad-nav-links a:hover, .ad .ad-nav-links a[href="#contato"] { color: var(--d-accent); border-color: var(--d-accent); }
.ad .ad-nav-menu { position: relative; margin-left: auto; flex: none; }
.ad .ad-nav-menu summary { display: flex; align-items: center; gap: 10px; min-height: 44px; margin-block: -10px; cursor: pointer; list-style: none; font-size: 15px; }
.ad .ad-nav-menu summary::-webkit-details-marker { display: none; }
.ad .ad-nav-icone { width: 18px; height: 7px; border-block: 1px solid currentColor; transition: height .2s; }
.ad .ad-nav-menu[open] .ad-nav-icone { height: 1px; border-bottom: 0; }
.ad .ad-nav-menu nav { position: absolute; right: 0; top: calc(100% + 18px); display: grid; width: min(300px, calc(100vw - 40px)); background: var(--d-bg-elev); border: 1px solid var(--d-border); }
.ad .ad-nav-menu nav a { padding: 13px 18px; border-bottom: 1px solid var(--d-border); }
.ad .ad-nav-menu nav a:last-child { border-bottom: 0; }
@media (min-width: 640px) { .ad .ad-nav-rotulo { display: block; } }
@media (min-width: 1024px) { .ad .ad-nav-links { display: flex; } .ad .ad-nav-menu { display: none; } }

/* Abertura (gravura): texto à esquerda, Têmis na própria coluna. */
.ad .ad-hero-grade { display: grid; gap: 44px 40px; padding-block: 56px 64px; }
.ad .ad-hero-texto { min-width: 0; }
.ad .ad-hero-cidade { margin-bottom: 30px; }
.ad .ad-hero-nome { --porte: 1; font-family: var(--d-hero-font); font-size: calc(min(clamp(44px, 9vw, 88px) * var(--porte), (100vw - 40px) / (var(--ad-palavra) * .62)) * var(--d-hero-escala)); line-height: 1.04; letter-spacing: calc(-.015em + var(--d-hero-espaco)); }
.ad .ad-hero-nome[data-ad-porte="longo"] { --porte: .7; }
.ad .ad-hero-linha { display: block; overflow: hidden; padding-bottom: .14em; margin-bottom: -.14em; }
.ad .ad-hero-linha > span { display: block; }
@keyframes ad-sobe { from { transform: translateY(115%); } to { transform: none; } }
@media (prefers-reduced-motion: no-preference) { .ad:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .ad-hero-linha > span { animation: ad-sobe 1s cubic-bezier(.2, .85, .25, 1) both; } }
.ad .ad-hero-rotulo { margin-top: 22px; font-family: var(--d-mono); font-size: 12.5px; letter-spacing: .3em; text-transform: uppercase; color: var(--d-accent); }
.ad .ad-hero-apoio { margin-top: 20px; font-family: var(--d-display); font-size: clamp(20px, 2.6vw, 26px); line-height: 1.3; }
.ad .ad-hero-p { margin-top: 30px; max-width: 44ch; font-size: clamp(17px, 2.2vw, 20px); line-height: 1.55; color: var(--d-muted); }
.ad .ad-hero-acao { display: flex; flex-wrap: wrap; align-items: center; gap: 18px 28px; margin-top: 36px; }
.ad .ad-hero-registro { font-family: var(--d-mono); font-size: 12px; letter-spacing: .08em; color: var(--d-muted); }
.ad .ad-slot-hero { justify-self: center; }
.ad .ad-slot-hero .ad-gravura { opacity: .82; width: auto; height: min(440px, 112vw); }
.ad .ad-slot-hero[data-ad-foto] { width: min(100%, 420px); aspect-ratio: 4 / 5; }
.ad[data-ad-alinha="centro"] .ad-hero-texto { text-align: center; }
.ad[data-ad-alinha="direita"] .ad-hero-texto { text-align: right; }
.ad[data-ad-alinha="centro"] .ad-hero-p { margin-inline: auto; }
.ad[data-ad-alinha="direita"] .ad-hero-p { margin-left: auto; }
.ad[data-ad-alinha="centro"] .ad-hero-acao { justify-content: center; }
.ad[data-ad-alinha="direita"] .ad-hero-acao { justify-content: flex-end; }
@media (min-width: 900px) {
  .ad .ad-hero-grade { grid-template-columns: minmax(0, 1.75fr) minmax(0, 1fr); align-items: end; padding-block: 72px 0; }
  .ad .ad-hero-texto { padding-bottom: 72px; }
  .ad .ad-slot-hero .ad-gravura { height: min(600px, calc(100svh - 150px)); min-height: 440px; }
  .ad .ad-slot-hero[data-ad-foto] { margin-bottom: 72px; }
  .ad .ad-hero-nome { font-size: calc(min(clamp(44px, 7.4vw, 88px) * var(--porte), 690px / (var(--ad-palavra) * .62)) * var(--d-hero-escala)); }
}

/* Áreas (grade): três colunas de fio, preenchimento que sobe no hover. */
.ad .ad-colunas { width: 187px; margin: 0 auto 44px; }
.ad .ad-areas .ad-cabeca { display: grid; gap: 14px 40px; margin-bottom: 40px; }
.ad .ad-areas .ad-titulo { margin: 0; max-width: 34ch; font-size: clamp(22px, 3vw, 30px); line-height: 1.3; }
.ad .ad-areas .ad-lide { margin: -16px 0 40px; }
.ad .ad-areas-lista { display: grid; border-top: 1px solid var(--d-border); border-left: 1px solid var(--d-border); }
.ad .ad-area { padding: 30px 26px 34px; border-right: 1px solid var(--d-border); border-bottom: 1px solid var(--d-border); background: linear-gradient(var(--d-accent), var(--d-accent)) 0 100% / 100% 0 no-repeat; transition: background-size .42s cubic-bezier(.2, .8, .2, 1), color .3s; }
.ad .ad-area-marca { display: flex; justify-content: space-between; align-items: flex-start; color: var(--d-accent); transition: color .3s; }
.ad .ad-area-numero { font-family: var(--d-mono); font-size: 12px; letter-spacing: .14em; }
.ad .ad-area h3 { margin-top: 26px; font-size: 27px; line-height: 1.2; }
.ad .ad-area p { margin-top: 12px; font-size: 16px; color: var(--d-muted); transition: color .3s; }
@media (min-width: 640px) { .ad .ad-areas-lista { grid-template-columns: 1fr 1fr; } }
@media (min-width: 980px) { .ad .ad-areas-lista { grid-template-columns: repeat(3, 1fr); } .ad .ad-areas .ad-cabeca { grid-template-columns: 1fr 2fr; } }

/* Escritório (lado): texto corrido e responsáveis lado a lado. */
.ad .ad-escritorio { background: var(--d-bg-alt); }
.ad .ad-escritorio-grade { display: grid; gap: 48px 64px; }
.ad .ad-corrido { display: grid; gap: 18px; margin-top: 28px; max-width: 60ch; color: var(--d-muted); }
.ad .ad-slot-escritorio .ad-gravura { width: auto; height: 170px; }
.ad .ad-slot-escritorio[data-ad-foto] { aspect-ratio: 4 / 3; }
.ad .ad-responsaveis { margin-top: 32px; }
.ad .ad-responsaveis li { padding-block: 24px; border-top: 1px solid var(--d-border); }
.ad .ad-responsaveis h3 { margin-top: 8px; font-size: 25px; line-height: 1.25; }
.ad .ad-responsaveis li > p:last-child:not(.ad-rotulo) { margin-top: 8px; font-size: 16px; color: var(--d-muted); }
@media (min-width: 900px) { .ad .ad-escritorio-grade { grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); } }

/* Método (linha): o fio vertical com os lacres por cima. */
.ad .ad-metodo .ad-titulo { max-width: 20ch; }
.ad .ad-metodo .ad-lide { margin-top: 20px; max-width: 46ch; }
.ad .ad-metodo-trilho { position: relative; margin-top: 56px; }
.ad .ad-metodo-fio { position: absolute; top: 0; bottom: 0; left: 27px; width: 1px; background: var(--d-border); }
.ad .ad-metodo-progresso { display: block; width: 100%; height: 100%; background: var(--d-accent); transform-origin: top; }
.ad .ad-etapas { position: relative; display: grid; gap: clamp(38px, 6vw, 58px); }
.ad .ad-etapa { display: grid; grid-template-columns: 54px minmax(0, 1fr); gap: 22px; align-items: start; }
.ad .ad-lacre { width: 54px; border-radius: 50%; background: var(--d-bg); }
.ad .ad-etapa-numero { font-family: var(--d-mono); font-size: 12px; letter-spacing: .18em; color: var(--d-accent); }
.ad .ad-etapa h3 { margin-top: 4px; font-size: clamp(23px, 3vw, 28px); line-height: 1.2; }
.ad .ad-etapa-texto > p { margin-top: 10px; max-width: 60ch; color: var(--d-muted); }
@media (min-width: 900px) { .ad .ad-etapa { grid-template-columns: 54px minmax(0, 1fr); gap: 34px; } }

/* Artigos (faixa): a única seção de fundo invertido. */
.ad .ad-artigos-topo { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 32px 48px; margin-bottom: 44px; }
.ad .ad-artigos-topo > div { flex: 1 1 420px; min-width: 0; }
.ad .ad-artigos .ad-titulo { max-width: 22ch; }
.ad .ad-artigos .ad-lide { margin-top: 18px; }
.ad .ad-codigos { width: 186px; }
.ad .ad-artigos-lista { display: grid; gap: 32px; }
.ad .ad-artigo-numero { font-family: var(--d-mono); font-size: 12px; letter-spacing: .14em; color: var(--d-accent); }
.ad .ad-artigos h3 { margin-top: 14px; font-size: 24px; line-height: 1.28; }
.ad .ad-artigos-lista p { margin-top: 12px; font-size: 16px; color: var(--d-muted); }
.ad[data-ad-artigos="faixa"] .ad-artigos { --faixa-suave: color-mix(in srgb, var(--d-bg) 74%, var(--d-text)); background: var(--d-text); color: var(--d-bg); border-color: var(--d-text); }
.ad[data-ad-artigos="faixa"] .ad-artigos :is(.ad-rotulo, .ad-artigo-numero) { color: var(--d-accent-2); }
.ad[data-ad-artigos="faixa"] .ad-artigos :is(.ad-lide, .ad-artigos-lista p) { color: var(--faixa-suave); }
.ad[data-ad-artigos="faixa"] .ad-artigos-lista { --faixa-fio: 1px solid color-mix(in srgb, var(--d-bg) 26%, var(--d-text)); gap: 0; border-top: var(--faixa-fio); border-left: var(--faixa-fio); }
.ad[data-ad-artigos="faixa"] .ad-artigos-lista li { padding: 26px 24px 30px; border-right: var(--faixa-fio); border-bottom: var(--faixa-fio); }
@media (min-width: 900px) { .ad .ad-artigos-lista { grid-template-columns: repeat(3, 1fr); } }

/* Dúvidas (lateral): título ao lado do acordeão. */
.ad .ad-duvidas-grade { display: grid; gap: 40px 64px; }
.ad .ad-duvidas .ad-titulo { font-size: clamp(28px, 4vw, 40px); }
.ad .ad-duvida { border-bottom: 1px solid var(--d-border); }
.ad .ad-duvida:first-child { border-top: 1px solid var(--d-border); }
.ad .ad-duvida summary { display: flex; align-items: baseline; gap: 18px; padding-block: 20px; cursor: pointer; list-style: none; }
.ad .ad-duvida summary::-webkit-details-marker { display: none; }
.ad .ad-duvida-numero { font-family: var(--d-mono); font-size: 12px; color: var(--d-accent); }
.ad .ad-duvida h3 { flex: 1; font-family: var(--d-corpo); font-size: 18px; line-height: 1.4; }
.ad .ad-duvida-sinal { align-self: center; flex: none; width: 13px; height: 13px; background: linear-gradient(currentColor, currentColor) center / 13px 1px no-repeat, linear-gradient(currentColor, currentColor) center / 1px 13px no-repeat; }
.ad .ad-duvida[open] .ad-duvida-sinal { background: linear-gradient(currentColor, currentColor) center / 13px 1px no-repeat; }
.ad .ad-duvida > p { max-width: 62ch; padding-bottom: 24px; color: var(--d-muted); }
.ad details.ad-duvida > p { padding-left: 34px; }
@media (min-width: 900px) { .ad .ad-duvidas-grade { grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr); } }

/* Contato (dupla) e rodapé. */
.ad .ad-contato { background: var(--d-bg-alt); }
.ad .ad-contato-grade { display: grid; gap: 48px 64px; }
.ad .ad-contato .ad-lide { margin-top: 18px; max-width: 46ch; }
.ad .ad-contato .ad-botao { margin-top: 30px; }
.ad .ad-dado { padding-block: 18px; border-top: 1px solid var(--d-border); }
.ad .ad-dado dt { font-family: var(--d-mono); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--d-accent); }
.ad .ad-dado dd { margin-top: 6px; font-size: 18px; line-height: 1.45; white-space: pre-line; overflow-wrap: anywhere; }
.ad .ad-dado a { border-bottom: 1px solid var(--d-border); }
.ad .ad-dado a:hover { color: var(--d-accent); border-color: var(--d-accent); }
@media (min-width: 900px) { .ad .ad-contato-grade { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ad .ad-contato-grade > :only-child { grid-column: 1 / -1; } }
.ad .ad-rodape { padding-block: 56px 48px; border-top: 1px solid var(--d-border); text-align: center; font-size: 15px; color: var(--d-muted); }
.ad .ad-louros { width: 150px; margin: 0 auto 22px; }
.ad .ad-rodape-nome { font-family: var(--d-display); font-size: 24px; line-height: 1.25; color: var(--d-text); }
.ad .ad-rodape-aviso { margin-top: 14px; font-size: 14px; }
.ad .ad-rodape-aviso + .ad-rodape-aviso { margin-top: 2px; }
`;

/** Hover das áreas: só com ponteiro de verdade (no toque, o estado gruda). */
const HOVER = `
@media (hover: hover) {
  .ad .ad-area:hover { background-size: 100% 100%; color: var(--d-accent-ink); }
  .ad .ad-area:hover :is(p, .ad-area-marca) { color: var(--d-accent-ink); }
}
@media (prefers-reduced-motion: reduce) { .ad *, .ad .ad-area { transition: none; } }
`;

export const ADVOCACIA_COMPOSICAO_CSS = BASE + HOVER;
