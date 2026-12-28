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
.ad .ad-rotulo { font-family: var(--d-mono); font-size: 11px; line-height: 1.6; letter-spacing: .22em; text-transform: uppercase; color: var(--d-accent-texto, var(--d-accent)); }
.ad .ad-titulo { margin-top: 20px; font-size: clamp(30px, 5vw, 46px); line-height: 1.12; letter-spacing: -.01em; text-wrap: balance; }
.ad .ad-lide { max-width: 56ch; color: var(--d-muted); }
.ad .ad-secao { padding-block: var(--d-sec-y); border-top: 1px solid var(--d-border); }

.ad .ad-botao { display: inline-block; padding: 15px 26px; border: 1px solid var(--d-accent); border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-size: 16px; line-height: 1.4; transition: background-color .25s, color .25s, transform .25s; }
.ad .ad-botao:hover { background: transparent; color: var(--d-accent-texto, var(--d-accent)); }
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
.ad .ad-nav-rotulo { display: none; font-family: var(--d-mono); font-size: 9.5px; letter-spacing: .22em; text-transform: uppercase; color: var(--d-accent-texto, var(--d-accent)); }
.ad .ad-nav-links { display: none; margin-left: auto; flex: none; gap: 22px; font-size: 14px; white-space: nowrap; }
.ad .ad-nav-links a { padding: 2px 0; border-bottom: 1px solid transparent; }
.ad .ad-nav-links a:hover, .ad .ad-nav-links a[href="#contato"] { color: var(--d-accent-texto, var(--d-accent)); border-color: var(--d-accent); }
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
.ad .ad-hero-rotulo { margin-top: 22px; font-family: var(--d-mono); font-size: 12.5px; letter-spacing: .3em; text-transform: uppercase; color: var(--d-accent-texto, var(--d-accent)); }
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
.ad .ad-area-marca { display: flex; justify-content: space-between; align-items: flex-start; color: var(--d-accent-texto, var(--d-accent)); transition: color .3s; }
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
.ad .ad-lacre { width: 54px; border-radius: 50%; background: var(--cp-fundo, var(--d-bg)); }
.ad .ad-etapa-numero { font-family: var(--d-mono); font-size: 12px; letter-spacing: .18em; color: var(--d-accent-texto, var(--d-accent)); }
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
.ad .ad-artigo-numero { font-family: var(--d-mono); font-size: 12px; letter-spacing: .14em; color: var(--d-accent-texto, var(--d-accent)); }
.ad .ad-artigos h3 { margin-top: 14px; font-size: 24px; line-height: 1.28; }
.ad .ad-artigos-lista p { margin-top: 12px; font-size: 16px; color: var(--d-muted); }
.ad[data-ad-artigos="faixa"] .ad-artigos { --faixa-suave: color-mix(in srgb, var(--d-bg) 74%, var(--d-text)); background: var(--d-text); color: var(--d-bg); border-color: var(--d-text); }
.ad[data-ad-artigos="faixa"] .ad-artigos :is(.ad-rotulo, .ad-artigo-numero) { color: var(--ad-faixa-rotulo, var(--d-accent-2)); }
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
.ad .ad-duvida-numero { font-family: var(--d-mono); font-size: 12px; color: var(--d-accent-texto, var(--d-accent)); }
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
.ad .ad-dado dt { font-family: var(--d-mono); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--d-accent-texto, var(--d-accent)); }
.ad .ad-dado dd { margin-top: 6px; font-size: 18px; line-height: 1.45; white-space: pre-line; overflow-wrap: anywhere; }
.ad .ad-dado a { border-bottom: 1px solid var(--d-border); }
.ad .ad-dado a:hover { color: var(--d-accent-texto, var(--d-accent)); border-color: var(--d-accent); }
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
  .ad:is([data-ad-areas="grade"], [data-ad-areas="tabela"]) .ad-area:hover { background-size: 100% 100%; color: var(--d-accent-ink); }
  .ad:is([data-ad-areas="grade"], [data-ad-areas="tabela"]) .ad-area:hover :is(p, .ad-area-marca) { color: var(--d-accent-ink); }
}
@media (prefers-reduced-motion: reduce) { .ad *, .ad .ad-area { transition: none; } }
`;

/* ═══ Gabinete ═══ tudo no eixo, fio duplo, serifa clássica. */
const GABINETE = `
.ad[data-ad-abertura="eixo"] { font-size: 18px; }
.ad[data-ad-abertura="eixo"] .ad-titulo { font-size: clamp(34px, 5vw, 54px); font-weight: 600; }
.ad[data-ad-abertura="eixo"] .ad-nav-nome { font-size: 22px; font-weight: 600; }
.ad[data-ad-abertura="eixo"] .ad-hero-grade { grid-template-columns: minmax(0, 1fr); grid-template-areas: "figura" "cidade" "nome" "rotulo" "apoio" "texto" "acao"; gap: 0; align-items: center; padding-block: 28px 64px; }
.ad[data-ad-abertura="eixo"] .ad-hero-texto { display: contents; }
.ad[data-ad-abertura="eixo"] .ad-hero-cidade { grid-area: cidade; margin: 24px 0 0; text-align: center; }
.ad[data-ad-abertura="eixo"] .ad-hero-nome { grid-area: nome; margin-top: 16px; padding-top: 22px; border-top: 4px double var(--d-accent); text-align: center; font-weight: 600; line-height: 1; font-size: calc(min(clamp(46px, 9.6vw, 128px) * var(--porte), (100vw - 40px) / (var(--ad-palavra) * .56), 1140px / (var(--ad-palavra) * .56)) * var(--d-hero-escala)); }
.ad[data-ad-abertura="eixo"] .ad-hero-rotulo { grid-area: rotulo; margin-top: 14px; padding-bottom: 22px; border-bottom: 4px double var(--d-accent); text-align: center; }
.ad[data-ad-abertura="eixo"] .ad-hero-nome:last-of-type:has(+ :not(.ad-hero-rotulo)) { padding-bottom: 22px; border-bottom: 4px double var(--d-accent); }
.ad[data-ad-abertura="eixo"] .ad-hero-apoio { grid-area: apoio; text-align: center; }
.ad[data-ad-abertura="eixo"] .ad-hero-p { grid-area: texto; margin: 28px auto 0; text-align: center; }
.ad[data-ad-abertura="eixo"] .ad-hero-acao { grid-area: acao; justify-content: center; flex-direction: column; margin-top: 30px; }
.ad[data-ad-abertura="eixo"] .ad-slot-hero { grid-area: figura; }
.ad[data-ad-abertura="eixo"] .ad-slot-hero .ad-gravura { opacity: 1; height: 300px; min-height: 0; }
.ad[data-ad-abertura="eixo"] .ad-slot-hero[data-ad-foto] { width: 230px; margin: 0; padding: 8px; border: 4px double var(--d-accent); }
@media (min-width: 900px) {
  .ad[data-ad-abertura="eixo"] .ad-hero-grade { grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); grid-template-areas: "cidade cidade cidade" "nome nome nome" "rotulo rotulo rotulo" "apoio apoio apoio" "texto figura acao"; padding-block: 44px 0; }
  .ad[data-ad-abertura="eixo"] .ad-hero-cidade { margin-top: 0; }
  .ad[data-ad-abertura="eixo"] .ad-hero-p { margin: 0; text-align: right; justify-self: end; max-width: 30ch; }
  .ad[data-ad-abertura="eixo"] .ad-hero-acao { margin: 0; align-items: flex-start; }
  .ad[data-ad-abertura="eixo"] .ad-slot-hero { margin: 30px 56px 0; }
  .ad[data-ad-abertura="eixo"] .ad-slot-hero .ad-gravura { height: clamp(380px, 54vh, 520px); }
  .ad[data-ad-abertura="eixo"] .ad-slot-hero[data-ad-foto] { width: 320px; margin: 36px 56px 56px; }
}

.ad[data-ad-areas="indice"] .ad-areas .ad-cabeca { display: block; text-align: center; margin-bottom: 44px; }
.ad[data-ad-areas="indice"] .ad-areas .ad-titulo { max-width: none; margin-top: 14px; font-size: clamp(34px, 5vw, 54px); line-height: 1.1; }
.ad[data-ad-areas="indice"] .ad-areas .ad-lide { margin: -24px auto 40px; text-align: center; }
.ad[data-ad-areas="indice"] .ad-areas-lista { border: 0; border-top: 4px double var(--d-accent); grid-template-columns: minmax(0, 1fr); column-gap: 72px; }
.ad[data-ad-areas="indice"] .ad-area { display: grid; grid-template-columns: 58px minmax(0, 1fr); padding: 24px 0; border-right: 0; background: none; }
.ad[data-ad-areas="indice"] .ad-area-marca { grid-row: 1 / span 2; }
.ad[data-ad-areas="indice"] .ad-area-marca .ad-balanca { display: none; }
.ad[data-ad-areas="indice"] .ad-area-numero { font-family: var(--d-display); font-size: 28px; line-height: 1.1; letter-spacing: 0; }
.ad[data-ad-areas="indice"] .ad-area h3 { margin: 0; font-size: 30px; font-weight: 600; line-height: 1.1; }
.ad[data-ad-areas="indice"] .ad-area p { margin-top: 8px; }
@media (min-width: 900px) { .ad[data-ad-areas="indice"] .ad-areas-lista { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
/* No celular o índice vira quadro de duas colunas, no eixo e dentro da
   moldura: em lista, ele e a "titulos" eram o mesmo site em tons de cinza. */
@media (max-width: 899px) {
  .ad[data-ad-areas="indice"] .ad-areas-lista { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 0; border: 4px double var(--d-accent); }
  .ad[data-ad-areas="indice"] .ad-area { display: block; padding: 22px 12px 24px; border-bottom: 0; box-shadow: 1px 0 var(--d-border), 0 -1px var(--d-border); text-align: center; }
  .ad[data-ad-areas="indice"] .ad-area-marca { justify-content: center; }
  .ad[data-ad-areas="indice"] .ad-area-numero { font-size: 40px; }
  .ad[data-ad-areas="indice"] .ad-area h3 { margin-top: 10px; font-size: 23px; }
  .ad[data-ad-areas="indice"] .ad-area p { font-size: 15px; line-height: 1.45; }
}

.ad[data-ad-escritorio="moldura"] .ad-escritorio-grade { grid-template-columns: minmax(0, 1fr); gap: 44px; }
.ad[data-ad-escritorio="moldura"] .ad-escritorio .ad-cabeca { text-align: center; }
.ad[data-ad-escritorio="moldura"] .ad-escritorio .ad-titulo { max-width: 24ch; margin-inline: auto; }
.ad[data-ad-escritorio="moldura"] .ad-corrido { display: block; max-width: none; margin-top: 36px; }
.ad[data-ad-escritorio="moldura"] .ad-corrido p + p { margin-top: 18px; }
.ad[data-ad-escritorio="moldura"] .ad-slot-escritorio { display: grid; place-items: center; width: min(100%, 320px); margin-inline: auto; padding: 28px; border: 4px double var(--d-accent); }
.ad[data-ad-escritorio="moldura"] .ad-slot-escritorio .ad-gravura { height: 220px; }
.ad[data-ad-escritorio="moldura"] .ad-slot-escritorio[data-ad-foto] { padding: 8px; }
.ad[data-ad-escritorio="moldura"] .ad-responsaveis h3 { font-size: 28px; font-weight: 600; line-height: 1.15; }
@media (min-width: 900px) {
  .ad[data-ad-escritorio="moldura"] .ad-corrido { columns: 2; column-gap: 56px; }
  .ad[data-ad-escritorio="moldura"] .ad-escritorio-lado { display: grid; grid-template-columns: 320px minmax(0, 1fr); gap: 56px; align-items: center; }
  .ad[data-ad-escritorio="moldura"] .ad-responsaveis { margin: 0; }
}

.ad[data-ad-metodo="alternada"] .ad-metodo .ad-cabeca { text-align: center; }
.ad[data-ad-metodo="alternada"] .ad-metodo .ad-titulo { max-width: 24ch; margin-inline: auto; }
.ad[data-ad-metodo="alternada"] .ad-metodo .ad-lide { margin-inline: auto; text-align: center; }
.ad[data-ad-metodo="alternada"] .ad-metodo-fio { left: 50%; }
.ad[data-ad-metodo="alternada"] .ad-etapa { grid-template-columns: minmax(0, 1fr); justify-items: center; gap: 14px; text-align: center; }
.ad[data-ad-metodo="alternada"] .ad-etapa-texto { padding-block: 6px; background: var(--cp-fundo, var(--d-bg)); }
.ad[data-ad-metodo="alternada"] .ad-etapas { gap: 24px; }
.ad[data-ad-metodo="alternada"] .ad-lacre { width: 72px; }
.ad[data-ad-metodo="alternada"] .ad-etapa h3 { font-size: 30px; font-weight: 600; }
@media (min-width: 900px) {
  .ad[data-ad-metodo="alternada"] .ad-etapas { gap: 18px; }
  .ad[data-ad-metodo="alternada"] .ad-etapa { grid-template-columns: minmax(0, 1fr) 72px minmax(0, 1fr); gap: 40px; align-items: center; text-align: left; justify-items: stretch; }
  .ad[data-ad-metodo="alternada"] .ad-lacre { grid-column: 2; grid-row: 1; }
  .ad[data-ad-metodo="alternada"] .ad-etapa-texto { grid-column: 3; grid-row: 1; }
  .ad[data-ad-metodo="alternada"] .ad-etapa:nth-child(even) .ad-etapa-texto { grid-column: 1; text-align: right; }
}

.ad[data-ad-artigos="estante"] .ad-artigos { background: var(--d-bg-alt); }
.ad[data-ad-artigos="estante"] .ad-codigos { width: 100%; max-width: 372px; margin-inline: auto; }
.ad[data-ad-artigos="estante"] .ad-artigos-lista { grid-template-columns: minmax(0, 1fr); gap: 0; border-top: 4px double var(--d-accent); }
.ad[data-ad-artigos="estante"] .ad-artigos-lista li { padding-block: 24px; border-bottom: 1px solid var(--d-border); }
.ad[data-ad-artigos="estante"] .ad-artigo-numero { display: none; }
.ad[data-ad-artigos="estante"] .ad-artigos h3 { margin: 0; font-size: 28px; font-weight: 600; line-height: 1.15; }
.ad[data-ad-artigos="estante"] .ad-artigos-lista p { margin-top: 8px; }
@media (min-width: 900px) {
  .ad[data-ad-artigos="estante"] .ad-artigos .ad-caixa { display: grid; grid-template-columns: 372px minmax(0, 1fr); gap: 72px; align-items: center; }
  .ad[data-ad-artigos="estante"] .ad-artigos-topo { display: block; margin: 0; }
  .ad[data-ad-artigos="estante"] .ad-codigos { margin-top: 36px; }
}

.ad[data-ad-duvidas="central"] .ad-duvidas-grade { grid-template-columns: minmax(0, 1fr); max-width: 860px; }
.ad[data-ad-duvidas="central"] .ad-duvidas .ad-cabeca { text-align: center; }
.ad[data-ad-duvidas="central"] .ad-duvidas-lista { padding: 8px clamp(16px, 4vw, 40px); border: 4px double var(--d-accent); }
.ad[data-ad-duvidas="central"] .ad-duvida:first-child { border-top: 0; }
.ad[data-ad-duvidas="central"] .ad-duvida:last-child { border-bottom: 0; }
.ad[data-ad-duvidas="central"] .ad-duvida h3 { font-family: var(--d-display); font-size: 24px; font-weight: 600; line-height: 1.2; }
.ad[data-ad-duvidas="central"] .ad-duvida-numero { display: none; }
.ad[data-ad-duvidas="central"] details.ad-duvida > p { padding-left: 0; }

.ad[data-ad-contato="cartao"] .ad-contato { background: none; }
.ad[data-ad-contato="cartao"] .ad-contato-grade { grid-template-columns: minmax(0, 1fr); gap: 0; justify-items: center; max-width: 820px; text-align: center; }
.ad[data-ad-contato="cartao"] .ad-contato .ad-lide { margin-inline: auto; }
.ad[data-ad-contato="cartao"] .ad-dados { display: flex; flex-wrap: wrap; justify-content: center; gap: 24px 48px; width: 100%; margin-top: 44px; padding-top: 32px; border-top: 4px double var(--d-accent); }
.ad[data-ad-contato="cartao"] .ad-dados .ad-dado { padding: 0; border: 0; max-width: 34ch; }
`;

/* ═══ Beca ═══ o nome é a página; tipografia no lugar da gravura. */
const BECA = `
.ad[data-ad-abertura="assinatura"] { font-size: 18px; }
.ad[data-ad-abertura="assinatura"] .ad-nav { border-bottom-color: transparent; }
.ad[data-ad-abertura="assinatura"] .ad-nav-marca .ad-balanca { display: none; }
.ad[data-ad-abertura="assinatura"] .ad-hero-grade { grid-template-columns: 104px minmax(0, 1fr); grid-template-areas: "cidade cidade" "nome nome" "apoio apoio" "figura rotulo" "texto texto" "acao acao"; gap: 0 22px; align-items: center; align-content: center; min-height: min(760px, calc(100svh - 64px)); padding-block: 40px 56px; }
.ad[data-ad-abertura="assinatura"] .ad-hero-texto { display: contents; }
.ad[data-ad-abertura="assinatura"] .ad-hero-cidade { grid-area: cidade; margin-bottom: 18px; }
.ad[data-ad-abertura="assinatura"] .ad-hero-nome { --teto: 300px; grid-area: nome; line-height: .92; letter-spacing: calc(-.035em + var(--d-hero-espaco)); font-size: calc(min(var(--teto), (100vw - 40px) / (var(--ad-palavra) * .56), 1140px / (var(--ad-palavra) * .56)) * var(--d-hero-escala)); }
.ad[data-ad-abertura="assinatura"] .ad-hero-nome[data-ad-porte="medio"] { --teto: clamp(64px, 14vw, 176px); }
.ad[data-ad-abertura="assinatura"] .ad-hero-nome[data-ad-porte="longo"] { --teto: clamp(46px, 8.2vw, 108px); line-height: .98; }
.ad[data-ad-abertura="assinatura"] .ad-hero-linha { padding-bottom: .2em; margin-bottom: -.2em; }
.ad[data-ad-abertura="assinatura"] .ad-hero-apoio { grid-area: apoio; }
.ad[data-ad-abertura="assinatura"] .ad-slot-hero { grid-area: figura; justify-self: start; margin-top: 36px; width: 104px; height: 104px; aspect-ratio: auto; overflow: hidden; border: 1px solid var(--d-accent); border-radius: 50%; }
.ad[data-ad-abertura="assinatura"] .ad-slot-hero .ad-gravura { width: 210%; max-width: none; height: auto; min-height: 0; margin: 6% 0 0 -8%; opacity: 1; }
.ad[data-ad-abertura="assinatura"] .ad-slot-hero[data-ad-foto] { margin-bottom: 0; }
.ad[data-ad-abertura="assinatura"] .ad-hero-rotulo { grid-area: rotulo; margin-top: 36px; }
.ad[data-ad-abertura="assinatura"] .ad-hero-p { grid-area: texto; margin: 26px 0 0; font-family: var(--d-display); font-size: clamp(22px, 2.5vw, 30px); line-height: 1.3; color: var(--d-text); }
.ad[data-ad-abertura="assinatura"] .ad-hero-acao { grid-area: acao; margin-top: 30px; }
/* No centro, o medalhão desce para o eixo junto do texto. */
.ad[data-ad-abertura="assinatura"][data-ad-alinha="centro"] .ad-hero-grade { grid-template-columns: minmax(0, 1fr); grid-template-areas: "cidade" "nome" "apoio" "figura" "rotulo" "texto" "acao"; justify-items: center; text-align: center; }
.ad[data-ad-abertura="assinatura"][data-ad-alinha="centro"] .ad-slot-hero { justify-self: center; }
.ad[data-ad-abertura="assinatura"][data-ad-alinha="centro"] .ad-hero-rotulo { margin-top: 20px; }
.ad[data-ad-abertura="assinatura"][data-ad-alinha="direita"] :is(.ad-hero-cidade, .ad-hero-nome, .ad-hero-apoio) { text-align: right; }
@media (min-width: 900px) {
  .ad[data-ad-abertura="assinatura"] .ad-hero-grade { grid-template-columns: 168px minmax(0, 1fr) auto; grid-template-areas: "cidade cidade cidade" "nome nome nome" "apoio apoio apoio" "figura rotulo acao" "figura texto acao"; column-gap: 36px; }
  .ad[data-ad-abertura="assinatura"] .ad-slot-hero { width: 168px; height: 168px; margin-top: 52px; }
  .ad[data-ad-abertura="assinatura"] .ad-hero-rotulo { align-self: end; margin-top: 52px; }
  .ad[data-ad-abertura="assinatura"] .ad-hero-p { align-self: start; margin-top: 12px; max-width: 34ch; }
  .ad[data-ad-abertura="assinatura"] .ad-hero-acao { margin-top: 52px; flex-direction: column; align-items: flex-start; }
  .ad[data-ad-abertura="assinatura"][data-ad-alinha="centro"] .ad-hero-grade { grid-template-columns: minmax(0, 1fr); grid-template-areas: "cidade" "nome" "apoio" "figura" "rotulo" "texto" "acao"; }
  .ad[data-ad-abertura="assinatura"][data-ad-alinha="centro"] .ad-hero-acao { margin-top: 30px; align-items: center; }
}

.ad[data-ad-areas="titulos"] .ad-areas .ad-cabeca { display: block; margin-bottom: 30px; }
.ad[data-ad-areas="titulos"] .ad-areas .ad-titulo { margin-top: 12px; }
.ad[data-ad-areas="titulos"] .ad-areas .ad-lide { margin: -12px 0 30px; }
.ad[data-ad-areas="titulos"] .ad-areas-lista { grid-template-columns: minmax(0, 1fr); border-left: 0; }
.ad[data-ad-areas="titulos"] .ad-area { padding: 24px 0 26px; border-right: 0; background: none; }
.ad[data-ad-areas="titulos"] .ad-area-marca { display: none; }
.ad[data-ad-areas="titulos"] .ad-area h3 { margin: 0; font-size: clamp(38px, 7vw, 84px); line-height: 1; letter-spacing: -.025em; transition: color .3s; }
@media (min-width: 900px) { .ad[data-ad-areas="titulos"] .ad-area { display: grid; grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr); gap: 48px; align-items: center; } .ad[data-ad-areas="titulos"] .ad-area p { margin: 0; } }

.ad[data-ad-escritorio="carta"] .ad-escritorio-grade { grid-template-columns: minmax(0, 1fr); max-width: 800px; gap: 36px; }
.ad[data-ad-escritorio="carta"] .ad-escritorio .ad-titulo { font-size: clamp(32px, 4.6vw, 46px); }
.ad[data-ad-escritorio="carta"] .ad-corrido { max-width: none; gap: 24px; font-family: var(--d-display); font-size: clamp(21px, 2.4vw, 27px); line-height: 1.45; color: var(--d-text); }
.ad[data-ad-escritorio="carta"] .ad-slot-escritorio .ad-gravura { height: 104px; }
.ad[data-ad-escritorio="carta"] .ad-responsaveis h3 { font-size: 23px; }
@media (min-width: 700px) { .ad[data-ad-escritorio="carta"] .ad-responsaveis { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 40px; } }

.ad[data-ad-metodo="numerais"] .ad-metodo .ad-titulo { max-width: 16ch; font-size: clamp(38px, 7vw, 76px); line-height: 1; }
.ad[data-ad-metodo="numerais"] .ad-metodo-fio { display: none; }
.ad[data-ad-metodo="numerais"] .ad-metodo-trilho { margin-top: 44px; }
.ad[data-ad-metodo="numerais"] .ad-etapas { gap: 0; }
.ad[data-ad-metodo="numerais"] .ad-etapa { grid-template-columns: minmax(0, 1fr); gap: 20px; padding-block: 28px; border-top: 1px solid var(--d-border); }
.ad[data-ad-metodo="numerais"] .ad-etapa-texto { display: grid; grid-template-columns: 96px minmax(0, 1fr); column-gap: 18px; }
.ad[data-ad-metodo="numerais"] .ad-etapa-numero { grid-row: 1 / span 2; font-family: var(--d-display); font-size: 76px; line-height: .82; letter-spacing: -.05em; }
.ad[data-ad-metodo="numerais"] .ad-etapa h3 { margin: 0; }
.ad[data-ad-metodo="numerais"] .ad-etapa-texto > p { grid-column: 2; }
.ad[data-ad-metodo="numerais"] .ad-etapa:not(:last-child) .ad-lacre { display: none; }
.ad[data-ad-metodo="numerais"] .ad-etapa:last-child .ad-lacre { order: 1; width: 88px; margin: 12px 0 0 114px; }
@media (min-width: 900px) {
  .ad[data-ad-metodo="numerais"] .ad-etapa-texto { grid-template-columns: 260px minmax(0, 1fr); column-gap: 40px; }
  .ad[data-ad-metodo="numerais"] .ad-etapa-numero { font-size: 168px; }
  .ad[data-ad-metodo="numerais"] .ad-etapa h3 { align-self: end; font-size: 36px; }
  .ad[data-ad-metodo="numerais"] .ad-etapa:last-child .ad-lacre { margin-left: 300px; }
}

.ad[data-ad-artigos="destaque"] .ad-artigo-numero { display: none; }
.ad[data-ad-artigos="destaque"] .ad-artigos-lista { grid-template-columns: minmax(0, 1fr); }
.ad[data-ad-artigos="destaque"] .ad-artigos-lista li { padding-top: 22px; border-top: 1px solid var(--d-border); }
.ad[data-ad-artigos="destaque"] .ad-artigos h3 { margin: 0; }
.ad[data-ad-artigos="destaque"] .ad-artigos-lista li:first-child { padding: 32px 26px; border: 0; background: var(--d-bg-elev); }
.ad[data-ad-artigos="destaque"] .ad-artigos-lista li:first-child h3 { font-size: clamp(30px, 4.4vw, 52px); line-height: 1.08; }
@media (min-width: 900px) {
  .ad[data-ad-artigos="destaque"] .ad-artigos-lista { grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); gap: 32px 48px; }
  .ad[data-ad-artigos="destaque"] .ad-artigos-lista li:first-child { grid-row: 1 / span 2; display: flex; flex-direction: column; justify-content: flex-end; padding: 48px 44px; }
}

.ad[data-ad-duvidas="aberta"] .ad-duvidas-grade { grid-template-columns: minmax(0, 1fr); }
.ad[data-ad-duvidas="aberta"] .ad-duvida { padding-block: 28px; }
.ad[data-ad-duvidas="aberta"] .ad-duvida h3 { font-family: var(--d-display); font-size: clamp(27px, 3.4vw, 38px); line-height: 1.12; }
.ad[data-ad-duvidas="aberta"] .ad-duvida > p { margin-top: 14px; padding: 0; }
@media (min-width: 900px) { .ad[data-ad-duvidas="aberta"] .ad-duvida { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 48px; } .ad[data-ad-duvidas="aberta"] .ad-duvida > p { margin: 0; } }

.ad[data-ad-contato="frase"] .ad-contato { background: var(--d-accent); color: var(--d-accent-ink); border-color: var(--d-accent); }
.ad[data-ad-contato="frase"] .ad-contato :is(.ad-rotulo, .ad-lide, .ad-dado dt) { color: var(--d-accent-ink); }
.ad[data-ad-contato="frase"] .ad-contato-grade { grid-template-columns: minmax(0, 1fr); }
.ad[data-ad-contato="frase"] .ad-contato .ad-titulo { font-size: clamp(46px, 11vw, 148px); line-height: .94; letter-spacing: -.03em; }
.ad[data-ad-contato="frase"] .ad-contato .ad-botao { padding: 22px 38px; border-color: var(--d-accent-ink); background: var(--d-accent-ink); color: var(--d-accent); font-size: 20px; }
.ad[data-ad-contato="frase"] .ad-contato .ad-botao:hover { background: transparent; color: var(--d-accent-ink); }
.ad[data-ad-contato="frase"] .ad-dados { display: flex; flex-wrap: wrap; gap: 24px 56px; padding-top: 28px; border-top: 1px solid var(--d-accent-ink); }
.ad[data-ad-contato="frase"] .ad-dados .ad-dado { padding: 0; border: 0; max-width: 34ch; }
.ad[data-ad-contato="frase"] .ad-dado a, .ad[data-ad-contato="frase"] .ad-dado a:hover { color: inherit; border-color: currentColor; }
.ad[data-ad-contato="frase"] .ad-contato a:focus-visible { outline-color: var(--d-accent-ink); }
@media (hover: hover) { .ad[data-ad-areas="titulos"] .ad-area:hover h3 { color: var(--d-accent-texto, var(--d-accent)); } }
`;

/* ═══ Cartório ═══ ficha, tabela e carimbo; sem serifa. */
const CARTORIO = `
.ad[data-ad-abertura="ficha"] { font-size: 16px; line-height: 1.5; }
.ad[data-ad-abertura="ficha"] :is(h1, h2, h3) { font-weight: 600; }
.ad[data-ad-abertura="ficha"] .ad-rotulo { letter-spacing: .08em; }
.ad[data-ad-abertura="ficha"] .ad-titulo { margin-top: 6px; font-size: clamp(25px, 3.2vw, 34px); line-height: 1.15; }
.ad[data-ad-abertura="ficha"] .ad-nav { background: var(--d-accent); color: var(--d-accent-ink); border-color: var(--d-accent); }
.ad[data-ad-abertura="ficha"] .ad-nav-linha { padding-block: 12px; }
.ad[data-ad-abertura="ficha"] .ad-nav-nome { font-size: 17px; font-weight: 600; }
.ad[data-ad-abertura="ficha"] .ad-nav-rotulo { color: inherit; }
.ad[data-ad-abertura="ficha"] .ad-nav-links a { color: inherit; border-color: transparent; }
.ad[data-ad-abertura="ficha"] .ad-nav-links a:hover { border-color: currentColor; }
.ad[data-ad-abertura="ficha"] .ad-nav a:focus-visible, .ad[data-ad-abertura="ficha"] .ad-nav summary:focus-visible { outline-color: var(--d-accent-ink); }
.ad[data-ad-abertura="ficha"] .ad-nav-menu nav { color: var(--d-text); }
.ad[data-ad-abertura="ficha"] .ad-hero-grade { grid-template-columns: minmax(0, 1fr) 112px; gap: 0; align-items: stretch; margin-block: 20px 36px; padding: 0; width: calc(100% - 40px); max-width: 1140px; border: 1px solid var(--d-text); background: var(--d-bg-elev); }
.ad[data-ad-abertura="ficha"] .ad-hero-texto { padding: 18px 16px 22px; }
.ad[data-ad-abertura="ficha"] .ad-hero-cidade { margin-bottom: 10px; }
.ad[data-ad-abertura="ficha"] .ad-hero-nome { line-height: 1.08; letter-spacing: calc(-.02em + var(--d-hero-espaco)); font-size: calc(min(clamp(34px, 5vw, 64px) * var(--porte), (100vw - 188px) / (var(--ad-palavra) * .56)) * var(--d-hero-escala)); }
.ad[data-ad-abertura="ficha"] .ad-hero-rotulo { margin-top: 8px; font-size: 12px; letter-spacing: .08em; }
.ad[data-ad-abertura="ficha"] .ad-hero-apoio { margin-top: 12px; font-size: 18px; }
.ad[data-ad-abertura="ficha"] .ad-hero-p { margin-top: 14px; font-size: 16px; }
.ad[data-ad-abertura="ficha"] .ad-hero-acao { margin-top: 18px; gap: 12px 20px; }
.ad[data-ad-abertura="ficha"] .ad-slot-hero { position: relative; justify-self: stretch; width: auto; min-height: 100%; aspect-ratio: auto; margin: 0; overflow: hidden; border-left: 1px solid var(--d-text); background: var(--d-bg-alt); }
.ad[data-ad-abertura="ficha"] .ad-slot-hero :is(.ad-gravura, .ad-foto) { position: absolute; inset: 0; width: 100%; height: 100%; min-height: 0; max-width: none; object-fit: cover; object-position: 30% 0; opacity: 1; }
.ad[data-ad-abertura="ficha"] .ad-ficha { grid-column: 1 / -1; border-top: 1px solid var(--d-text); }
.ad[data-ad-abertura="ficha"] .ad-ficha .ad-dado { display: grid; grid-template-columns: 104px minmax(0, 1fr); gap: 12px; padding: 11px 16px; }
.ad[data-ad-abertura="ficha"] .ad-ficha .ad-dado:first-child { border-top: 0; }
.ad[data-ad-abertura="ficha"] .ad-dado dt { letter-spacing: .04em; line-height: 1.5; }
.ad[data-ad-abertura="ficha"] .ad-dado dd { margin: 0; font-size: 15px; line-height: 1.5; }
@media (min-width: 900px) {
  .ad[data-ad-abertura="ficha"] .ad-nav[data-rolou] .ad-nav-linha { padding-block: 9px; }
  .ad[data-ad-abertura="ficha"] .ad-hero-grade { grid-template-columns: minmax(0, 1fr) 320px; margin-block: 32px 48px; }
  .ad[data-ad-abertura="ficha"] .ad-hero-texto { padding: 34px 32px 38px; }
  .ad[data-ad-abertura="ficha"] .ad-hero-nome { font-size: calc(min(64px * var(--porte), 740px / (var(--ad-palavra) * .56)) * var(--d-hero-escala)); }
  .ad[data-ad-abertura="ficha"] .ad-ficha { display: flex; flex-wrap: wrap; }
  .ad[data-ad-abertura="ficha"] .ad-ficha .ad-dado { flex: 1 1 200px; display: block; padding: 16px 20px 18px; border-top: 0; box-shadow: 1px 0 var(--d-border), 0 -1px var(--d-border); }
  .ad[data-ad-abertura="ficha"] .ad-ficha .ad-ficha-areas { flex-basis: 100%; }
  .ad[data-ad-abertura="ficha"] .ad-ficha .ad-dado dd { margin-top: 4px; }
}

.ad[data-ad-areas="tabela"] .ad-areas .ad-cabeca { display: block; margin-bottom: 18px; }
.ad[data-ad-areas="tabela"] .ad-areas .ad-titulo { margin-top: 6px; font-size: clamp(25px, 3.2vw, 34px); line-height: 1.15; }
.ad[data-ad-areas="tabela"] .ad-areas .ad-lide { margin: -8px 0 18px; }
.ad[data-ad-areas="tabela"] .ad-areas-lista { grid-template-columns: minmax(0, 1fr); border: 1px solid var(--d-text); background: var(--d-bg-elev); }
.ad[data-ad-areas="tabela"] .ad-area { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 2px 12px; align-items: baseline; padding: 11px 14px; border-right: 0; }
.ad[data-ad-areas="tabela"] .ad-area:last-child { border-bottom: 0; }
.ad[data-ad-areas="tabela"] .ad-area-marca .ad-balanca { display: none; }
.ad[data-ad-areas="tabela"] .ad-area h3 { margin: 0; font-size: 17px; line-height: 1.35; }
.ad[data-ad-areas="tabela"] .ad-area p { grid-column: 2; margin: 0; font-size: 14.5px; line-height: 1.45; }
@media (min-width: 760px) { .ad[data-ad-areas="tabela"] .ad-area { grid-template-columns: 48px minmax(0, 260px) minmax(0, 1fr); padding: 13px 20px; } .ad[data-ad-areas="tabela"] .ad-area p { grid-column: 3; } }

.ad[data-ad-escritorio="quadro"] .ad-escritorio-grade { grid-template-columns: minmax(0, 1fr); gap: 0; }
.ad[data-ad-escritorio="quadro"] .ad-corrido { max-width: none; margin-top: 18px; gap: 0; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); border: 1px solid var(--d-text); background: var(--d-bg-elev); color: var(--d-text); }
.ad[data-ad-escritorio="quadro"] .ad-corrido p { padding: 16px 18px; box-shadow: 1px 0 var(--d-border), 0 -1px var(--d-border); }
.ad[data-ad-escritorio="quadro"] .ad-escritorio-lado { display: grid; grid-template-columns: 84px minmax(0, 1fr); border: 1px solid var(--d-text); border-top: 0; background: var(--d-bg-elev); }
.ad[data-ad-escritorio="quadro"] .ad-slot-escritorio { display: grid; place-items: center; padding: 12px; border-right: 1px solid var(--d-border); }
.ad[data-ad-escritorio="quadro"] .ad-slot-escritorio .ad-gravura { height: auto; }
.ad[data-ad-escritorio="quadro"] .ad-slot-escritorio[data-ad-foto] { padding: 0; aspect-ratio: auto; position: relative; }
.ad[data-ad-escritorio="quadro"] .ad-slot-escritorio .ad-foto { position: absolute; inset: 0; }
.ad[data-ad-escritorio="quadro"] .ad-responsaveis { margin: 0; }
.ad[data-ad-escritorio="quadro"] .ad-responsaveis li { padding: 14px 18px 16px; }
.ad[data-ad-escritorio="quadro"] .ad-responsaveis li:first-child { border-top: 0; }
.ad[data-ad-escritorio="quadro"] .ad-responsaveis h3 { margin-top: 2px; font-size: 18px; }
.ad[data-ad-escritorio="quadro"] .ad-responsaveis li > p:last-child:not(.ad-rotulo) { margin-top: 4px; font-size: 15px; }
@media (min-width: 900px) {
  .ad[data-ad-escritorio="quadro"] .ad-escritorio-lado { grid-template-columns: 104px minmax(0, 1fr); }
  .ad[data-ad-escritorio="quadro"] .ad-responsaveis { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .ad[data-ad-escritorio="quadro"] .ad-responsaveis li { border-top: 0; box-shadow: 1px 0 var(--d-border); }
}

.ad[data-ad-metodo="colunas"] .ad-metodo .ad-titulo { max-width: none; }
.ad[data-ad-metodo="colunas"] .ad-metodo .ad-lide { margin-top: 8px; max-width: 70ch; }
.ad[data-ad-metodo="colunas"] .ad-metodo-trilho { margin-top: 20px; }
.ad[data-ad-metodo="colunas"] .ad-metodo-fio { display: none; }
.ad[data-ad-metodo="colunas"] .ad-etapas { grid-template-columns: minmax(0, 1fr); gap: 0; border: 1px solid var(--d-text); background: var(--d-bg-elev); }
.ad[data-ad-metodo="colunas"] .ad-etapa { grid-template-columns: minmax(0, 1fr) 48px; gap: 14px; padding: 16px 18px 18px; box-shadow: 1px 0 var(--d-border), 0 -1px var(--d-border); }
.ad[data-ad-metodo="colunas"] .ad-lacre { order: 1; width: 48px; background: none; transform: rotate(-8deg); }
.ad[data-ad-metodo="colunas"] .ad-etapa h3 { margin: 0; font-size: 18px; line-height: 1.35; }
.ad[data-ad-metodo="colunas"] .ad-etapa-texto > p { margin-top: 4px; font-size: 15px; line-height: 1.5; }
@media (min-width: 640px) { .ad[data-ad-metodo="colunas"] .ad-etapas { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (min-width: 980px) {
  .ad[data-ad-metodo="colunas"] .ad-etapas { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .ad[data-ad-metodo="colunas"] .ad-etapa { padding: 24px 24px 30px; grid-template-columns: minmax(0, 1fr) 60px; }
  .ad[data-ad-metodo="colunas"] .ad-lacre { width: 60px; }
}

.ad[data-ad-artigos="protocolo"] .ad-artigos-topo { margin-bottom: 18px; }
.ad[data-ad-artigos="protocolo"] .ad-artigos .ad-titulo { max-width: none; }
.ad[data-ad-artigos="protocolo"] .ad-artigos .ad-lide { margin-top: 8px; max-width: 70ch; }
.ad[data-ad-artigos="protocolo"] .ad-artigos-lista { grid-template-columns: minmax(0, 1fr); gap: 0; border-top: 1px solid var(--d-text); }
.ad[data-ad-artigos="protocolo"] .ad-artigos-lista li { display: grid; grid-template-columns: 34px minmax(0, 1fr); gap: 2px 12px; align-items: baseline; padding-block: 13px; border-bottom: 1px solid var(--d-border); }
.ad[data-ad-artigos="protocolo"] .ad-artigos h3 { margin: 0; font-size: 17px; line-height: 1.4; }
.ad[data-ad-artigos="protocolo"] .ad-artigos-lista p { grid-column: 2; margin: 0; font-size: 15px; }
@media (min-width: 900px) { .ad[data-ad-artigos="protocolo"] .ad-artigos-lista li { grid-template-columns: 48px minmax(0, 1fr) minmax(0, 1fr); gap: 24px; } .ad[data-ad-artigos="protocolo"] .ad-artigos-lista p { grid-column: 3; } }

.ad[data-ad-duvidas="colunas"] .ad-duvidas-grade { grid-template-columns: minmax(0, 1fr); gap: 20px; }
.ad[data-ad-duvidas="colunas"] .ad-duvidas .ad-titulo { font-size: clamp(25px, 3.2vw, 34px); }
.ad[data-ad-duvidas="colunas"] .ad-duvidas-lista { column-gap: 48px; }
.ad[data-ad-duvidas="colunas"] .ad-duvida, .ad[data-ad-duvidas="colunas"] .ad-duvida:first-child { break-inside: avoid; padding-block: 16px 18px; border: 0; border-top: 1px solid var(--d-text); }
.ad[data-ad-duvidas="colunas"] .ad-duvida h3 { font-size: 17px; }
.ad[data-ad-duvidas="colunas"] .ad-duvida > p { margin-top: 6px; padding: 0; font-size: 15px; }
@media (min-width: 760px) { .ad[data-ad-duvidas="colunas"] .ad-duvidas-lista { columns: 2; } }

.ad[data-ad-contato="tarja"] .ad-contato { padding-block: 32px 36px; background: var(--d-accent); color: var(--d-accent-ink); border-color: var(--d-accent); }
.ad[data-ad-contato="tarja"] .ad-contato :is(.ad-rotulo, .ad-lide, .ad-dado dt) { color: inherit; }
.ad[data-ad-contato="tarja"] .ad-contato .ad-lide { margin-top: 6px; }
.ad[data-ad-contato="tarja"] .ad-contato-grade { grid-template-columns: minmax(0, 1fr); gap: 24px; }
.ad[data-ad-contato="tarja"] .ad-contato .ad-botao { margin-top: 18px; border-color: var(--d-accent-ink); background: var(--d-accent-ink); color: var(--d-accent); }
.ad[data-ad-contato="tarja"] .ad-contato .ad-botao:hover { background: transparent; color: var(--d-accent-ink); }
.ad[data-ad-contato="tarja"] .ad-contato a:focus-visible { outline-color: var(--d-accent-ink); }
.ad[data-ad-contato="tarja"] .ad-dados { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 190px), 1fr)); gap: 0 28px; }
.ad[data-ad-contato="tarja"] .ad-dados .ad-dado { padding-block: 12px 14px; border-color: currentColor; }
.ad[data-ad-contato="tarja"] .ad-dados .ad-dado dd { margin-top: 2px; font-size: 16px; }
.ad[data-ad-contato="tarja"] .ad-dado a, .ad[data-ad-contato="tarja"] .ad-dado a:hover { color: inherit; border-color: currentColor; }
.ad[data-ad-contato="tarja"] .ad-rodape { padding-block: 28px; text-align: left; font-size: 14px; }
.ad[data-ad-contato="tarja"] .ad-rodape-nome { font-size: 16px; font-weight: 600; }
.ad[data-ad-contato="tarja"] .ad-rodape-aviso { margin-top: 6px; font-size: 13.5px; }
@media (min-width: 760px) {
  .ad[data-ad-contato="tarja"] .ad-contato-chamada { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; column-gap: 32px; }
  .ad[data-ad-contato="tarja"] .ad-contato-chamada > :not(.ad-botao) { grid-column: 1; }
  .ad[data-ad-contato="tarja"] .ad-contato-chamada > .ad-botao { grid-column: 2; grid-row: 1 / span 2; margin: 0; }
}
`;

export const ADVOCACIA_COMPOSICAO_CSS = BASE + GABINETE + BECA + CARTORIO + HOVER;
