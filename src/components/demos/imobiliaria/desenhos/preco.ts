/**
 * `preco`: a página é uma tabela do mais barato ao mais caro. O valor ocupa a
 * largura inteira da linha e a foto é uma célula da grade, ao lado dos
 * três números. Aluguel e venda são dois trechos, cada um com a cabeça parada
 * no alto enquanto a lista passa. A abertura já traz os dois menores preços,
 * antes até da foto.
 *
 * O corpo do preço sai do comprimento dele (`--letras`, em Skin.tsx): valor de
 * sete dígitos encolhe em vez de passar da borda.
 */
export const PRECO_CSS = `
.im { --av: .384; --regua: 3px; --goteira: clamp(1.1rem, 4.4vw, 4rem); line-height: 1.4; }
.im :is(.im-titulo, h3, .im-preco, .im-slogan, .im-porta strong, .im-grupo-titulo, blockquote) { font-family: var(--d-display); font-weight: 900; letter-spacing: -.005em; }
.im .im-titulo { font-size: clamp(3.4rem, 16vw, 7.5rem); line-height: .86; }
.im .im-lide { font-size: 1.15rem; }

.im .im-hero { display: flex; flex-direction: column; min-height: 100svh; }
.im .im-topo { min-height: 2.9rem; }
.im .im-hero > .im-nome-caixa { margin: 0 var(--goteira) .7rem; }
.im .im-nome { --base: 30vw; font-weight: 900; line-height: .84; }
.im .im-grade { flex: 1; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: auto minmax(9.5rem, 1fr); border-block: var(--regua) solid var(--d-text); }
.im .im-grade > .im-quadro { grid-column: 1 / -1; grid-row: 2; min-height: 9.5rem; }
.im .im-porta { display: flex; flex-direction: column; justify-content: space-between; gap: .3rem; padding: .8rem var(--goteira) .7rem; background: var(--d-accent-2); color: var(--d-accent-3); }
.im .im-porta + .im-porta { border-left: var(--regua) solid var(--d-accent-3); }
.im .im-porta:only-of-type { grid-column: 1 / -1; }
.im .im-porta b { font-weight: 700; }
.im .im-porta-de { display: grid; gap: .15rem; }
.im .im-porta strong { font-size: min(3.2rem, calc((50vw - 2 * var(--goteira)) / (var(--letras) * max(.4, var(--av-trocada))))); line-height: .9; white-space: nowrap; }
.im .im-porta strong small { font-family: var(--d-corpo); font-size: .95rem; font-weight: 600; }
.im .im-hero-folha { display: grid; gap: .8rem; padding: 1rem var(--goteira) 5.3rem; }
.im .im-slogan { font-size: 2rem; line-height: .95; text-wrap: balance; }
.im :is(.im-hero-p, .im-apoio, .im-creci, .im-hero-rotulo) { margin-top: .3rem; font-weight: 500; }
.im .im-hero .im-botao { min-height: 3.5rem; font-size: 1.12rem; }
.im .im-hero .im-acoes { gap: .3rem 1.4rem; }

/* A tabela. */
.im .im-imoveis { padding-bottom: 0; }
.im .im-imoveis > .im-caixa, .im .im-bairros > .im-caixa, .im .im-como > .im-caixa, .im .im-contato > .im-caixa { width: 100%; max-width: none; }
.im .im-cabeca { padding-inline: var(--goteira); }
.im .im-filtro { margin-top: 1.3rem; }
.im .im-filtro button { border-width: var(--regua); }
.im .im-contagem { margin-top: .5rem; }
.im .im-grupo { margin-top: 1.4rem; scroll-margin-top: 0; }
.im .im-grupo-titulo { position: sticky; z-index: 3; top: 0; display: flex; align-items: center; min-height: 3.4rem; padding: .3rem var(--goteira); border-bottom: 6px solid var(--d-text); background: var(--d-bg); color: var(--d-text); font-size: 2.1rem; line-height: 1; }
.im .im-imovel { background: var(--d-bg-elev); }
.im .im-imovel + .im-imovel::before { content: ""; display: block; height: 6px; background: var(--d-text); transform-origin: 0 50%; }
.im .im-ficha { container-type: inline-size; margin-inline: var(--goteira); }
.im .im-linha-topo { padding: 1.1rem 0 0; }
.im .im-ficha h3 { font-size: 2rem; line-height: .95; }
.im .im-selo { font-weight: 500; }
.im .im-preco { margin: .5rem 0 .6rem; font-size: min(7.5rem, calc(100cqi / (var(--letras) * max(.392, var(--av-trocada))))); line-height: .84; letter-spacing: -.012em; white-space: nowrap; }
.im .im-preco em { font-size: min(1em, 4rem); white-space: normal; }
.im .im-celulas { display: grid; grid-template-columns: 1fr 1.45fr; margin-inline: calc(-1 * var(--goteira)); border-block: var(--regua) solid var(--d-text); }
.im .im-celulas > .im-quadro { order: 2; min-height: 13.5rem; border-left: var(--regua) solid var(--d-text); }
.im .im-imovel[data-im-sem-foto] .im-celulas { grid-template-columns: 1fr; }
.im .im-fatos { display: grid; height: 100%; }
.im .im-fatos span { display: flex; align-items: baseline; gap: .5rem; padding: .3rem .5rem .3rem var(--goteira); line-height: 1.1; }
.im .im-fatos span + span { border-top: var(--regua) solid var(--d-text); }
.im .im-fatos b { font-family: var(--d-display); font-weight: 900; font-size: 2.9rem; line-height: 1; }
.im .im-extras { padding-top: .7rem; font-weight: 500; }
.im .im-ficha .im-botao { width: 100%; margin: .8rem 0 1.4rem; min-height: 3.6rem; font-size: 1.12rem; }
.im .im-fim { margin: 0; padding: 1.2rem var(--goteira) calc(var(--d-sec-y) * .8); border-top: 6px solid var(--d-text); }
.im [data-ap-vendido]::after { left: 70% !important; top: 62% !important; }
/* O movimento: a régua de cada linha corre até o fim quando chega na tela. */
@keyframes im-corre { from { transform: scaleX(0); } }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .im:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .im-imovel + .im-imovel::before { animation: im-corre linear both; animation-timeline: view(); animation-range: entry 0% cover 34%; }
  }
}

.im .im-como { background: var(--d-bg-elev); border-top: var(--regua) solid var(--d-text); padding-bottom: 0; }
.im .im-como-lista { margin-top: 1.4rem; }
.im .im-como-lista li { display: grid; grid-template-columns: 42% 1fr; align-items: center; min-height: 6.5rem; border-top: var(--regua) solid var(--d-text); }
.im .im-como-lista h3 { padding: .9rem .5rem .9rem var(--goteira); font-size: 2.3rem; line-height: .9; }
.im .im-como-lista p { padding: .9rem var(--goteira) .9rem .6rem; }

.im .im-anunciar { padding: 0; background: var(--d-accent-2); color: var(--d-accent-3); }
.im .im-anunciar .im-caixa { width: 100%; max-width: none; }
.im .im-anunciar .im-quadro { height: 15rem; }
.im .im-anunciar-texto { padding: 2rem var(--goteira) 2.6rem; }
.im .im-anunciar .im-botao { width: 100%; margin-top: 1.5rem; min-height: 3.75rem; background: var(--d-bg); color: var(--d-text); font-size: 1.15rem; }

.im .im-bairros { padding-bottom: 0; }
.im .im-bairros-lista { margin-top: 1.4rem; }
.im .im-bairros-lista li { display: grid; grid-template-columns: 1fr 34%; border-top: var(--regua) solid var(--d-text); }
.im .im-bairros-lista .im-quadro { order: 2; min-height: 7.6rem; border-left: var(--regua) solid var(--d-text); }
.im .im-bairro-texto { align-self: center; padding: .9rem .6rem .9rem var(--goteira); }
.im .im-bairro-texto h3 { font-size: 2.7rem; line-height: .88; }
.im .im-bairro-texto p { margin-top: .3rem; font-weight: 500; line-height: 1.25; }

.im .im-depoimento { border-top: var(--regua) solid var(--d-text); }
.im .im-depoimentos blockquote { font-size: 2.6rem; line-height: .96; }

/* O contato é a mesma tabela: rótulo de um lado, valor do outro. */
.im .im-contato { background: var(--d-bg-elev); border-top: var(--regua) solid var(--d-text); }
.im .im-contato .im-botao { width: 100%; margin-top: 1.4rem; min-height: 3.75rem; font-size: 1.15rem; }
.im .im-dados { margin-top: 1.8rem; border-bottom: var(--regua) solid var(--d-text); }
.im .im-dados > div { display: grid; grid-template-columns: 30% 1fr; align-items: center; min-height: 3.6rem; border-top: var(--regua) solid var(--d-text); }
.im .im-dados dt { padding-left: var(--goteira); font-weight: 500; }
.im .im-dados dd { padding: .7rem var(--goteira) .7rem .6rem; font-size: 1.2rem; font-weight: 700; }

.im .im-rodape { width: auto; margin: 0; padding-left: var(--goteira); }

@media (min-width: 700px) {
  .im .im-porta strong { font-size: min(6rem, calc((50vw - 2 * var(--goteira)) / (var(--letras) * max(.4, var(--av-trocada))))); }
  .im .im-bairro-texto h3 { font-size: 4.2rem; }
  .im .im-como-lista h3 { font-size: 3.4rem; }
}
@media (min-width: 960px) {
  .im .im-nome { --base: min(15rem, 18svh, calc(32svh / var(--linhas))); }
  .im .im-hero { min-height: min(100svh, 62rem); }
  .im .im-grade { grid-template-columns: 1.5fr 1fr; grid-template-rows: 1fr 1fr; min-height: 21rem; }
  .im .im-grade > .im-quadro { grid-column: 1; grid-row: 1 / 3; border-right: var(--regua) solid var(--d-text); }
  .im .im-porta { padding: 1.4rem var(--goteira) 1.2rem 2rem; font-size: 1.2rem; }
  .im .im-porta + .im-porta { border-left: 0; border-top: var(--regua) solid var(--d-accent-3); }
  .im .im-porta:only-of-type { grid-column: 2; grid-row: 1 / 3; }
  .im .im-grade:not(:has(.im-porta)) { grid-template-columns: 1fr; }
  .im .im-grade:not(:has(.im-porta)) > .im-quadro { border-right: 0; }
  .im .im-grade:not(:has(.im-quadro)) { grid-template-columns: 1fr 1fr; grid-template-rows: 1fr; }
  .im .im-porta strong { font-size: min(7.5rem, 11.5svh, calc((40vw - 6rem) / (var(--letras) * max(.4, var(--av-trocada))))); }
  .im .im-hero-folha { grid-template-columns: 1fr auto; align-items: center; padding-block: 1.4rem 5.4rem; }
  .im .im-hero .im-acoes { padding-right: 12rem; }
  .im .im-slogan { font-size: 2.6rem; }
  .im .im-imoveis .im-cabeca { display: grid; grid-template-columns: 1fr auto; align-items: end; column-gap: 3rem; }
  .im .im-imoveis .im-cabeca > * { grid-column: 1; }
  .im .im-imoveis .im-cabeca > .im-filtro { grid-column: 2; grid-row: 1; }
  .im .im-filtro button { padding-inline: 1.4rem; }
  /* Na tela larga a linha é mesmo uma linha: preço, foto, números e botão. */
  .im .im-ficha { display: grid; grid-template-columns: 38% 1fr 12rem; align-items: center; column-gap: 2rem; min-height: 15rem; }
  .im .im-preco { font-size: min(7.6rem, calc(38cqi / (var(--letras) * max(.4, var(--av-trocada))))); margin-bottom: 0; }
  .im .im-celulas { align-self: stretch; margin: 0; border-block: 0; border-inline: var(--regua) solid var(--d-text); }
  .im .im-fatos span { padding-left: 1rem; }
  .im .im-celulas > .im-quadro { min-height: 0; }
  .im .im-ficha .im-botao { margin: 0; }
  .im [data-ap-vendido]::after { left: 60% !important; top: 40% !important; }
  .im .im-como-lista { display: grid; grid-template-columns: repeat(3, 1fr); border-top: var(--regua) solid var(--d-text); }
  .im .im-como-lista li { display: block; border-top: 0; padding: 1.6rem 0 2.4rem; }
  .im .im-como-lista li + li { border-left: var(--regua) solid var(--d-text); }
  .im .im-como-lista :is(h3, p) { padding: 0 2rem; }
  .im .im-como-lista p { margin-top: .6rem; }
  .im .im-como-lista li:first-child :is(h3, p) { padding-left: var(--goteira); }
  .im .im-anunciar .im-caixa { display: grid; grid-template-columns: 1fr 1.3fr; }
  .im .im-anunciar .im-quadro { height: auto; min-height: 30rem; }
  .im .im-anunciar .im-caixa:not(:has(.im-quadro)) { grid-template-columns: 1fr; }
  .im .im-anunciar-texto { align-self: center; padding: 3rem 3.5rem; }
  .im :is(.im-anunciar, .im-contato) .im-botao { width: auto; padding-inline: 2.6rem; }
  .im .im-bairros-lista .im-quadro { min-height: 10rem; }
  .im .im-dados > div { grid-template-columns: 34% 1fr; min-height: 4.4rem; }
  .im .im-dados dd { font-size: 1.5rem; }
}
`;
