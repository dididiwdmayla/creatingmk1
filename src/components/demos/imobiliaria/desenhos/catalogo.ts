/**
 * `catalogo`: cada imóvel é uma tela inteira. A foto vai de ponta a ponta e
 * fica parada (`sticky`) enquanto a ficha sobe e passa por cima dela, com o
 * preço enorme e os três números em colunas. A abertura é a primeira página do
 * mesmo catálogo: foto, e a ficha com o nome da casa.
 *
 * A foto só para porque o pai é coluna `flex`: em grade, o `sticky` anda só
 * dentro da própria célula. No desktop ela é a coluna larga, parada na altura
 * da tela.
 */
export const CATALOGO_CSS = `
.im { --av: .6; --tela: 100svh; }
.im :is(.im-titulo, h3, .im-preco, .im-slogan, blockquote, .im-dados dd) { font-family: var(--d-display); font-weight: 400; }
.im .im-titulo { font-size: clamp(2.5rem, 10.6vw, 4.8rem); line-height: 1.04; letter-spacing: -.02em; }
.im .im-lide { font-size: 1.15rem; color: var(--d-muted); }

.im .im-hero, .im .im-imovel { display: flex; flex-direction: column; min-height: var(--tela); }
.im .im-topo { order: 0; z-index: 6; min-height: 3.1rem; background: var(--d-bg); }
.im :is(.im-hero, .im-imovel) > .im-quadro { order: 1; position: sticky; top: 0; flex: none; height: 52svh; }
.im .im-hero > .im-quadro { height: 43svh; }
.im .im-imovel > .im-quadro { order: 0; }
.im .im-imovel > .im-ficha { order: 1; }
.im .im-hero > .im-nome-caixa { order: 2; position: relative; z-index: 1; padding: 1.5rem var(--goteira) 0; background: var(--d-bg); }
.im .im-hero > .im-hero-folha { order: 3; position: relative; z-index: 1; flex: 1; padding: .9rem var(--goteira) 5.4rem; background: var(--d-bg); }
.im .im-nome { --base: min(16.5vw, 7rem); line-height: .98; letter-spacing: calc(-.025em + var(--d-hero-espaco)); }
.im .im-slogan { font-size: 1.5rem; line-height: 1.2; text-wrap: balance; }
.im :is(.im-hero-p, .im-creci, .im-hero-rotulo) { margin-top: .35rem; color: var(--d-muted); }
.im .im-apoio { margin-top: .35rem; font-weight: 600; }
.im .im-hero .im-acoes { margin-top: 1.1rem; display: grid; justify-items: start; gap: .25rem; }
.im .im-hero .im-botao { min-height: 3.6rem; padding-inline: 1.9rem; font-size: 1.15rem; }
.im .im-link { text-decoration-color: var(--d-accent-2); }

/* As páginas do catálogo. */
.im .im-imoveis { padding-block: 0 var(--d-sec-y); }
.im .im-imoveis > .im-caixa { width: 100%; max-width: none; }
.im .im-imoveis .im-cabeca { padding: var(--d-sec-y) var(--goteira) 1.6rem; border-top: 1px solid var(--d-border); }
.im .im-imoveis .im-filtro { margin-top: 1.3rem; max-width: 26rem; }
.im .im-contagem { color: var(--d-muted); }
.im .im-ficha { container-type: inline-size; z-index: 1; flex: 1; display: flex; flex-direction: column; justify-content: center; padding: 1.4rem var(--goteira) 5rem; background: var(--d-bg-alt); }
.im .im-imovel:nth-child(even) .im-ficha { background: var(--d-bg); }
.im .im-imovel[data-im-sem-foto] { min-height: 0; }
.im .im-imovel[data-im-sem-foto] .im-ficha { padding-block: 3.5rem; }
.im .im-posicao { position: absolute; right: var(--goteira); top: 1.7rem; color: var(--d-muted); }
.im .im-ficha h3 { padding-right: 4rem; font-size: clamp(1.7rem, 7.2vw, 2.8rem); line-height: 1.1; }
.im :is(.im-preco, .im-fatos b, .im-dados dd) { font-variant-numeric: lining-nums; }
.im .im-preco { order: 2; margin-top: .55rem; font-size: min(14.4vw, 5.8rem, calc(100cqi / (var(--letras) * max(.57, var(--av-trocada))))); letter-spacing: -.035em; color: var(--d-accent-2); }
.im .im-preco small { font-size: 1.15rem; color: var(--d-text); }
.im .im-descricao { order: 3; }
.im .im-selo { margin-top: .5rem; color: var(--d-muted); }
.im .im-fatos { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; margin-top: 1rem; border-block: 1px solid var(--d-border); }
.im .im-fatos span { padding: .7rem .3rem .7rem .9rem; border-left: 1px solid var(--d-border); line-height: 1.2; color: var(--d-muted); overflow-wrap: anywhere; }
.im .im-fatos span:first-child { padding-left: 0; border-left: 0; }
.im .im-fatos b { display: block; font-family: var(--d-display); font-weight: 400; font-size: 2rem; line-height: 1.05; color: var(--d-text); }
.im .im-extras { margin-top: .7rem; color: var(--d-muted); }
.im .im-ficha .im-botao { order: 4; width: 100%; margin-top: 1.2rem; min-height: 3.6rem; font-size: 1.12rem; }
.im .im-fim { margin: 2rem var(--goteira) 0; }

.im .im-anunciar { padding: 0; background: var(--d-accent-2); color: var(--d-accent-3); }
.im .im-anunciar .im-caixa { display: flex; flex-direction: column; width: 100%; max-width: none; }
.im .im-anunciar .im-quadro { height: 46svh; }
.im .im-anunciar-texto { position: relative; z-index: 1; padding: 2.4rem var(--goteira) 3rem; background: var(--d-accent-2); }
.im .im-anunciar .im-lide { color: inherit; }
.im .im-anunciar .im-botao { width: 100%; margin-top: 1.6rem; min-height: 3.75rem; background: var(--d-bg); color: var(--d-text); font-size: 1.15rem; }

/* Lugares: folhas altas que passam para o lado; a borda da seguinte sempre aparece. */
.im .im-bairros-lista { display: flex; gap: 0; margin: 1.8rem calc(50% - 50vw) 0; padding-inline: max(var(--goteira), calc(50vw - 38rem)); overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: max(var(--goteira), calc(50vw - 38rem)); scrollbar-width: none; }
.im .im-bairros-lista::-webkit-scrollbar { display: none; }
.im .im-bairros-lista li { flex: 0 0 min(76vw, 23rem); display: flex; flex-direction: column; scroll-snap-align: start; border-left: 1px solid var(--d-border); background: var(--d-bg-alt); }
.im .im-bairros-lista .im-quadro { aspect-ratio: 4 / 5; }
.im .im-bairro-texto { flex: 1; display: grid; align-content: center; min-height: 9.5rem; padding: 1.3rem; }
.im .im-bairro-texto h3 { font-size: 1.85rem; line-height: 1.08; }
.im .im-bairro-texto p { margin-top: .4rem; color: var(--d-muted); }

.im .im-como { padding-top: 0; }
.im .im-como-lista { margin-top: 1.4rem; }
.im .im-como-lista li { padding-block: 1.4rem; border-top: 1px solid var(--d-border); }
.im .im-como-lista h3 { font-size: 2.1rem; line-height: 1.08; color: var(--d-accent-2); }
.im .im-como-lista p { margin-top: .4rem; font-size: 1.12rem; }

.im .im-depoimento { background: var(--d-bg-alt); }
.im .im-depoimentos blockquote { font-size: 1.7rem; line-height: 1.25; }

.im .im-contato { background: var(--d-bg-alt); }
.im .im-contato .im-botao { width: 100%; margin-top: 1.5rem; min-height: 3.75rem; font-size: 1.15rem; }
.im .im-dados { margin-top: 2.2rem; display: grid; gap: 1.5rem; }
.im .im-dados dt { color: var(--d-muted); }
.im .im-dados dd { margin-top: .15rem; font-size: 1.6rem; line-height: 1.2; }
.im .im-rodape { color: var(--d-muted); }

@media (min-width: 960px) {
  .im .im-hero, .im .im-imovel { display: grid; grid-template-columns: 60% minmax(0, 1fr); min-height: max(var(--tela), 40rem); }
  .im .im-hero { grid-template-rows: auto 1fr auto; }
  .im .im-topo { grid-area: 1 / 2; padding-inline: 3.5rem var(--goteira); }
  .im :is(.im-hero, .im-imovel) > .im-quadro { position: relative; height: auto; }
  .im :is(.im-hero, .im-imovel) > .im-quadro img { position: sticky; top: 0; height: var(--tela); }
  .im .im-preco { font-size: min(5.2vw, 5.4rem, calc(100cqi / (var(--letras) * max(.57, var(--av-trocada))))); }
  .im .im-hero > .im-quadro { grid-area: 1 / 1 / 4 / 2; }
  .im .im-hero > .im-nome-caixa { grid-area: 2 / 2; align-self: end; padding: 2rem 0 0; margin-inline: 3.5rem var(--goteira); }
  .im .im-nome { --base: 6rem; }
  .im .im-hero > .im-hero-folha { grid-area: 3 / 2; padding: 1.4rem var(--goteira) 6rem 3.5rem; }
  .im .im-hero[data-im-sem-foto] > :not(.im-topo) { grid-column: 1 / 3; }
  .im .im-imovel[data-im-sem-foto] { grid-template-columns: 1fr; min-height: 0; }
  .im .im-ficha { padding: 4rem var(--goteira) 4rem 3.5rem; }
  .im .im-posicao { top: 2.4rem; }
  .im .im-ficha .im-botao { width: auto; align-self: start; padding-inline: 2.6rem; }
  .im .im-imovel:nth-child(even) { grid-template-columns: minmax(0, 1fr) 60%; }
  .im .im-imovel:nth-child(even) > .im-quadro { order: 2; }
  .im .im-imovel:nth-child(even) .im-ficha { padding: 4rem 3.5rem 4rem var(--goteira); }
  .im .im-anunciar .im-caixa { display: grid; grid-template-columns: 1fr 1fr; }
  .im .im-anunciar .im-quadro { height: auto; min-height: 36rem; }
  .im .im-anunciar .im-caixa:not(:has(.im-quadro)) { grid-template-columns: 1fr; }
  .im .im-anunciar-texto { align-self: center; padding: 4rem 3.5rem; }
  .im :is(.im-anunciar, .im-contato) .im-botao { width: auto; padding-inline: 2.6rem; }
  .im .im-como-lista { display: grid; grid-template-columns: repeat(3, 1fr); gap: 3rem; }
  .im .im-contato .im-caixa { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
  .im .im-dados { margin-top: 0; }
}
`;
