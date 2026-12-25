/**
 * `lados`: a página é partida ao meio de cima a baixo. De um lado se compra, do
 * outro se aluga, e tudo respeita a divisa: as duas portas da abertura, as duas
 * colunas de imóveis, os lugares e o contato. O que vale para os dois (a faixa da
 * abertura e o passo a passo) não se parte. O nome e o título dos imóveis a atravessam, e a
 * letra troca de cor no ponto exato em que passa de um lado para o outro.
 *
 * O título é recorte (`background-clip: text`) do mesmo degradê seco do fundo,
 * com as cores trocadas; por isso ele mede sempre a largura inteira da página.
 * Em `forced-colors` volta a ser texto comum.
 */
export const LADOS_CSS = `
.im { --av: .67; --goteira: clamp(.8rem, 3.6vw, 4rem); --a: var(--d-accent-2); --a-texto: var(--d-accent-3); background: linear-gradient(90deg, var(--a) 50%, var(--d-bg) 50%); }
.im :is(.im-titulo, h3, .im-preco, .im-slogan, .im-porta b, .im-grupo-titulo, blockquote) { font-family: var(--d-display); font-weight: 800; letter-spacing: -.025em; }
.im .im-secao > .im-caixa { width: 100%; max-width: none; }
.im .im-topo { color: var(--d-text); }
.im .im-topo-cidade { color: var(--a-texto); max-width: calc(50vw - 2 * var(--goteira)); }

/* A letra que atravessa a divisa. */
.im :is(.im-nome, .im-titulo) { text-align: center; color: transparent; background: linear-gradient(90deg, var(--a-texto) 50%, var(--d-text) 50%); -webkit-background-clip: text; background-clip: text; }
@media (forced-colors: active) { .im :is(.im-nome, .im-titulo) { color: CanvasText; background: none; } }
.im .im-titulo { margin-bottom: -.2em; padding: 0 var(--goteira) .32em; font-size: clamp(2.3rem, 10.4vw, 5rem); line-height: 1; }
.im .im-lide { width: 50%; max-width: none; margin-left: 50%; padding-inline: var(--goteira); }

.im .im-hero { display: flex; flex-direction: column; min-height: 100svh; }
.im .im-nome { --base: min(15.4vw, 9rem); font-weight: 800; line-height: .98; letter-spacing: calc(-.035em + var(--d-hero-espaco)); margin: 0 calc(-1 * var(--goteira)) -.2em; padding: 0 var(--goteira) .32em; }
.im .im-hero > .im-nome-caixa { margin-bottom: .6rem; padding-inline: var(--goteira); }
.im .im-portas { flex: 1; display: grid; grid-template-columns: 1fr 1fr; min-height: 16rem; overflow: hidden; }
.im .im-porta { display: flex; flex-direction: column; min-width: 0; color: var(--d-text); }
.im .im-porta[data-lado="a"] { color: var(--a-texto); }
.im .im-porta .im-quadro { flex: 1; min-height: 11rem; }
.im .im-porta-texto { display: grid; padding: .7rem var(--goteira) 1rem; line-height: 1.25; }
.im .im-porta b { font-size: clamp(1.8rem, 8vw, 3.6rem); line-height: 1.05; text-decoration: underline; text-decoration-thickness: 3px; text-underline-offset: .14em; }
.im .im-porta-de { margin-top: .5rem; font-size: 1.1rem; font-weight: 600; }
.im .im-portas > .im-quadro { grid-column: 1 / -1; }
/* O que vale para os dois lados fica numa faixa sem divisa. */
.im .im-hero-folha { display: grid; justify-items: center; gap: .8rem; padding: 1rem var(--goteira) 5.4rem; background: var(--d-bg-elev); text-align: center; }
.im .im-slogan { font-size: 1.5rem; line-height: 1.12; }
.im :is(.im-hero-p, .im-creci, .im-apoio, .im-hero-rotulo) { margin-top: .25rem; line-height: 1.35; }
.im .im-hero .im-acoes { justify-content: center; flex-wrap: nowrap; gap: .5rem 1.4rem; }
.im .im-botao { width: 100%; padding-inline: .7rem; }
.im .im-hero .im-botao { width: auto; padding-inline: 1.5rem; }
/* O movimento: uma metade desce, a outra sobe, e as duas se encontram. */
@keyframes im-desce { from { transform: translateY(-14%); } }
@keyframes im-sobe { from { transform: translateY(14%); } }
@media (prefers-reduced-motion: no-preference) {
  .im:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .im-porta .im-quadro { animation: im-sobe .9s cubic-bezier(.16, .9, .3, 1) backwards; }
  .im:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .im-porta[data-lado="a"] .im-quadro { animation-name: im-desce; }
}

/* As duas colunas descem juntas, cada uma na sua cor. */
.im .im-imoveis .im-cabeca { margin-bottom: 1.6rem; }
.im .im-colunas { display: grid; grid-template-columns: 1fr 1fr; }
/* Cada par de imóveis começa na mesma altura, seja qual for o tamanho da ficha. */
.im .im-coluna { grid-row: 1 / span var(--linhas-da-lista); display: grid; grid-template-rows: subgrid; align-content: start; }
.im .im-coluna > .im-lista { grid-row: 2 / span var(--quantos); display: grid; grid-template-rows: subgrid; }
.im .im-coluna > .im-fim { grid-row: calc(var(--quantos) + 2); }
.im .im-coluna { min-width: 0; color: var(--d-text); scroll-margin-top: 1rem; }
.im .im-coluna[data-lado="a"] { color: var(--a-texto); }
.im .im-grupo-titulo { padding: 0 var(--goteira) .7rem; font-size: clamp(1.25rem, 5.6vw, 3rem); line-height: 1.05; }
.im .im-imovel { display: flex; flex-direction: column; margin-bottom: 2.2rem; }
.im .im-imovel > .im-quadro { aspect-ratio: 1; }
.im .im-ficha { container-type: inline-size; margin: .8rem var(--goteira) 0; }
.im .im-preco { font-size: min(3.6rem, calc(100cqi / (var(--letras) * max(.62, var(--av-trocada))))); }
.im .im-preco small { font-size: .95rem; }
.im .im-ficha h3 { font-family: var(--d-corpo); font-size: 1.15rem; font-weight: 700; line-height: 1.2; letter-spacing: 0; margin-bottom: .35rem; min-height: 2.4em; display: flex; align-items: flex-end; }
.im .im-selo { margin-top: .5rem; line-height: 1.25; }
.im .im-fatos { display: grid; margin-top: .4rem; font-size: 1.12rem; line-height: 1.4; }
.im .im-extras { line-height: 1.3; }
.im .im-ficha .im-botao { margin-top: .8rem; }
.im [data-lado="a"] .im-botao { background: var(--d-bg); color: var(--d-text); }
/* A coluna mais curta não termina no vazio: o fim dela ocupa a linha seguinte. */
.im .im-fim { position: relative; display: grid; align-content: center; align-self: start; aspect-ratio: 1; margin: 0 0 2.2rem; padding: 1.4rem var(--goteira); background: color-mix(in srgb, currentColor 11%, transparent); }
.im .im-fim .im-link::after { content: ""; position: absolute; inset: 0; }
.im .im-fim .im-link { display: block; text-wrap: balance; font-family: var(--d-display); font-size: clamp(1.25rem, 5.4vw, 2.6rem); font-weight: 800; line-height: 1.2; letter-spacing: -.02em; }
.im [data-ap-vendido]::after { top: 5.4rem !important; }

/* Quem anuncia: foto de um lado, conversa do outro. */
.im .im-anunciar { padding-top: 0; }
.im .im-anunciar .im-caixa { display: grid; grid-template-columns: 1fr 1fr; align-items: center; }
.im .im-anunciar .im-quadro { align-self: stretch; min-height: 21rem; }
.im .im-anunciar-texto { grid-column: 2; padding: 1.6rem var(--goteira); }
.im .im-anunciar .im-titulo { padding: 0; margin: 0; font-size: clamp(1.75rem, 7.4vw, 4.4rem); text-align: left; color: var(--d-text); background: none; }
.im .im-anunciar .im-lide { width: auto; margin: .7rem 0 0; padding: 0; }
.im .im-anunciar .im-botao { margin-top: 1.1rem; }

/* Lugares: meia foto, meio texto, trocando de lado a cada linha. */
.im .im-bairros { padding-block: 0; }
.im .im-bairros-lista li { display: grid; grid-template-columns: 1fr 1fr; min-height: 10.5rem; }
.im .im-bairros-lista li:nth-child(even) .im-bairro-texto { grid-column: 1; grid-row: 1; color: var(--a-texto); }
.im .im-bairros-lista li:nth-child(even) .im-quadro { grid-column: 2; }
.im .im-bairro-texto { grid-column: 2; align-self: center; padding: 1rem var(--goteira); }
.im .im-bairro-texto h3 { font-size: clamp(1.45rem, 6.2vw, 3rem); line-height: 1.05; }
.im .im-bairro-texto p { margin-top: .4rem; line-height: 1.3; }

/* O que não tem dois lados não se parte: o passo a passo e os títulos dos lugares e do contato. */
.im .im-como, .im .im-bairros .im-cabeca, .im .im-contato .im-titulo { background: var(--d-bg-elev); }
.im :is(.im-como, .im-bairros, .im-contato) .im-titulo { color: var(--d-text); background-image: none; -webkit-background-clip: border-box; background-clip: border-box; }
.im .im-bairros .im-cabeca { padding-block: calc(var(--d-sec-y) * .8); }
.im :is(.im-como, .im-bairros) .im-lide { width: auto; margin: .6rem auto 0; text-align: center; }
.im .im-como-lista { width: min(100% - 2 * var(--goteira), 76rem); margin: 1.4rem auto 0; }
.im .im-como-lista li { padding-block: 1.1rem; border-top: 2px solid var(--a); text-align: center; }
.im .im-como-lista h3 { font-size: clamp(1.7rem, 7vw, 2.4rem); line-height: 1.05; }
.im .im-como-lista p { max-width: 26rem; margin: .35rem auto 0; }

.im .im-depoimentos { margin-top: 1.4rem; }
.im .im-depoimentos li { display: grid; grid-template-columns: 1fr 1fr; }
.im .im-depoimentos blockquote { padding-inline: var(--goteira); font-size: 1.35rem; line-height: 1.2; color: var(--a-texto); }
.im .im-autor { align-items: start; flex-wrap: wrap; margin: 0; padding-inline: var(--goteira); }

/* Onde fica, de um lado; por onde se fala, do outro. */
.im .im-contato .im-caixa { display: grid; grid-template-columns: 1fr 1fr; align-items: start; }
.im .im-contato .im-cabeca { display: contents; }
.im .im-contato { padding-top: 0; }
.im .im-contato .im-titulo { grid-column: 1 / -1; margin-bottom: 1.8rem; padding-block: calc(var(--d-sec-y) * .8); }
.im .im-contato .im-lide { grid-area: 2 / 2; width: auto; margin: 0; }
.im .im-contato .im-botao { grid-area: 3 / 2; width: auto; min-height: 3.75rem; margin: 1rem var(--goteira) 1.4rem; }
.im .im-dados { display: grid; gap: 1rem; padding-inline: var(--goteira); }
.im .im-dados[data-lado="a"] { grid-area: 2 / 1 / 6 / 2; color: var(--a-texto); }
.im .im-dados[data-lado="b"] { grid-area: 4 / 2; }
.im .im-dados dd { font-size: 1.12rem; }
.im .im-rodape { width: 50%; margin: 0; padding: 2.5rem var(--goteira) 1.6rem; color: var(--a-texto); }

@media (min-width: 960px) {
  .im { --goteira: 4rem; }
  .im .im-nome { --base: min(9rem, 15svh, calc(39svh / var(--linhas))); }
  .im .im-portas { min-height: 19rem; }
  .im .im-porta-texto { grid-template-columns: 1fr auto; align-items: end; padding-block: 1rem 1.2rem; }
  .im .im-porta-de { text-align: right; font-size: 1.4rem; }
  .im .im-hero-folha { padding-block: 1.2rem 1.8rem; }
  .im .im-slogan { font-size: 1.7rem; }
  .im .im-botao { width: auto; padding-inline: 2.2rem; }
  .im .im-lide { font-size: 1.2rem; }
  .im .im-grupo-titulo { padding-bottom: 1.2rem; }
  .im .im-imovel, .im .im-fim { margin-bottom: 4rem; }
  .im .im-fim { aspect-ratio: 3 / 2; margin-inline: var(--goteira); }
  .im .im-imovel > .im-quadro { aspect-ratio: 3 / 2; margin-inline: var(--goteira); }
  .im .im-ficha { margin-top: 1.3rem; }
  .im .im-ficha h3 { min-height: 0; font-size: 1.4rem; }
  .im .im-fatos { display: flex; flex-wrap: wrap; gap: .2rem 1.8rem; font-size: 1.25rem; }
  .im [data-ap-vendido]::after { top: 9rem !important; }
  .im .im-anunciar .im-quadro { min-height: 34rem; }
  .im .im-bairros-lista li { min-height: 20rem; }
  .im .im-como-lista { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  .im .im-contato .im-botao { justify-self: start; }
  .im .im-dados dd { font-size: 1.25rem; }
}
`;
