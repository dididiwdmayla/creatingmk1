/**
 * `degrade`: a página é o corte. A abertura é o cabelo cheio (número 8) e cada
 * seção é uma passada da máquina, um tom mais clara, até a pele no rodapé (o
 * zero). As cores de cada passada vêm prontas do servidor em `--n-fundo` e
 * `--n-tinta` (ver ../niveis.ts), então o contraste vale em qualquer ordem.
 *
 * O nome é aparado do mesmo jeito: inteiro em cima e, embaixo, a última linha
 * repetida em faixas cada vez mais curtas.
 */

/** Fios caindo de uma passada na outra; vira máscara, então a cor é da folha. */
function franja(): string {
  let n = 11;
  const sorteio = () => (n = (n * 16807) % 2147483647) / 2147483647;
  let d = "M0 0H360V2H0Z";
  for (let x = 0; x < 360; x += 3) {
    const y = 12 + sorteio() ** 2 * 42;
    d += `M${x} 0h${1.4 + sorteio() * 1.4}l-.4 ${y.toFixed(1)}h-.8Z`;
  }
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='360' height='56'%3E%3Cpath d='${d}'/%3E%3C/svg%3E")`;
}

export const DEGRADE_CSS = `
.bb :is(.bb-hero, .bb-secao) { background: var(--n-fundo); color: var(--n-tinta); }
.bb :is(h1, h2, h3, .bb-slogan, .bb-ritual-frase) { font-weight: 900; letter-spacing: -.025em; }
.bb .bb-titulo { max-width: calc(100% - 4.2rem); font-size: clamp(2.7rem, 12.4vw, 6rem); line-height: .9; }

/* A passada: fios da seção de cima caem nesta, e o número do pente da máquina desce um. */
.bb .bb-secao { padding-top: calc(var(--d-sec-y) + 2rem); }
.bb .bb-secao::before { content: ""; position: absolute; inset: -1px 0 auto; height: 3.5rem; background: var(--n-antes); -webkit-mask: ${franja()} 0 0 / 22.5rem 3.5rem repeat-x; mask: ${franja()} 0 0 / 22.5rem 3.5rem repeat-x; }
.bb .bb-secao::after { content: var(--n-numero); position: absolute; top: calc(var(--d-sec-y) + 2rem); right: max(var(--goteira), calc((100% - 76rem) / 2)); display: grid; place-items: start center; width: 2.9rem; height: 3.6rem; padding-top: .3rem; border-radius: .35rem .35rem 0 0; font-size: 1.7rem; font-weight: 900; line-height: 1; color: var(--n-fundo); background: linear-gradient(var(--n-tinta) 0 0) 0 0 / 100% 2.35rem no-repeat, repeating-linear-gradient(90deg, var(--n-tinta) 0 .22rem, transparent 0 .447rem); }

/* Abertura */
.bb .bb-hero { display: grid; padding: 4.6rem 0 var(--d-sec-y); }
.bb .bb-peca { margin-inline: var(--goteira); overflow: hidden; }
.bb :is(.bb-nome, .bb-passadas) { --base: 11rem; --av: .52; font-weight: 900; line-height: .86; }
.bb .bb-passadas { padding-top: .06em; letter-spacing: -.025em; }
.bb .bb-passadas > span { display: block; height: calc(var(--a) * 1em); margin-top: .075em; overflow: hidden; color: color-mix(in srgb, var(--n-tinta) calc(82% - var(--i) * 13%), var(--n-fundo)); }
.bb .bb-passadas .bb-linha { margin-top: -.09em; }
.bb .bb-hero > .bb-quadro { height: 17rem; margin-top: 1.7rem; }
.bb .bb-hero > .bb-quadro[data-bb-padrao] img { object-position: 50% 32%; }
.bb .bb-hero-texto { display: grid; gap: .8rem; padding: 1.5rem var(--goteira) 0; }
.bb .bb-slogan { font-size: clamp(2.2rem, 10vw, 4rem); line-height: .94; text-wrap: balance; }
.bb .bb-hero-p { max-width: 38ch; }

/* A escolha da altura */
.bb .bb-lide { max-width: 30ch; margin: 1rem 0 0; font-size: 1.12rem; }
.bb .bb-rapido .bb-caixa { display: flex; flex-direction: column; }
.bb .bb-rapido .bb-quadro { order: 1; height: 13rem; margin: 2.4rem calc(-1 * var(--goteira)) calc(-1 * var(--d-sec-y)); }
.bb .bb-cabeca { display: block; width: min(100%, 25rem); margin: 1rem auto 0; }
.bb .bb-pele { fill: #b97d57; }
.bb .bb-nuca { fill: none; stroke: #8a5638; stroke-width: 4; stroke-linecap: round; }
.bb .bb-pelo { fill: #0c0908; }
.bb .bb-fio { fill: none; stroke: #3d2f27; stroke-width: 1.6; stroke-linecap: round; }
.bb .bb-capa { fill: var(--d-accent); }
.bb .bb-regua { fill: none; stroke: var(--n-tinta); stroke-width: 2.5; stroke-dasharray: 3 9; stroke-linecap: round; }
.bb :is(.bb-corte, .bb-regua) { transform: translateY(var(--altura, 0)); transition: transform .55s cubic-bezier(.3, 0, .2, 1); }
.bb .bb-escolha:has(.bb-opcao:nth-of-type(1) input:checked) { --altura: 42px; }
.bb .bb-escolha:has(.bb-opcao:nth-of-type(3) input:checked) { --altura: -78px; }
.bb .bb-escolha fieldset { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0; }
.bb .bb-opcao > span { height: 100%; padding: .7rem .35rem; border-width: 2px; }
.bb .bb-opcao + .bb-opcao > span { border-left: 0; }
.bb .bb-opcao b { font-weight: 800; }
.bb .bb-opcao small { margin-top: .2rem; }
.bb .bb-opcao input:checked + span { background: var(--n-tinta); color: var(--n-fundo); }
.bb .bb-escolha .bb-botao { width: 100%; }

/* Serviços: o nome e o traço afinam de um para o outro. */
.bb .bb-servicos .bb-quadro { height: 10rem; margin: 1.6rem calc(-1 * var(--goteira)) 0; }
.bb .bb-servicos-lista { margin-top: 1.8rem; }
.bb .bb-servicos-lista li { padding: .8rem 0 1.35rem; border-top: max(1px, calc(14px - var(--i) * 2.6px)) solid currentColor; }
.bb .bb-servico-linha { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
.bb .bb-servicos h3 { min-width: 0; font-size: clamp(1.9rem, 8.6vw, 3rem); font-weight: max(400, calc(900 - var(--i) * 100)); line-height: .98; }
.bb .bb-preco { flex: none; font-size: 1.2rem; font-weight: 700; white-space: nowrap; }
.bb .bb-servico-texto { margin-top: .35rem; }

/* Três faixas de foto, cada uma mais curta. */
.bb .bb-equipe .bb-caixa { width: 100%; max-width: none; }
.bb .bb-equipe .bb-titulo { margin-inline: var(--goteira); }
.bb .bb-equipe-lista { margin-top: 1.7rem; }
.bb .bb-equipe .bb-quadro { height: 17rem; }
.bb .bb-equipe li:nth-child(2) .bb-quadro { height: 11.5rem; }
.bb .bb-equipe li:nth-child(n + 3) .bb-quadro { height: 6.5rem; }
.bb .bb-equipe-texto { display: grid; grid-template-columns: auto 1fr; gap: 0 1rem; align-items: baseline; padding: .8rem var(--goteira) 1.7rem; }
.bb .bb-equipe h3 { font-size: 2.1rem; line-height: 1; }
.bb .bb-equipe .bb-item-sub { font-weight: 700; text-align: right; }
.bb .bb-equipe .bb-item-texto { grid-column: 1 / 3; margin-top: .25rem; }

/* De cima para baixo: a palavra encolhe com o cabelo. */
.bb .bb-filosofia-lista { margin-top: 1.6rem; }
.bb .bb-filosofia-lista li { padding: .5rem 0 1rem; }
.bb .bb-filosofia h3 { font-size: calc(clamp(4.6rem, 22vw, 8rem) - var(--i) * clamp(.85rem, 4vw, 1.5rem)); font-weight: calc(900 - var(--i) * 130); line-height: .88; }
.bb .bb-filosofia .bb-item-texto { max-width: 34ch; margin-top: .5rem; }

.bb .bb-ritual-frase { max-width: calc(100% - 3.4rem); font-size: clamp(2.8rem, 13vw, 7rem); line-height: .9; text-wrap: balance; }
.bb .bb-ritual-sub { margin-top: 1.2rem; font-size: 1.12rem; }

.bb .bb-depoimentos-lista { display: grid; gap: 1.8rem; margin-top: 1.6rem; }
.bb .bb-depoimentos blockquote { font-size: 1.5rem; font-weight: 700; line-height: 1.2; }

.bb .bb-passos-lista { display: grid; gap: 1.4rem; margin: 1.8rem 0 2rem; }
.bb .bb-passos-lista li { display: grid; grid-template-columns: 4.4rem 1fr; gap: 1rem; align-items: center; }
.bb .bb-passo-numero { font-size: 6rem; font-weight: calc(900 - var(--i) * 230); line-height: .8; text-align: center; }
.bb .bb-passos h3 { font-size: 1.7rem; line-height: 1; }

/* Pele. */
.bb .bb-contato { padding-bottom: 0; }
.bb .bb-contato .bb-dados { margin: 1.6rem 0; }
.bb .bb-contato .bb-quadro { height: 14rem; margin: 2.2rem calc(-1 * var(--goteira)) 0; }
.bb .bb-rodape { padding-block: 1.8rem 2rem; }
.bb .bb-rodape-nome { font-size: clamp(2rem, 9vw, 3.4rem); font-weight: 900; line-height: .95; letter-spacing: -.025em; }

@media (min-width: 64rem) {
  .bb .bb-hero { grid-template: 1fr auto / minmax(0, 1.35fr) minmax(0, 1fr); column-gap: 3.5rem; min-height: min(100svh, 62rem); padding: 5.5rem 0 5rem var(--goteira); }
  .bb .bb-peca { align-self: center; margin: 0; }
  .bb :is(.bb-nome, .bb-passadas) { --base: min(13rem, calc(46svh / (var(--linhas) + .9))); }
  .bb .bb-hero > .bb-quadro { grid-area: 1 / 2 / 3 / 3; height: calc(100% + 10.5rem); margin: -5.5rem 0 -5rem; }
  .bb .bb-hero-texto { grid-template-columns: 1fr 1fr; gap: .8rem 2.5rem; align-items: start; padding: 2rem 0 0; }
  .bb .bb-hero-texto .bb-slogan { grid-row: 1 / 4; }
  .bb .bb-topo { color: #fff; text-shadow: 0 0 .5rem #000; }
  .bb .bb-menu nav { text-shadow: none; }
  .bb .bb-titulo { max-width: 60rem; }
  .bb .bb-rapido .bb-caixa { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
  .bb .bb-rapido .bb-quadro { order: 0; height: 100%; min-height: 40rem; margin: 0; }
  .bb .bb-servicos .bb-caixa { display: grid; grid-template-columns: 1fr 1.4fr; gap: 2rem 4rem; }
  .bb .bb-servicos .bb-quadro { grid-area: 2 / 1 / 4 / 2; height: 100%; margin: 0; }
  .bb .bb-servicos .bb-titulo { grid-column: 1 / 3; }
  .bb .bb-servicos-lista { margin: 0; }
  .bb .bb-equipe .bb-caixa { width: min(100% - 2 * var(--goteira), 76rem); }
  .bb .bb-equipe .bb-titulo { margin-inline: 0; }
  .bb .bb-equipe-lista { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
  .bb .bb-equipe .bb-quadro { height: 30rem; }
  .bb .bb-equipe li:nth-child(2) .bb-quadro { height: 21rem; }
  .bb .bb-equipe li:nth-child(n + 3) .bb-quadro { height: 13rem; }
  .bb .bb-equipe-texto { padding-inline: 0; }
  .bb .bb-filosofia-lista li { display: grid; grid-template-columns: 1.3fr 1fr; gap: 2rem; align-items: center; }
  .bb .bb-passos-lista { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  .bb .bb-contato .bb-caixa { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
  .bb .bb-contato .bb-quadro { height: 26rem; margin: 5rem 0 0; }
}

/* Movimento: a máquina passa e apara as faixas do nome, de cima para baixo. */
@media (prefers-reduced-motion: no-preference) {
  @keyframes bb-apara { from { clip-path: inset(0 0 0 0); transform: translateX(-104%); } to { transform: none; clip-path: inset(0 0 0 0); } }
  .bb:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bb-passadas > span { animation: bb-apara .6s calc(.15s + var(--i) * .11s) cubic-bezier(.2, .7, .2, 1) backwards; }
}
@media (prefers-reduced-motion: reduce) { .bb :is(.bb-corte, .bb-regua) { transition: none; } }
`;
