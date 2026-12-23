/**
 * `vapor`: o espelho embaçado pela toalha quente. O nome é escrito com o
 * dedo, e dentro das letras aparece a barbearia nítida; o resto da sala fica
 * atrás da névoa. Os serviços são recados no vidro, o preço vem na digital.
 */
/** Condensação: gotas em posição irregular num ladrilho de 280 px, sempre as mesmas. */
function condensacao(): string {
  let semente = 7;
  const sorteio = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const gotas = Array.from({ length: 90 }, () => {
    const [x, y, r] = [sorteio() * 280, sorteio() * 280, 0.5 + sorteio() ** 3 * 2.1];
    const clara = sorteio() > 0.35;
    return `%3Ccircle cx='${x.toFixed(0)}' cy='${y.toFixed(0)}' r='${r.toFixed(1)}' fill='${clara ? "%23fff" : "%235b7a7e"}' opacity='${clara ? ".7" : ".22"}'/%3E`;
  }).join("");
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='280' height='280'%3E${gotas}%3C/svg%3E")`;
}
const GOTICULAS = condensacao();
/** Digital: cristas em arco sobre a marca escura. */
const DIGITAL = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'%3E%3Cg fill='none' stroke='%23dbe3e3' stroke-width='1.6' opacity='.55'%3E%3Cellipse cx='50' cy='50' rx='48' ry='48'/%3E%3Cellipse cx='50' cy='51' rx='43.500' ry='43'/%3E%3Cpath d='M12 48a38 37 0 0 1 76 0M17 47a33 31 0 0 1 66 0M23 41a28 22 0 0 1 54 0M31 34a21 14 0 0 1 38 0M12 58a38 36 0 0 0 76 0M18 63a33 29 0 0 0 64 0M27 69a25 20 0 0 0 46 0M36 75a16 12 0 0 0 28 0'/%3E%3C/g%3E%3C/svg%3E")`;

export const VAPOR_CSS = `
.be { --vidro: #14262a; --goticulas: ${GOTICULAS}; background: var(--goticulas), var(--d-bg); }
.be .be-titulo { font-size: clamp(2.3rem, 9vw, 4.6rem); line-height: 1; }

/* Abertura: a sala atrás do vapor, o nome limpo com o dedo. */
.be .be-hero { display: grid; grid-template-rows: auto 1fr auto; height: max(41rem, min(100svh, 58rem)); padding: 4.75rem var(--goteira) 1.75rem; overflow: hidden; isolation: isolate; }
.be .be-hero > .be-quadro { position: absolute; z-index: -1; inset: 0; }
.be .be-hero > .be-quadro img { filter: blur(9px); transform: scale(1.06); object-position: 50% 40%; }
.be .be-hero > .be-quadro::after { content: ""; position: absolute; inset: 0; background: var(--goticulas), linear-gradient(rgb(222 230 230 / .87), rgb(219 227 227 / .8) 48%, rgb(219 227 227 / .94) 78%); }
.be .be-peca { transform: rotate(-3deg); filter: drop-shadow(0 0 1px #fff) drop-shadow(0 1px 1px rgb(255 255 255 / .8)); }
.be .be-nome { --base: 11.5rem; --av: .56; line-height: 1.02; margin-inline: -.02em; }
.be .be-linha { padding: 0 .05em; color: var(--vidro); }
@supports ((-webkit-background-clip: text) or (background-clip: text)) {
  .be .be-linha { background: linear-gradient(rgb(10 26 31 / .6), rgb(10 26 31 / .6)), var(--foto) 46% 74% / max(44rem, 100vw) auto; -webkit-background-clip: text; background-clip: text; -webkit-text-fill-color: transparent; -webkit-text-stroke: .045em transparent; }
}
.be .be-gota { position: absolute; z-index: -1; left: var(--x); top: 74%; width: .32rem; height: calc(var(--c) * 13rem); border-radius: 0 0 1rem 1rem; background: linear-gradient(rgb(20 38 42 / 0), rgb(20 38 42 / .5) 18%, rgb(20 38 42 / .62)); transform-origin: top; }
.be .be-gota::after { content: ""; position: absolute; left: -.12rem; bottom: -.1rem; width: .56rem; height: .75rem; border-radius: 50% 50% 50% 50% / 60% 60% 45% 45%; background: #2c454a; box-shadow: inset .1rem .12rem 0 rgb(255 255 255 / .55); }
.be .be-hero-texto { grid-row: 3; display: grid; gap: .7rem; max-width: 34rem; }
.be .be-slogan { font-family: var(--d-display); font-size: clamp(1.7rem, 7vw, 2.6rem); line-height: 1.05; }
.be .be-hero-p { max-width: 34ch; }
.be .be-hero .be-acoes { margin-top: .4rem; }

/* A palma passou no vidro: a foto aparece onde ela limpou. */
.be .be-rapido .be-quadro { width: calc(100% + 2rem); height: 17rem; margin: 0 -1rem 1.5rem; border-radius: 62% 38% 46% 54% / 58% 47% 53% 42%; transform: rotate(-3deg); box-shadow: 0 0 0 .6rem rgb(255 255 255 / .35); }
.be .be-rapido .be-quadro img { object-position: 50% 42%; }
.be .be-lide { max-width: 32ch; margin: .8rem 0 1.2rem; font-size: 1.15rem; }

/* Serviços: recado no espelho, preço na digital. */
.be .be-servicos { background: var(--goticulas), var(--d-bg-alt); }
.be .be-servicos .be-quadro { display: block; height: 6.5rem; margin: 1.4rem -.4rem 1.2rem; border-radius: 4rem 2.4rem 4.4rem 2rem / 3rem 3.4rem 2.6rem 3.6rem; transform: rotate(1.2deg); box-shadow: 0 0 0 .4rem rgb(255 255 255 / .35); }
.be .be-servicos .be-quadro img { object-position: 50% 44%; }
.be .be-servicos-lista { display: grid; gap: 1.5rem; }
.be .be-servicos-lista li { display: grid; grid-template-columns: 1fr; }
.be .be-servico-linha { display: flex; align-items: center; justify-content: space-between; gap: .9rem; }
.be .be-servicos h3 { min-width: 0; font-size: clamp(2rem, 9.6vw, 3.1rem); line-height: .98; transform: rotate(-2deg); transform-origin: left; }
.be .be-servicos-lista li:nth-child(even) h3 { transform: rotate(1.2deg); }
.be .be-preco { flex: none; display: grid; place-items: center; min-width: 5.4rem; min-height: 5.9rem; padding: .5rem .8rem; border-radius: 50%; background: ${DIGITAL} center / 100% 100% no-repeat, var(--vidro); color: #fff; font-size: 1.12rem; font-weight: 800; white-space: nowrap; transform: rotate(9deg); text-shadow: 0 0 .3rem var(--vidro), 0 0 .3rem var(--vidro), 0 0 .2rem var(--vidro); }
.be .be-servicos-lista li:nth-child(even) .be-preco { transform: rotate(-12deg); }
.be .be-servico-texto { max-width: 25ch; margin-top: -.2rem; color: var(--d-muted); }
.be .be-servicos .be-link { margin-top: 1.6rem; }

/* Ritual: o único trecho em que o espelho está limpo de ponta a ponta. */
.be .be-ritual { display: grid; align-items: end; min-height: 30rem; background: linear-gradient(rgb(12 28 32 / .5), rgb(12 28 32 / .82)), var(--foto) 30% 60% / cover, #14262a; color: #f3f7f6; }
.be .be-ritual-frase { max-width: 14ch; font-family: var(--d-display); font-size: clamp(2.6rem, 11.5vw, 5.4rem); line-height: 1; }
.be .be-ritual-sub { margin-top: 1rem; }

/* Equipe: três espelhos de mão. */
.be .be-equipe-lista { display: grid; gap: 2rem; margin-top: 2rem; }
.be .be-equipe-lista li { display: grid; grid-template-columns: 10.5rem 1fr; gap: 1.2rem; align-items: center; }
.be .be-equipe-lista li:nth-child(even) { grid-template-columns: 1fr 10.5rem; text-align: right; }
.be .be-equipe-lista li:nth-child(even) .be-quadro { order: 1; }
.be .be-equipe .be-quadro { width: 10.5rem; height: 13.75rem; overflow: visible; }
.be .be-equipe .be-quadro img { position: relative; height: 10.5rem; border-radius: 50%; border: .45rem solid #f3f7f6; box-shadow: 0 0 0 2px #7d9294, 0 .8rem 1.4rem rgb(20 38 42 / .3); }
.be .be-equipe .be-quadro::before { content: ""; position: absolute; left: 50%; bottom: 0; width: 1.35rem; height: 4rem; margin-left: -.67rem; border-radius: .3rem .3rem 1rem 1rem; background: linear-gradient(90deg, #7d9294, #f3f7f6 40%, #8fa3a5); box-shadow: 0 .5rem 1rem rgb(20 38 42 / .25); }
.be .be-equipe li:nth-child(odd) .be-quadro { transform: rotate(-9deg); }
.be .be-equipe li:nth-child(even) .be-quadro { transform: rotate(8deg); }
.be .be-equipe .be-quadro[data-be-slot="equipe-1"][data-be-padrao] img { object-position: 50% 8%; }
.be .be-equipe .be-quadro[data-be-slot="equipe-2"][data-be-padrao] img { object-position: 50% 22%; }
.be .be-equipe .be-quadro[data-be-slot="equipe-3"][data-be-padrao] img { object-position: 50% 55%; }
.be .be-equipe h3 { font-size: 2.2rem; line-height: 1; }
.be .be-equipe .be-item-sub { font-weight: 700; }
.be .be-equipe .be-item-texto { color: var(--d-muted); font-size: 1rem; }

/* Filosofia: três palavras que descem o vidro como gota. */
.be .be-filosofia { background: var(--goticulas), var(--d-bg-alt); }
.be .be-filosofia .be-titulo { font-family: var(--d-corpo); font-size: 1.3rem; font-weight: 700; }
.be .be-filosofia-lista { display: grid; gap: 1.2rem; margin-top: 1.2rem; }
.be .be-filosofia-lista li { margin-left: calc(var(--i) * 13%); }
.be .be-filosofia h3 { font-size: clamp(3.2rem, 15vw, 6rem); line-height: .95; }
.be .be-filosofia .be-item-texto { max-width: 27ch; }
.be .be-filosofia[data-be-centro] li { margin-left: 0; }
.be .be-filosofia[data-be-centro] .be-item-texto { margin-inline: auto; }

.be .be-depoimentos-lista { display: grid; gap: 1.8rem; margin-top: 1.4rem; }
.be .be-depoimentos blockquote { font-family: var(--d-display); font-size: 1.8rem; line-height: 1.12; }

/* Passos: número dentro da volta que o dedo faz. */
.be .be-passos-lista { display: grid; gap: 1.3rem; margin: 1.6rem 0 1.8rem; }
.be .be-passos-lista li { display: grid; grid-template-columns: 4.2rem 1fr; gap: 1.1rem; align-items: center; }
.be .be-passo-numero { display: grid; place-items: center; width: 4.2rem; height: 4rem; border: .32rem solid var(--vidro); border-radius: 58% 42% 52% 48% / 47% 56% 44% 53%; font-family: var(--d-display); font-size: 2.1rem; line-height: 1; transform: rotate(-8deg); }
.be .be-passos li:nth-child(even) .be-passo-numero { border-radius: 44% 56% 47% 53% / 55% 45% 55% 45%; transform: rotate(6deg); }
.be .be-passos h3 { font-size: 2rem; line-height: 1.02; }
.be .be-passos .be-item-texto { color: var(--d-muted); }

/* Fecho: o espelho limpo, em arco. */
.be .be-contato { padding-bottom: 0; }
.be .be-contato .be-caixa { width: min(100% - 1.5rem, 76rem); padding: 6.5rem 1.6rem 2.6rem; border: .5rem solid #f3f7f6; border-bottom: 0; border-radius: 50% 50% 0 0 / 11rem 11rem 0 0; background: linear-gradient(115deg, transparent 30%, rgb(255 255 255 / .09) 30.2% 42%, transparent 42.2% 47%, rgb(255 255 255 / .06) 47.2% 51%, transparent 51.2%), var(--vidro); color: #eaf1f0; }
.be .be-contato .be-titulo { text-align: center; }
.be .be-contato .be-dados { margin: 1.8rem 0; }
.be .be-contato .be-dados dt { color: #a9bcbd; }
.be .be-contato .be-quadro { width: 100%; height: 9rem; margin-top: 1.8rem; border-radius: 3rem; }
.be .be-rodape { width: min(100% - 1.5rem, 76rem); padding: 0 1.6rem 2rem; border-inline: .5rem solid #f3f7f6; background: var(--vidro); color: #a9bcbd; }
.be .be-rodape-nome { font-family: var(--d-display); font-size: 1.9rem; color: #f3f7f6; }

@media (min-width: 64rem) {
  .be .be-hero { height: max(44rem, min(100svh, 64rem)); padding-top: 6rem; }
  .be .be-nome { --base: min(17rem, calc(56svh / var(--linhas))); }
  .be .be-hero-texto { gap: 1rem; margin-left: auto; }
  .be .be-hero-p { font-size: 1.2rem; }
  .be .be-gota { width: .5rem; height: calc(var(--c) * 19rem); }
  .be .be-gota::after { width: .9rem; height: 1.2rem; left: -.2rem; }
  .be .be-rapido .be-caixa { display: grid; grid-template-columns: 1.3fr 1fr; gap: 5rem; align-items: center; }
  .be .be-rapido .be-quadro { width: 100%; height: 30rem; margin: 0; }
  .be .be-servicos .be-quadro { height: 11rem; }
  .be .be-servicos-lista { grid-template-columns: 1fr 1fr; gap: 2.4rem 6rem; margin-top: 2.5rem; }
  .be .be-ritual { min-height: 40rem; }
  .be .be-equipe-lista { grid-template-columns: repeat(3, 1fr); gap: 3rem; }
  .be .be-equipe .be-equipe-lista li { grid-template-columns: 1fr; justify-items: center; text-align: center; }
  .be .be-equipe .be-equipe-lista li .be-quadro { order: 0; width: 17rem; height: 23rem; }
  .be .be-equipe .be-quadro img { height: 17rem; }
  .be .be-equipe .be-quadro::before { height: 7rem; width: 1.8rem; margin-left: -.9rem; }
  .be .be-filosofia-lista { grid-template-columns: repeat(3, 1fr); gap: 2rem; }
  .be .be-filosofia-lista li { margin: calc(var(--i) * 4.5rem) 0 0; }
  .be .be-passos-lista { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  .be .be-contato .be-caixa, .be .be-rodape { width: min(100% - 2 * var(--goteira), 58rem); }
  .be .be-contato .be-caixa { padding: 9rem 5rem 3rem; border-radius: 50% 50% 0 0 / 19rem 19rem 0 0; }
  .be .be-contato .be-dados { grid-template-columns: 1fr 1fr; gap: 1.6rem 3rem; }
  .be .be-contato .be-quadro { height: 14rem; }
  .be .be-rodape { padding-inline: 5rem; }
}

/* Movimento: a água junta na letra e escorre. */
@media (prefers-reduced-motion: no-preference) {
  @keyframes be-escorre { from { transform: scaleY(0); } }
  .be:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .be-gota { animation: be-escorre 3.2s cubic-bezier(.5, 0, .3, 1) both; animation-delay: calc(.3s + var(--c) * .5s); }
}
`;
