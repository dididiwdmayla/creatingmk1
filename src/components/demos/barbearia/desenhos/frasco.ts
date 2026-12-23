/**
 * `frasco`: a loção na prateleira, contra a luz. A primeira tela é um frasco
 * (tampa, ombro, vidro, líquido com nível) e o nome é o rótulo dele. Cada
 * serviço é um frasco de forma própria; a página termina no fundo do vidro.
 */
/** Crista de líquido: uma onda por ladrilho, na cor pedida. */
const onda = (cor: string, altura = 18) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='${altura}' viewBox='0 0 180 18' preserveAspectRatio='none'%3E%3Cpath d='M0 9q45-13 90 0t90 0V19H0z' fill='${cor.replace("#", "%23")}'/%3E%3C/svg%3E")`;

export const FRASCO_CSS = `
.be { --papel: var(--d-bg-elev); --tinta: #12301f; --liquido: var(--d-accent-2); }
.be .be-titulo { font-size: clamp(2.5rem, 10.5vw, 5.4rem); line-height: .98; }

/* Abertura: o frasco ocupa a tela; o nome é o rótulo. */
.be .be-hero { display: grid; grid-template-rows: 1fr auto; height: max(43rem, min(100svh, 60rem)); padding: 6.6rem 1.1rem 1.5rem; background: radial-gradient(85% 50% at 50% 42%, #f3f8d8, transparent), var(--d-bg); overflow: hidden; }
.be .be-topo { min-height: 3.5rem; }
.be .be-topo-cidade { max-width: 6.8rem; font-size: .95rem; line-height: 1.2; }
.be .be-hero::before { content: ""; position: absolute; left: 50%; top: 0; width: 7rem; height: 6.75rem; margin-left: -3.5rem; background: linear-gradient(90deg, rgb(255 255 255 / .55) .5rem, rgb(255 255 255 / 0) .5rem) .9rem 100% / 5.2rem 1.9rem no-repeat, linear-gradient(90deg, #9db56a, #e9f1c4 30% 60%, #94ad60) 50% 100% / 5.2rem 1.9rem no-repeat, repeating-linear-gradient(90deg, rgb(255 255 255 / .16) 0 2px, transparent 2px 9px) 0 0 / 100% 4.9rem no-repeat, linear-gradient(90deg, #0b2115, #1f4a31 35%, #0b2115) 0 0 / 100% 4.9rem no-repeat; border-radius: 0 0 .5rem .5rem; }
.be .be-peca { --largura: calc(100cqi - 1rem); position: relative; display: grid; align-content: end; padding-bottom: 2.4rem; border: 3px solid #6f8a3a; border-radius: 6.5rem 6.5rem 2.2rem 2.2rem / 5rem 5rem 2.2rem 2.2rem; background: linear-gradient(90deg, rgb(255 255 255 / .1), rgb(255 255 255 / .85) 7% 11%, rgb(255 255 255 / .25) 13% 88%, rgb(255 255 255 / .7) 93%, rgb(255 255 255 / .1)), #dce9ad; overflow: hidden; box-shadow: 0 1.2rem 1.6rem -.6rem rgb(40 60 10 / .5); }
.be .be-peca::before { content: ""; position: absolute; inset: 4.6rem -20% -3rem; transform-origin: 50% 0; background: ${onda("#a9cc4f")} 0 0 / 11.25rem 1.1rem repeat-x, linear-gradient(#a9cc4f, var(--liquido) 35%, #6f9720) 0 1.05rem no-repeat; }
.be .be-peca::after { content: ""; position: absolute; inset: 1.2rem auto 1.2rem 1rem; width: .55rem; border-radius: 1rem; background: rgb(255 255 255 / .55); pointer-events: none; }
.be .be-rotulo { position: relative; z-index: 1; padding: 0 .5rem 1.2rem; background: var(--papel); text-align: center; box-shadow: 0 .3rem .8rem rgb(30 50 10 / .3); }
.be .be-rotulo::before { content: ""; position: absolute; inset: .45rem 0; border-block: 2px solid var(--tinta); pointer-events: none; }
.be .be-rotulo .be-quadro { width: 9.4rem; height: min(24svh, 12.5rem); margin: -2.6rem auto .7rem; border: .35rem solid var(--papel); border-radius: 9rem 9rem 0 0; }
.be .be-rotulo .be-quadro img { object-position: 60% 70%; border-radius: 8.6rem 8.6rem 0 0; }
.be .be-nome { --base: 9rem; --av: .635; line-height: .92; color: var(--tinta); }
.be .be-slogan { max-width: 26ch; margin: .7rem auto 0; font-size: 1.05rem; font-weight: 600; line-height: 1.3; }
.be .be-hero-texto { display: grid; gap: .7rem; padding: 1.1rem .15rem 0; }
.be .be-apoio { font-weight: 700; }

/* Serviços: seis frascos, seis formas, três prateleiras. */
.be .be-servicos { background: var(--papel); }
.be .be-servicos .be-quadro { height: 7.5rem; margin: 1.3rem 0 .4rem; border-radius: 4rem 4rem .6rem .6rem; }
.be .be-servicos .be-quadro img { object-position: 50% 44%; }
.be .be-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; margin-inline: -.5rem; }
.be .be-servicos-lista li { display: grid; grid-template-rows: auto .7rem 1fr; padding-top: 1.6rem; text-align: center; }
.be .be-servicos-lista li::before { content: ""; grid-area: 2 / 1; background: linear-gradient(#1f4a31, #0b2115); box-shadow: 0 .5rem .6rem -.2rem rgb(18 48 31 / .35); }
.be .be-frasco { grid-area: 1 / 1; display: block; width: min(88%, 10.5rem); margin: 0 auto -1px; }
.be .be-servico-linha { grid-area: 1 / 1; z-index: 1; align-self: end; justify-self: center; width: min(78%, 9.2rem); margin-bottom: 1.5rem; padding: .55rem .3rem .5rem; background: var(--papel); box-shadow: 0 0 0 1.5px var(--tinta); }
.be .be-servicos h3 { font-size: clamp(1.12rem, 5vw, 1.4rem); line-height: 1.05; }
.be .be-preco { margin-top: .2rem; font-weight: 700; white-space: nowrap; }
.be .be-servico-texto { grid-area: 3 / 1; padding: .9rem .6rem .4rem; font-size: 1rem; line-height: 1.35; color: var(--d-muted); }
.be .be-servicos .be-link { margin-top: 1.5rem; }

/* Composição: a escala graduada do vidro corre ao lado das três palavras. */
.be .be-filosofia .be-titulo { font-family: var(--d-corpo); font-size: 1.35rem; font-weight: 700; }
.be .be-filosofia-lista { display: grid; gap: 1.6rem; margin-top: 1.1rem; padding-left: 3.6rem; background: repeating-linear-gradient(var(--tinta) 0 2px, transparent 2px 5rem) 0 0 / 2.4rem 100% no-repeat, repeating-linear-gradient(var(--tinta) 0 2px, transparent 2px 1rem) 0 0 / 1.2rem 100% no-repeat; }
.be .be-filosofia h3 { font-size: clamp(3.6rem, 17vw, 6.4rem); line-height: .92; }
.be .be-filosofia .be-item-texto { max-width: 26ch; margin-top: .3rem; font-size: 1.1rem; }
.be .be-filosofia[data-be-centro] .be-item-texto { margin-inline: auto; }

/* Equipe: retratos vistos através do líquido. */
.be .be-equipe { background: var(--d-bg-alt); }
.be .be-equipe-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6rem 1rem; margin-top: 1.6rem; }
.be .be-equipe-lista li:nth-child(2) { margin-top: 4rem; }
.be .be-equipe-lista li:nth-child(3) { grid-column: 1 / 3; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; align-items: center; }
.be .be-equipe .be-quadro { --cor: #c9721c; height: 15.5rem; border: 3px solid var(--tinta); border-radius: 3.6rem 3.6rem 1.2rem 1.2rem; }
.be .be-equipe .be-quadro::after { content: ""; position: absolute; inset: 50% 0 0; background: linear-gradient(rgb(255 255 255 / .75) 0 3px, transparent 3px), var(--cor); opacity: .62; }
.be .be-equipe li:nth-child(2) .be-quadro { --cor: #1f7a74; }
.be .be-equipe li:nth-child(2) .be-quadro::after { top: 34%; }
.be .be-equipe li:nth-child(3) .be-quadro { --cor: #a83246; }
.be .be-equipe li:nth-child(3) .be-quadro::after { top: 62%; }
.be .be-equipe .be-quadro[data-be-slot="equipe-1"][data-be-padrao] img { object-position: 36% 4%; }
.be .be-equipe .be-quadro[data-be-slot="equipe-2"][data-be-padrao] img { object-position: 47% 40%; transform: scale(1.25); transform-origin: 46% 62%; }
.be .be-equipe .be-quadro[data-be-slot="equipe-3"][data-be-padrao] img { object-position: 58% 60%; }
.be .be-equipe-texto { margin-top: .7rem; font-size: 1rem; line-height: 1.4; }
.be .be-equipe h3 { font-size: 1.75rem; line-height: 1; }
.be .be-equipe .be-item-sub { margin-top: .2rem; font-weight: 700; }

.be .be-depoimentos-lista { display: grid; gap: 1.8rem; margin-top: 1.4rem; }
.be .be-depoimentos blockquote { font-family: var(--d-display); font-size: 1.6rem; line-height: 1.15; }

.be .be-ritual { background: linear-gradient(var(--d-bg-alt) 0 0) 0 0 / 100% 0 no-repeat, #17645f; color: var(--papel); text-align: center; }
.be .be-ritual::before { content: ""; position: absolute; inset: -1.05rem 0 auto; height: 1.1rem; background: ${onda("#17645f")} 0 0 / 11.25rem 1.1rem; }
.be .be-ritual-frase { font-family: var(--d-display); font-size: clamp(2.9rem, 13vw, 6.4rem); line-height: .98; text-wrap: balance; }
.be .be-ritual-sub { margin-top: 1.2rem; }

/* Modo de usar: a bula, num rótulo só. */
.be .be-passos .be-caixa { padding: 1.8rem 1.3rem 1.6rem; background: var(--papel); box-shadow: inset 0 0 0 .4rem var(--papel), inset 0 0 0 calc(.4rem + 2px) var(--tinta); }
.be .be-passos-lista { margin: 1.1rem 0 1.4rem; }
.be .be-passos-lista li { display: grid; grid-template-columns: 2.6rem 1fr; gap: .9rem; padding: .95rem 0; border-top: 2px solid var(--tinta); }
.be .be-passo-numero { display: grid; place-items: center; width: 2.6rem; height: 2.6rem; border-radius: 50% 50% .5rem .5rem; background: var(--d-accent); color: var(--d-accent-ink); font-weight: 700; }
.be .be-passos h3 { font-size: 1.55rem; line-height: 1.1; }
.be .be-passos .be-item-texto { margin-top: .2rem; }

.be .be-rapido { padding-top: 0; }
.be .be-rapido .be-caixa { display: grid; grid-template-columns: 9.5rem 1fr; gap: 1.2rem; align-items: center; }
.be .be-rapido .be-quadro { height: 17rem; border: 3px solid var(--tinta); border-radius: 5rem 5rem 1rem 1rem; }
.be .be-rapido .be-quadro img { object-position: 62% 50%; }
.be .be-rapido .be-titulo { font-size: clamp(2.2rem, 9.6vw, 5rem); }
.be .be-lide { margin: .6rem 0 1rem; }
.be .be-rapido .be-botao { padding-inline: 1rem; }

/* Fecho: o fundo do frasco. */
.be .be-contato { background: var(--tinta); color: #eff5da; }
.be .be-contato::before { content: ""; position: absolute; inset: -1.05rem 0 auto; height: 1.1rem; background: ${onda("#12301f")} 0 0 / 11.25rem 1.1rem; }
.be .be-contato .be-dados { margin: 1.5rem 0; }
.be .be-contato .be-dados dt { color: #b9cc8a; }
.be .be-contato .be-botao { box-shadow: 0 0 0 2px #eff5da; }
.be .be-contato .be-quadro { height: 10rem; margin-top: 2rem; border-radius: .9rem .9rem 3.6rem 3.6rem; }
.be .be-rodape { padding-top: 2rem; color: #b9cc8a; }
.be .be-rodape-nome { font-family: var(--d-display); font-size: 1.7rem; line-height: 1.1; color: #eff5da; }

@media (min-width: 64rem) {
  /* Na tela larga o frasco deita o corpo: rótulo à direita, conversa à esquerda. */
  .be .be-hero { --lado: min(44rem, 52vw); grid-template: 1fr / 1fr var(--lado); gap: 4rem; padding: 8.6rem var(--goteira) 2.5rem; }
  .be .be-hero::before { left: auto; right: calc(var(--goteira) + var(--lado) / 2 - 5rem); width: 10rem; height: 8.8rem; margin: 0; background-size: 7.4rem 2.2rem, 7.4rem 2.2rem, 100% 6.7rem, 100% 6.7rem; background-position: 1.3rem 100%, 50% 100%, 0 0, 0 0; }
  .be .be-peca { grid-area: 1 / 2; border-radius: 12rem 12rem 3rem 3rem / 8rem 8rem 3rem 3rem; }
  .be .be-rotulo .be-quadro { width: 13rem; height: 30svh; }
  .be .be-nome { --base: min(9rem, calc(27svh / var(--linhas))); }
  .be .be-hero-texto { grid-area: 1 / 1; align-content: end; gap: 1.4rem; padding-bottom: 3rem; }
  .be .be-hero-p { max-width: 20ch; font-family: var(--d-display); font-size: clamp(2.4rem, 3.6vw, 3.6rem); line-height: 1.05; }
  .be .be-topo-cidade { max-width: none; }
  .be .be-topo nav { z-index: 2; }
  .be .be-servicos .be-caixa { display: grid; grid-template-columns: 1fr 1.4fr; column-gap: 4rem; align-items: center; }
  .be .be-servicos .be-quadro { height: 14rem; }
  .be .be-servicos-lista { grid-column: 1 / 3; grid-template-columns: repeat(6, 1fr); margin-top: 1.5rem; }
  .be .be-frasco { width: 94%; }
  .be .be-servicos h3 { font-size: 1.2rem; }
  .be .be-filosofia-lista { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; padding: 3.4rem 0 0; background: repeating-linear-gradient(90deg, var(--tinta) 0 2px, transparent 2px 5rem) 0 0 / 100% 2.2rem no-repeat, repeating-linear-gradient(90deg, var(--tinta) 0 2px, transparent 2px 1rem) 0 0 / 100% 1.1rem no-repeat; }
  .be .be-equipe-lista { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  .be .be-equipe-lista li:nth-child(n) { display: block; grid-column: auto; margin-top: calc(var(--i) * 2.5rem); }
  .be .be-equipe .be-quadro { height: 28rem; border-radius: 7rem 7rem 1.6rem 1.6rem; }
  .be .be-passos .be-caixa { padding: 3rem; }
  .be .be-passos-lista { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2rem; }
  .be .be-rapido .be-caixa { grid-template-columns: 26rem 1fr; gap: 4rem; }
  .be .be-rapido .be-quadro { height: 30rem; border-radius: 12rem 12rem 1.6rem 1.6rem; }
  .be .be-contato .be-caixa { display: grid; grid-template-columns: 1.4fr 1fr; gap: 4rem; }
  .be .be-contato .be-dados { grid-template-columns: 1fr 1fr; gap: 1.4rem 2.5rem; }
  .be .be-contato .be-quadro { height: 100%; min-height: 20rem; margin: 0; }
}

/* Movimento: o líquido balança e assenta. */
@media (prefers-reduced-motion: no-preference) {
  @keyframes be-balanca { 0% { transform: rotate(5deg); } 22% { transform: rotate(-3.6deg); } 44% { transform: rotate(2.3deg); } 64% { transform: rotate(-1.2deg); } 82% { transform: rotate(.5deg); } 100% { transform: none; } }
  .be:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .be-peca::before { animation: be-balanca 3.6s ease-in-out both; }
}
`;
