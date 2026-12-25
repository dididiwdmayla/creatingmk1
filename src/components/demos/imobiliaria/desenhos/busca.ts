/**
 * `busca`: a pergunta abre a página. A abertura é nome, foto e uma folha branca
 * com botões grandes (comprar ou alugar, tipo, quartos); a lista logo abaixo é
 * a resposta, em linhas deitadas com a foto encostada na borda. Os lugares
 * seguem a mesma ideia: são sugestões de busca, linha a linha.
 *
 * O filtro mora em ../interactive/Filtro.tsx; aqui só o desenho.
 */
export const BUSCA_CSS = `
.im { --av: .57; --goteira: clamp(1.1rem, 4.6vw, 4rem); }
.im :is(.im-titulo, h3, .im-preco, .im-slogan, .im-dados dd) { font-family: var(--d-display); font-weight: 800; letter-spacing: -.028em; word-spacing: .07em; }
.im .im-titulo { font-size: clamp(2.1rem, 8.8vw, 3.9rem); line-height: 1.02; }
.im .im-lide { font-size: 1.12rem; color: var(--d-muted); }

/* Abertura: a foto cede altura para a pergunta caber inteira na tela. */
.im .im-hero { display: flex; flex-direction: column; min-height: 100svh; }
.im .im-topo { min-height: 2.9rem; }
.im .im-hero > .im-nome-caixa { margin: .1rem var(--goteira) .9rem; }
.im .im-nome { --base: min(10.6vw, 4.6rem); font-weight: 850; line-height: 1; letter-spacing: calc(-.04em + var(--d-hero-espaco)); }
.im .im-foto-hero { flex: 1 1 11rem; min-height: 9.5rem; max-height: 27rem; }
.im .im-hero-folha { display: grid; gap: .85rem; padding: 1.1rem var(--goteira) 5.2rem; background: var(--d-bg-elev); }
.im .im-slogan { font-size: 1.35rem; line-height: 1.15; text-wrap: balance; }
.im :is(.im-apoio, .im-hero-rotulo) { font-weight: 600; }
.im .im-hero-p { margin-top: .15rem; color: var(--d-muted); }
.im .im-creci { margin-top: .15rem; font-size: 1rem; color: var(--d-muted); }
.im .im-filtro [data-eixo="negocio"] button { min-height: 3.5rem; font-size: 1.2rem; }
/* Comprar ou alugar é a pergunta; tipo e quartos só afinam a resposta. */
.im .im-filtro > :not([data-eixo="negocio"]) button { border-color: var(--d-bg); background: var(--d-bg); }
.im .im-filtro button[aria-pressed="true"] { border-color: var(--d-accent-2) !important; background: var(--d-accent-2) !important; }
.im .im-filtro [data-eixo="quartos"] { align-items: center; }
.im .im-filtro [data-eixo="quartos"] > span { margin-right: .4rem; font-weight: 700; }
.im .im-hero .im-acoes { display: grid; justify-items: start; gap: .15rem; }
.im .im-hero .im-botao { width: 100%; min-height: 3.5rem; font-size: 1.15rem; }

/* A resposta: linhas deitadas, foto na borda da tela. */
.im .im-imoveis { padding-top: calc(var(--d-sec-y) * .8); }
.im .im-lista { display: grid; gap: .6rem; margin: .8rem calc(-1 * var(--goteira)) 0; }
.im .im-imovel { display: grid; grid-template-columns: 42% minmax(0, 1fr); background: var(--d-bg-elev); }
.im .im-imovel[data-im-sem-foto] { grid-template-columns: minmax(0, 1fr); }
.im .im-ficha { container-type: inline-size; display: flex; flex-direction: column; padding: 1rem var(--goteira) 1rem 1rem; }
.im .im-ficha h3 { font-family: var(--d-corpo); font-size: 1.12rem; font-weight: 700; line-height: 1.2; letter-spacing: 0; }
.im .im-preco { order: -1; margin-bottom: .45rem; font-size: min(8vw, 2.3rem, calc(100cqi / (var(--letras) * max(.555, var(--av-trocada))))); }
.im .im-preco small { font-size: 1rem; }
.im .im-selo { color: var(--d-muted); line-height: 1.3; }
.im .im-fatos { display: grid; margin-top: .5rem; line-height: 1.4; }
.im .im-extras { color: var(--d-muted); line-height: 1.3; }
.im .im-ficha .im-botao { width: 100%; margin-top: auto; padding-inline: .8rem; }
.im .im-descricao { margin-bottom: .9rem; }
.im [data-ap-vendido]::after { left: 21% !important; top: 34% !important; }
/* O movimento: quando a escolha muda, quem fica se arruma na lista. */
@keyframes im-arruma-a { from { transform: translateY(2.2rem); } }
@keyframes im-arruma-b { from { transform: translateY(2.2rem); } }
@media (prefers-reduced-motion: no-preference) {
  .im:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .im-imovel[data-im-rodada] { animation: im-arruma-a .42s calc(var(--i) * 45ms) cubic-bezier(.2, .9, .3, 1) backwards; }
  .im:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .im-imovel[data-im-rodada="0"] { animation-name: im-arruma-b; }
}

/* Os lugares: sugestões da busca, uma por linha. */
.im .im-bairros { background: var(--d-bg-elev); }
.im .im-bairros-lista { margin-top: 1.4rem; border-top: 2px solid var(--d-text); }
.im .im-bairros-lista li { display: grid; grid-template-columns: 5.25rem 1fr 1.2rem; align-items: center; gap: 1rem; min-height: 6rem; border-bottom: 2px solid var(--d-text); }
.im .im-bairros-lista li:not(:has(.im-quadro)) { grid-template-columns: 1fr 1.2rem; }
.im .im-bairros-lista .im-quadro { align-self: stretch; margin-block: .5rem; border-radius: var(--d-radius); }
.im .im-bairros-lista li::after { content: ""; width: .7rem; height: .7rem; border: solid var(--d-text); border-width: 3px 3px 0 0; transform: rotate(45deg); }
.im .im-bairro-texto h3 { font-size: 1.45rem; line-height: 1.1; }
.im .im-bairro-texto p { margin-top: .15rem; color: var(--d-muted); line-height: 1.3; }
.im .im-bairro-texto { padding-block: .7rem; }

.im .im-como-lista { display: grid; gap: 1.6rem; margin-top: 1.5rem; }
.im .im-como-lista li { padding-left: 1.1rem; border-left: 6px solid var(--d-accent-2); }
.im .im-como-lista h3 { font-size: 1.55rem; line-height: 1.1; }
.im .im-como-lista p { margin-top: .3rem; }

.im .im-anunciar { padding: 0; background: var(--d-accent); color: var(--d-accent-ink); }
.im .im-anunciar .im-caixa { width: 100%; max-width: none; }
.im .im-anunciar .im-quadro { height: clamp(15rem, 62vw, 24rem); }
.im .im-anunciar-texto { padding: 2.2rem var(--goteira) 2.6rem; }
.im .im-anunciar .im-lide { color: inherit; }
.im .im-anunciar .im-botao { width: 100%; margin-top: 1.5rem; min-height: 3.75rem; background: var(--d-bg-elev); color: var(--d-text); font-size: 1.15rem; }

.im .im-depoimento { background: var(--d-bg-elev); }
.im .im-autor .im-quadro { border-radius: var(--d-radius); }

.im .im-contato .im-botao { width: 100%; margin-top: 1.4rem; min-height: 3.75rem; font-size: 1.15rem; }
.im .im-dados { margin: 1.4rem calc(-1 * var(--goteira)) 0; background: var(--d-bg-elev); }
.im .im-dados > div { padding: .95rem var(--goteira); }
.im .im-dados > div + div { border-top: 2px solid var(--d-bg); }
.im .im-dados dt { color: var(--d-muted); }
.im .im-dados dd { font-size: 1.25rem; letter-spacing: -.015em; }

@media (min-width: 560px) {
  .im .im-ficha { padding: 1.4rem; }
  .im .im-fatos { display: flex; flex-wrap: wrap; gap: .1rem 1.2rem; }
}
@media (min-width: 960px) {
  .im .im-hero { display: grid; grid-template-columns: 1fr minmax(30rem, 42%); grid-template-rows: auto auto 1fr; min-height: min(100svh, 56rem); }
  .im .im-topo { grid-area: 1 / 1 / 2 / 3; }
  .im .im-hero > .im-nome-caixa { grid-area: 2 / 1 / 3 / 3; margin-bottom: 1.6rem; }
  .im .im-nome { --base: 6.4rem; }
  .im .im-foto-hero { grid-area: 3 / 1; max-height: none; }
  .im .im-hero-folha { grid-area: 3 / 2; align-content: center; gap: 1.2rem; padding: 2.5rem var(--goteira) 5rem 2.8rem; }
  .im .im-hero[data-im-sem-foto] .im-hero-folha { grid-column: 1 / 3; }
  .im .im-slogan { font-size: 2.1rem; }
  /* Na tela larga cada linha ocupa a página: foto, dados e o botão no fim. */
  .im .im-lista { gap: 1rem; margin-inline: 0; }
  .im .im-imovel { grid-template-columns: 40% minmax(0, 1fr); min-height: 17.5rem; }
  .im .im-ficha { display: grid; grid-template-columns: minmax(0, 1fr) 13rem; grid-template-rows: auto auto 1fr; column-gap: 2rem; align-content: center; padding: 2rem; }
  .im .im-ficha > * { grid-column: 1; }
  .im .im-ficha h3 { font-size: 1.35rem; }
  .im .im-preco { font-size: 3.4rem; }
  .im .im-fatos { gap: .2rem 2rem; font-size: 1.2rem; }
  .im .im-ficha .im-botao { grid-column: 2; grid-row: 1 / 4; align-self: center; margin: 0; }
  .im .im-descricao { margin: 0; }
  .im .im-bairros-lista { display: grid; grid-template-columns: repeat(auto-fit, minmax(11rem, 1fr)); gap: 1.25rem; border: 0; }
  .im .im-bairros-lista li, .im .im-bairros-lista li:not(:has(.im-quadro)) { grid-template-columns: 1fr; align-content: start; gap: .8rem; border: 0; }
  .im .im-bairros-lista .im-quadro { aspect-ratio: 4 / 5; margin: 0; }
  .im .im-bairros-lista li::after { display: none; }
  .im .im-como-lista { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  .im .im-anunciar .im-caixa { display: grid; grid-template-columns: 1fr 1fr; }
  .im .im-anunciar .im-quadro { height: auto; min-height: 28rem; }
  .im .im-anunciar .im-caixa:not(:has(.im-quadro)) { grid-template-columns: 1fr; }
  .im .im-anunciar-texto { align-self: center; padding: 4rem; }
  .im :is(.im-anunciar, .im-contato) .im-botao { width: auto; padding-inline: 2.4rem; }
  .im .im-contato .im-caixa { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: start; }
  .im .im-dados { margin: 0; }
  .im .im-dados > div { padding-inline: 1.8rem; }
}
`;
