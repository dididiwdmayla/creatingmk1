import { TOPO_NA_FOTO, abertura, formato, formatos } from "./formato";

/**
 * Os formatos da `folhinha`: papel pendurado na parede pela régua de lata. A
 * folha do mês existe em TODA abertura, com os dias tocáveis; quando a foto
 * manda, ela desce para a segunda dobra. As peças da folha e do texto viram
 * itens soltos da grade (`display: contents`), sem marcação nova.
 */
const LATA = "linear-gradient(#f4f6f6, #aab4b4 30%, #dfe5e5 48%, #8d9999 80%, #6d7979)";
const RESMA = "0 2px 0 #e6dfca, 0 4px 0 #fffdf6, 0 6px 0 #dcd4bd, 0 1.2rem 1.5rem -.4rem rgb(15 61 54 / .5)";
/** Régua de lata no alto de uma peça de papel. */
const REGUA = `content: ""; position: absolute; z-index: 1; inset: -.45rem -.4rem auto; height: 1.05rem; border-radius: .2rem; background: ${LATA}; box-shadow: 0 2px 3px rgb(0 0 0 / .3);`;

const NOVAS = ["foto-inteira", "foto-antes", "retrato", "estampa", "cheio", "rodape", "mes-antes"] as const;

export const FOLHINHA_FORMATOS_CSS = [
  abertura(NOVAS),
  `.bb[data-cp] { --foto-r: 0px; --foto-m: 0px; --papel-r: 0px; }
.bb[data-cp] .bb-dias li[data-passado] { color: #45423a; background-image: linear-gradient(to top right, transparent 47.5%, rgb(25 26 24 / .2) 48.5% 50.5%, transparent 51.5%); }
.bb[data-cp] .bb-dias li[data-passado][data-domingo] { color: #7a1f2d; }
.bb[data-cp] .bb-dias li[data-passado][data-fora] { background: none; }
.bb[data-cp] .bb-equipe[data-bb-f="folhinhas"] h3 { font-size: clamp(1.3rem, 5.9vw, 2.2rem); }`,
  formatos("hero", NOVAS, `
& { display: grid; grid-template-columns: minmax(0, 1fr); row-gap: 0; align-items: start; min-height: 0; padding: 0 0 var(--d-sec-y); }
& :is(.bb-peca, .bb-hero-texto) { display: contents; color: inherit; }
& .bb-peca::before, & .bb-peca::after { display: none; }
& .bb-peca > .bb-quadro { grid-area: f; height: 100%; margin: 0 var(--foto-m); border-radius: var(--foto-r); }
& .bb-peca > .bb-quadro img { position: absolute; inset: 0; }
& .bb-nome { --largura: calc(100vw - 2 * var(--goteira) - 1rem); --base: min(5.4rem, 15svh / var(--linhas)); grid-area: n; justify-self: stretch; padding: 0; margin-inline: var(--goteira); }
& .bb-slogan { grid-area: s; margin: .7rem var(--goteira) 0; font-size: clamp(1.45rem, 6.6vw, 2.6rem); }
& .bb-apoio { grid-area: a; margin: .4rem var(--goteira) 0; }
& .bb-acoes { grid-area: c; margin: .9rem var(--goteira) 0; }
& .bb-hero-p { grid-area: p; max-width: 36ch; margin: .8rem var(--goteira) 0; }
& .bb-acoes .bb-botao { position: static; border-radius: var(--d-radius); }
& .bb-brinde { grid-area: b; padding: 0; margin: 1.6rem var(--goteira) 0; }
& .bb-mes { grid-area: m; margin: 2.2rem 1rem 0; padding-top: .55rem; background: var(--papel); color: var(--tinta); border-radius: 0 0 var(--papel-r) var(--papel-r); box-shadow: ${RESMA}; }
& .bb-mes::before { ${REGUA} }
& { grid-template-areas: "f" "n" "s" "a" "c" "p" "b" "m"; }
@media (max-width: 63.99rem) { & :is(.bb-slogan, .bb-apoio, .bb-hero-p) { text-align: left; } }
@media (min-width: 40rem) { & .bb-mes { width: min(100% - 2 * var(--goteira), 34rem); margin-inline: auto; } }
@media (min-width: 64rem) {
  & { grid-template-columns: minmax(0, 1fr) 33rem; gap: 0 4rem; padding: 0 max(var(--goteira), calc((100% - 76rem) / 2)) 4rem; }
  & .bb-nome { --largura: calc(min(76rem, 100vw - 2 * var(--goteira)) - 39rem); --base: min(7rem, 26svh / var(--linhas)); margin-inline: 0; }
  & :is(.bb-slogan, .bb-apoio, .bb-acoes, .bb-hero-p, .bb-brinde) { margin-inline: 0; }
  & .bb-acoes { justify-content: flex-start; margin-top: 1.6rem; }
  & .bb-slogan { font-size: 2.6rem; }
  & .bb-brinde { text-align: left; }
  & .bb-mes { width: 100%; margin: 0; }
}`),

  /* A folha com o nome pendurada por cima de uma foto que toma a tela; o mês vem depois. */
  formato("hero", "foto-inteira", `
${TOPO_NA_FOTO}
& { --alto: max(38rem, min(100svh, 56rem)); grid-template-rows: 5.4rem auto auto auto auto auto; grid-template-areas: "x" "n" "s" "a" "c" "p" "b" "m"; }
& .bb-peca > .bb-quadro { grid-area: 1 / 1; height: var(--alto); margin-bottom: 1.4rem; }
& .bb-peca > .bb-quadro ~ .bb-nome { position: relative; }
& .bb-nome { margin-inline: 1.5rem; padding: 1.5rem .8rem .2rem; background: var(--papel); }
& .bb-nome::before { ${REGUA} }
& .bb-slogan { position: relative; margin: 0 1.5rem; padding: .3rem .8rem 1rem; background: var(--papel); color: var(--tinta); border-radius: 0 0 var(--papel-r) var(--papel-r); box-shadow: 0 .9rem 1.1rem -.4rem rgb(0 0 0 / .45); }
& .bb-apoio { position: relative; margin: 0 1.5rem; padding: .6rem .8rem; background: var(--papel); color: var(--tinta); }
@media (max-width: 63.99rem) {
  & { grid-template-rows: 5.4rem auto auto auto 1fr auto; grid-template-areas: "x" "n" "s" "a" "v" "c" "p" "b" "m"; }
  & .bb-peca > .bb-quadro { grid-area: 1 / 1 / 6 / 2; }
  & .bb-acoes { margin-top: calc(-1 * var(--fundo-foto)); padding-bottom: 1.2rem; position: relative; }
  & { --fundo-foto: 8.4rem; }
  & .bb-acoes > * { background: var(--papel); }
  & .bb-acoes .bb-link { padding-inline: .8rem; color: var(--tinta); }
  & .bb-acoes .bb-botao { background: var(--d-accent); }
}
@media (min-width: 64rem) {
  & { grid-template-rows: 7rem auto auto auto auto auto 1fr; padding-top: 0; min-height: min(100svh, 62rem); grid-template-areas: "x m" "n m" "s m" "a m" "p m" "c m" "b m"; }
  & .bb-peca > .bb-quadro { grid-area: 1 / 1 / 8 / 3; height: calc(100% + 4rem); margin: 0 calc(-1 * max(var(--goteira), calc((100vw - 76rem) / 2))) -4rem; }
  & .bb-mes { align-self: center; margin-top: 6rem; }
  & .bb-nome { --largura: calc(min(76rem, 100vw - 2 * var(--goteira)) - 41rem); margin: 0; }
  & .bb-slogan { margin: 0; padding: .6rem 1rem 1.2rem; border-radius: 0; box-shadow: none; }
  & .bb-apoio { margin: 0; }
  & .bb-hero-p { position: relative; max-width: none; margin: 0; padding: 0 1rem 1.4rem; background: var(--papel); color: var(--tinta); }
  & .bb-acoes { position: relative; margin: 0; padding: 0 1rem 1.6rem; background: var(--papel); color: var(--tinta); }
  & .bb-brinde { align-self: start; position: relative; margin: 0; padding: .6rem 1rem; background: var(--papel); color: var(--tinta); text-align: left; }
}`),
  /* Foto larga no alto, papel embaixo com o nome, e o mês na segunda dobra. */
  formato("hero", "foto-antes", `
${TOPO_NA_FOTO}
& { grid-template-rows: clamp(12rem, calc(100svh - 19.5rem - var(--linhas) * 3.6rem), 32rem); background: linear-gradient(var(--papel), var(--papel)) 0 0 / 100% calc(100% - 12rem) no-repeat, var(--d-bg); color: var(--tinta); }
& .bb-nome { position: relative; margin-inline: 0; padding: 1.5rem var(--goteira) 0; }
& .bb-nome::before { ${REGUA} inset-inline: 0; border-radius: 0; }
& .bb-topo-cidade { color: var(--d-text); }
@media (min-width: 64rem) {
  & { background: var(--papel); grid-template-rows: 31svh auto auto auto auto auto 1fr; grid-template-areas: "f f" "n m" "s m" "a m" "p m" "c m" "b m"; }
  & .bb-peca > .bb-quadro { margin-inline: calc(-1 * max(var(--goteira), calc((100vw - 76rem) / 2))); }
  & .bb-nome { padding: 2.4rem 0 0; }
  & .bb-nome::before { inset-inline: calc(-1 * max(var(--goteira), calc((100vw - 76rem) / 2))) -50vw; }
  & .bb-mes { z-index: 2; margin-top: -7rem; }
}`),
  /* O nome no papel, de fora a fora; embaixo, texto à esquerda e a foto em pé até o pé da tela. */
  formato("hero", "retrato", `
& { grid-template-columns: minmax(0, 1fr) 54%; grid-template-rows: auto auto auto auto 1fr; grid-template-areas: "n n" "s f" "a f" "c f" "p f" "b b" "m m"; }
& .bb-nome { position: relative; margin: 0; padding: 4.9rem var(--goteira) 1.1rem; background: var(--papel); }
& .bb-nome::after { ${REGUA} inset: auto 0 -.5rem; border-radius: 0; }
& .bb-peca > .bb-quadro { min-height: calc(max(38rem, min(100svh, 56rem)) - 6rem - var(--linhas) * 3.7rem); margin: 0 var(--foto-m) 0 0; }
& .bb-slogan { padding-top: 1.1rem; margin-right: 1rem; font-size: clamp(1.4rem, 6vw, 2.6rem); }
& .bb-acoes { margin-right: 1rem; }
& .bb-hero-p { margin-right: 1rem; font-size: 1rem; line-height: 1.4; }
@media (max-width: 63.99rem) { & .bb-acoes, & .bb-acoes > * { width: auto; max-width: none; align-items: stretch; } & .bb-acoes .bb-botao { padding-inline: .5rem; } }
@media (min-width: 64rem) {
  & { grid-template-columns: minmax(0, 1fr) 20rem 30rem; column-gap: 2.4rem; grid-template-rows: auto auto auto auto auto 1fr; grid-template-areas: "n n n" "s f m" "a f m" "p f m" "c f m" "b f m"; }
  & .bb-nome { --largura: calc(min(76rem, 100vw - 2 * var(--goteira)) - 4rem); --base: min(8rem, 26svh / var(--linhas)); margin-inline: calc(-1 * max(var(--goteira), calc((100vw - 76rem) / 2))); padding: 5.6rem max(var(--goteira), calc((100vw - 76rem) / 2)) 1.4rem; }
  & .bb-peca > .bb-quadro { min-height: 34rem; margin: 0; }
  & .bb-slogan { margin-right: 0; padding-top: 2.4rem; }
  & .bb-mes { margin-top: 2.4rem; }
}`),
  /* A estampa em pé, pendurada como quadro, com o nome impresso na margem de baixo. */
  formato("hero", "estampa", `
& { padding-top: 5.6rem; }
& .bb-peca > .bb-quadro { position: relative; height: clamp(15rem, calc(100svh - 24.5rem - var(--linhas) * 3.2rem), 34rem); margin: 0 1.6rem; border: .7rem solid var(--papel); border-top-width: 1.2rem; border-bottom: 0; overflow: visible; }
& .bb-peca > .bb-quadro::before { ${REGUA} inset: -1.5rem -1.1rem auto; }
& .bb-peca > .bb-quadro img { border-radius: var(--foto-r) var(--foto-r) 0 0; }
& .bb-nome { --largura: calc(100vw - 5.2rem); margin-inline: 1.6rem; padding: .6rem .8rem .8rem; background: var(--papel); border-radius: 0 0 var(--papel-r) var(--papel-r); box-shadow: ${RESMA}; }
& .bb-slogan { margin-top: 1.3rem; }
@media (min-width: 40rem) and (max-width: 63.99rem) { & .bb-peca > .bb-quadro, & .bb-nome { width: 30rem; margin-inline: auto; } & .bb-nome { --largura: 28rem; } }
@media (min-width: 64rem) {
  & { grid-template-columns: 22rem minmax(0, 1fr) 29rem; column-gap: 2.4rem; grid-template-rows: auto auto auto auto 1fr; min-height: min(100svh, 62rem); grid-template-areas: "f s m" "f a m" "f p m" "f c m" "n b m"; align-items: end; padding-top: 7rem; }
  & .bb-peca > .bb-quadro { height: 26rem; margin: 0; }
  & .bb-nome { --largura: 20rem; margin: 0; align-self: start; }
  & .bb-slogan { align-self: end; margin: 0; font-size: 2.1rem; }
  & .bb-mes { align-self: start; }
  & .bb-brinde { align-self: start; text-align: left; }
}`),
  /* O vermelho dos domingos toma a abertura; o nome é o cartaz. */
  formato("hero", "cheio", `
& { grid-template-rows: auto clamp(10rem, calc(100svh - 21rem - var(--linhas) * 5rem), 26rem); grid-template-areas: "n" "f" "s" "a" "c" "p" "b" "m"; padding-top: 4.9rem; background: linear-gradient(var(--vermelho), var(--vermelho)) 0 0 / 100% calc(100% - 13rem) no-repeat, var(--d-bg); color: #fff; }
& .bb-nome { --base: min(7rem, 20svh / var(--linhas)); color: #fffdf6; }
& .bb-peca > .bb-quadro { margin: 1rem var(--goteira) 0; height: calc(100% - 1rem); border: .6rem solid var(--papel); }
& .bb-hero-p { color: #fff; }
& .bb-menu nav { color: var(--d-text); }
.bb[data-cp]:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .bb-hero[data-bb-f="cheio"] .bb-botao { background: #fffdf6; color: #8d0c20; }
@media (min-width: 64rem) {
  & { grid-template-rows: minmax(0, 1fr) auto auto auto auto auto auto; grid-template-areas: "n f" "s f" "a f" "p f" "c f" "b f" "m m"; padding-top: 6rem; }
  & .bb-nome { --base: min(9rem, 34svh / var(--linhas)); align-self: center; }
  & .bb-peca > .bb-quadro { height: min(100svh, 58rem); height: calc(min(100svh, 58rem) - 9rem); margin: 0; }
  & .bb-mes { width: 34rem; margin: 3rem auto 0; }
  & .bb-brinde { color: #fff; }
}`),
  /* Nome e texto na parede; no pé, a foto larga pendurada pela régua. */
  formato("hero", "rodape", `
& { grid-template-rows: auto auto auto auto auto clamp(13rem, calc(100svh - 24rem - var(--linhas) * 3.6rem), 26rem); grid-template-areas: "n" "s" "a" "c" "p" "f" "b" "m"; padding-top: 5rem; }
& .bb-peca > .bb-quadro { position: relative; height: calc(100% - 2rem); margin-top: 2rem; overflow: visible; }
& .bb-peca > .bb-quadro img { border-radius: var(--foto-r); }
& .bb-peca > .bb-quadro::before { ${REGUA} inset-inline: 0; }
@media (min-width: 64rem) {
  & { grid-template-rows: auto auto auto auto auto auto 1fr; min-height: min(100svh, 62rem); grid-template-areas: "n m" "s m" "a m" "p m" "c m" "b m" "f f"; padding: 6rem max(var(--goteira), calc((100% - 76rem) / 2)) 0; }
  & .bb-peca > .bb-quadro { min-height: 17rem; height: calc(100% - 2.6rem); margin: 2.6rem calc(-1 * max(var(--goteira), calc((100vw - 76rem) / 2))) 0; }
  & .bb-mes { z-index: 2; margin-bottom: -11rem; }
}`),
  /* O mês na primeira tela, embaixo do nome e do botão; a estampa vira o pé da folha. */
  formato("hero", "mes-antes", `
& { grid-template-areas: "n" "b" "c" "m" "f" "s" "a" "p"; padding: 5.2rem 1rem var(--d-sec-y); }
& .bb-nome { --base: min(4.8rem, 13svh / var(--linhas)); position: relative; margin: 0; padding: 1.4rem .8rem .4rem; background: var(--papel); }
& .bb-nome::before { ${REGUA} }
& .bb-brinde { margin: 0; padding: 0 .9rem .7rem; background: var(--papel); color: var(--tinta); }
& .bb-mes { width: auto; margin: 0; padding: 0; border-radius: 0; box-shadow: none; }
& .bb-mes::before { display: none; }
& .bb-peca > .bb-quadro { height: 13rem; margin: 0; border: .7rem solid var(--papel); border-radius: 0; box-shadow: ${RESMA}; }
& .bb-peca > .bb-quadro img { border-radius: var(--foto-r); }
& .bb-slogan { margin: 2rem .5rem 0; }
& :is(.bb-apoio, .bb-hero-p) { margin-inline: .5rem; }
@media (max-width: 63.99rem) {
  & .bb-acoes { display: contents; }
  & .bb-acoes .bb-botao { grid-area: c; max-width: none; border-radius: 0; }
  & .bb-acoes .bb-link { grid-area: l; justify-self: start; margin-left: .5rem; }
  & { grid-template-areas: "n" "b" "c" "m" "f" "s" "a" "p" "l"; }
}
@media (min-width: 40rem) and (max-width: 63.99rem) { & { padding-inline: calc(50% - 19rem); } }
@media (min-width: 64rem) {
  & { grid-template-columns: 37rem minmax(0, 1fr); grid-template-rows: auto auto 1fr auto auto auto auto; column-gap: 4rem; grid-template-areas: "n f" "b f" "m f" "m s" "m a" "m p" "m c"; padding: 6rem max(var(--goteira), calc((100% - 76rem) / 2)) 4rem; }
  & .bb-nome { --largura: 35rem; }
  & .bb-brinde { text-align: center; }
  & .bb-peca > .bb-quadro { height: 100%; }
  & :is(.bb-slogan, .bb-apoio, .bb-hero-p, .bb-acoes) { margin-inline: 0; text-align: left; }
}`),

  formato("agendamentoRapido", "direto", `
& { background: none; color: inherit; }
& .bb-quadro { display: none; }
& .bb-titulo { font-size: clamp(2.6rem, 11.5vw, 5rem); }
& .bb-opcao input:checked + span { border-color: var(--tinta); background: var(--tinta); color: #fff; }
& .bb-opcao > span { background: var(--papel); color: var(--tinta); }
& .bb-botao { background: var(--d-accent); color: var(--d-accent-ink); }
@media (min-width: 64rem) { & .bb-caixa { grid-template-columns: minmax(0, 46rem); } }`),
  formato("agendamentoRapido", "ao-lado", `
& { background: none; color: inherit; }
& .bb-caixa { display: grid; grid-template-columns: 40% minmax(0, 1fr); gap: 1.1rem; padding: .7rem; background: var(--papel); color: var(--tinta); box-shadow: ${RESMA}; }
& .bb-caixa::before { ${REGUA} }
& .bb-quadro { height: 100%; min-height: 24rem; margin: .4rem 0 0; border: 0; transform: none; box-shadow: none; border-radius: var(--foto-r); }
& .bb-rapido-texto { padding: 1.2rem .3rem .6rem 0; }
& .bb-titulo { color: var(--vermelho); font-size: clamp(1.8rem, 7.6vw, 3.6rem); }
& .bb-lide { font-size: 1.05rem; }
& .bb-opcao { flex-basis: 100%; }
& .bb-opcao input:checked + span { border-color: var(--vermelho); background: var(--vermelho); color: #fff; }
& .bb-botao { background: var(--d-accent); color: var(--d-accent-ink); padding-inline: .6rem; }
@media (min-width: 64rem) { & .bb-caixa { gap: 4rem; padding: 1.2rem; } & .bb-quadro { min-height: 32rem; } & .bb-rapido-texto { align-self: center; padding: 2rem 3rem 2rem 0; } }`),
  formato("agendamentoRapido", "sobre-foto", `
& { padding-top: 0; background: none; color: inherit; }
& .bb-caixa { width: 100%; max-width: none; }
& .bb-quadro { height: clamp(26rem, 116vw, 40rem); margin: 0; border: 0; transform: none; box-shadow: none; }
& .bb-rapido-texto { position: relative; z-index: 2; margin: -9rem 1rem 0; padding: 1.9rem 1.4rem 1.5rem; background: var(--papel); color: var(--tinta); box-shadow: ${RESMA}; }
& .bb-rapido-texto::before { ${REGUA} }
& .bb-titulo { color: var(--vermelho); }
& .bb-opcao input:checked + span { border-color: var(--vermelho); background: var(--vermelho); color: #fff; }
& .bb-botao { background: var(--d-accent); color: var(--d-accent-ink); }
@media (min-width: 64rem) { & .bb-caixa { display: block; } & .bb-quadro { height: 40rem; } & .bb-rapido-texto { width: 34rem; margin: -34rem 0 3rem max(var(--goteira), calc((100% - 76rem) / 2)); padding: 2.8rem 2.4rem 2.2rem; } }`),

  formato("filosofia", "blocos", `
& { background: none; color: inherit; }
& .bb-filosofia-lista { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; margin-inline: -.4rem; }
& .bb-filosofia-lista li, & .bb-filosofia-lista li:has([data-atual]) { display: block; min-height: 0; margin: 0; padding: 1.1rem 1rem 1.2rem; border: 0; border-radius: var(--papel-r); background: var(--papel); color: var(--tinta); box-shadow: 0 2px 0 #e2dac4, 0 4px 0 #fffdf6, 0 .6rem .9rem rgb(15 61 54 / .3); }
& .bb-filosofia-lista li:has([data-atual]) { background: var(--verde); color: #f3f0e2; }
& .bb-fase { display: flex; align-items: center; justify-content: flex-start; justify-items: start; gap: .6rem; margin-bottom: .8rem; font-size: 1rem; }
& .bb-fase .bb-lua { width: 2.6rem; height: 2.6rem; flex: none; }
& h3 { font-size: clamp(1.35rem, 5.8vw, 2rem); }
& .bb-item-texto { margin-top: .4rem; font-size: 1rem; line-height: 1.4; }
@media (min-width: 64rem) { & .bb-filosofia-lista { grid-template-columns: repeat(4, 1fr); gap: 1.4rem; margin-inline: 0; } }`),
  formato("filosofia", "gigante", `
& .bb-filosofia-lista { display: grid; gap: 2rem; }
& .bb-filosofia-lista li, & .bb-filosofia-lista li:has([data-atual]) { display: flex; flex-wrap: wrap; align-items: center; gap: .3rem 1rem; min-height: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit; }
& .bb-fase { display: contents; }
& .bb-fase .bb-lua { order: 2; width: clamp(2.6rem, 12vw, 6rem); height: clamp(2.6rem, 12vw, 6rem); }
& .bb-fase > :not(.bb-lua) { order: 3; }
& h3 { order: 1; font-size: clamp(2.6rem, 13vw, 6.5rem); line-height: .95; }
& .bb-item-texto { order: 4; flex-basis: 100%; max-width: 36ch; }
@media (min-width: 64rem) { & .bb-filosofia-lista { grid-template-columns: minmax(0, 1fr); } & .bb-filosofia-lista li { flex-direction: row; } }`),
  formato("filosofia", "linhas", `
& { background: none; color: inherit; }
& .bb-filosofia-lista { display: block; }
& .bb-filosofia-lista li, & .bb-filosofia-lista li:has([data-atual]) { grid-template-columns: 8.6rem minmax(0, 1fr); gap: .3rem 1rem; align-items: baseline; min-height: 0; margin: 0; padding: 1.1rem 0; border: 0; border-top: 2px solid currentColor; background: none; color: inherit; }
& .bb-filosofia-lista li:has([data-atual]) + li { border-top: 2px solid currentColor; }
& .bb-filosofia-lista li > .bb-fase { grid-area: 2 / 1; display: flex; justify-content: flex-start; gap: .5rem; font-size: .95rem; }
& .bb-fase .bb-lua { width: 1.5rem; height: 1.5rem; }
& .bb-filosofia-lista li > h3 { grid-area: 1 / 1; font-size: 1.4rem; line-height: 1.05; }
& .bb-filosofia-lista li > .bb-item-texto { grid-area: 1 / 2 / 3 / 3; }
@media (min-width: 64rem) { & .bb-filosofia-lista li, & .bb-filosofia-lista li:has([data-atual]) { grid-template-columns: 22rem minmax(0, 1fr); padding: 1.6rem 0; } & .bb-filosofia-lista li > h3 { font-size: 2.2rem; } }`),

  formato("servicos", "blocos", `
& .bb-servicos-lista { grid-template-columns: 1fr 1fr; gap: .8rem; margin-inline: -.4rem; }
& .bb-servicos-lista li { display: flex; flex-direction: column; min-height: 0; padding-bottom: .9rem; border-radius: 0 0 var(--papel-r) var(--papel-r); }
& .bb-servico-linha { display: flex; flex-direction: column; }
& .bb-preco, & .bb-preco[data-bb-partes] { order: -1; min-height: 5.6rem; border-right: 0; border-bottom: 2px dotted #b5ac94; }
& h3 { padding: .8rem .8rem 0; font-size: clamp(1.25rem, 5.2vw, 1.8rem); overflow-wrap: anywhere; }
& .bb-servico-texto { padding: .3rem .8rem 0; font-size: .95rem; }
@media (min-width: 64rem) { & .bb-caixa { grid-template-columns: minmax(0, 1fr); } & .bb-quadro { grid-area: auto; height: 20rem; min-height: 0; } & .bb-servicos-lista { grid-area: auto; grid-template-columns: repeat(3, 1fr); gap: 1.4rem; margin: 0; } }`),
  formato("servicos", "folhas", `
& .bb-servicos-lista li:not(:has(.bb-servico-texto)) { min-height: 6.2rem; }
& .bb-servicos-lista li:not(:has(.bb-servico-texto)) h3 { grid-row: 1 / 3; align-self: center; padding-block: .4rem; }`),
  formato("servicos", "tabela", `
& .bb-servicos-lista { gap: 0; padding: .7rem 1rem .4rem; background: var(--papel); color: var(--tinta); box-shadow: ${RESMA}; border-radius: 0 0 var(--papel-r) var(--papel-r); }
& .bb-servicos-lista { position: relative; margin-top: 2rem; }
& .bb-servicos-lista::before { ${REGUA} }
& .bb-servicos-lista li { display: block; min-height: 0; padding: .85rem 0; background: none; box-shadow: none; }
& .bb-servicos-lista li + li { border-top: 1px solid var(--fio); }
& .bb-servico-linha { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
& h3 { min-width: 0; padding: 0; font-size: 1.35rem; }
& .bb-preco, & .bb-preco[data-bb-partes] { flex: none; display: block; padding: 0; border: 0; font-size: 1.3rem; white-space: nowrap; }
& .bb-preco[data-bb-partes]::before { display: none; }
& .bb-preco small:first-child, & .bb-preco small:last-child { color: inherit; font-size: .95rem; transform: none; }
& .bb-preco b { font-size: 1.7rem; letter-spacing: 0; }
& .bb-servico-texto { max-width: 32ch; padding: .2rem 0 0; font-size: 1rem; }
& .bb-quadro { height: 8.5rem; }
@media (min-width: 64rem) { & .bb-servicos-lista { grid-template-columns: minmax(0, 1fr); margin: 0; padding: 1.6rem 2.2rem; } & .bb-quadro { height: 100%; } }`),
  formato("servicos", "cartaz", `
& { background: var(--verde); color: #f3f0e2; }
& .bb-servicos-lista { gap: 0; }
& .bb-servicos-lista li { display: block; min-height: 0; padding: 1.1rem 0; background: none; color: inherit; box-shadow: none; }
& .bb-servicos-lista li + li { border-top: 1px solid rgb(243 240 226 / .4); }
& .bb-servico-linha { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: .2rem 1rem; }
& h3 { padding: 0; font-size: clamp(2.3rem, 11vw, 5rem); line-height: .95; }
& .bb-preco, & .bb-preco[data-bb-partes] { display: block; padding: 0; border: 0; color: inherit; font-size: 1.4rem; white-space: nowrap; }
& .bb-preco[data-bb-partes]::before { display: none; }
& .bb-preco small:first-child, & .bb-preco small:last-child { color: inherit; font-size: 1rem; transform: none; }
& .bb-preco b { font-size: 1.8rem; letter-spacing: 0; }
& .bb-servico-texto { max-width: 34ch; padding: .3rem 0 0; }
@media (min-width: 64rem) { & .bb-caixa { grid-template-columns: minmax(0, 1fr) 24rem; } & .bb-quadro { grid-area: 1 / 2 / 4 / 3; } & .bb-servicos-lista { grid-area: auto; grid-template-columns: minmax(0, 1fr); } }`),

  formato("equipe", "uma-grande", `
& .bb-equipe-lista { grid-template-columns: 1fr 1fr; gap: 1.6rem .9rem; }
& .bb-equipe-lista li { display: block; min-height: 0; }
& .bb-equipe-lista li:first-child { grid-column: 1 / -1; }
& .bb-equipe-lista .bb-quadro { height: clamp(13rem, 56vw, 26rem); }
& .bb-equipe-lista li:first-child .bb-quadro { height: clamp(17rem, 78vw, 32rem); }
& .bb-equipe-lista li:not(:first-child) h3 { font-size: 1.45rem; }
& .bb-equipe-lista li:not(:first-child) .bb-equipe-texto { padding: .3rem .8rem 1rem; }
@media (min-width: 64rem) { & .bb-equipe-lista { grid-template: 1fr 1fr / 1.5fr 1fr; gap: 2rem; } & .bb-equipe-lista li:first-child { grid-area: 1 / 1 / 3 / 2; } & .bb-equipe-lista li:first-child .bb-quadro { height: 40rem; } & .bb-equipe-lista li .bb-quadro { height: 13rem; } }`),
  formato("equipe", "largas", `
& .bb-equipe-lista { grid-template-columns: minmax(0, 1fr); gap: 2.2rem; margin-inline: calc(-1 * var(--goteira)); }
& .bb-equipe-lista li { display: block; min-height: 0; padding-top: 0; background: none; color: inherit; box-shadow: none; }
& .bb-equipe-lista li::before { inset-inline: 0; border-radius: 0; z-index: 1; }
& .bb-equipe-lista .bb-quadro { height: clamp(14rem, 62vw, 30rem); margin: 0; }
& .bb-equipe-texto { position: relative; width: fit-content; max-width: 84%; margin: -2.6rem 0 0 var(--goteira); padding: 1rem 1.2rem; background: var(--papel); color: var(--tinta); border-radius: var(--papel-r); }
& .bb-equipe-lista li:nth-child(even) .bb-equipe-texto { margin-left: auto; margin-right: var(--goteira); }
@media (min-width: 64rem) { & .bb-equipe-lista { margin-inline: 0; } & .bb-equipe-lista .bb-quadro { height: 28rem; } & h3 { font-size: 3rem; } }`),
  formato("equipe", "lista", `
& .bb-equipe-lista { grid-template-columns: minmax(0, 1fr); gap: 0; padding: .4rem 1rem; background: var(--papel); color: var(--tinta); box-shadow: ${RESMA}; border-radius: 0 0 var(--papel-r) var(--papel-r); position: relative; }
& .bb-equipe-lista::before { ${REGUA} }
& .bb-equipe-lista li { grid-template: none; grid-template-columns: 6.4rem minmax(0, 1fr); min-height: 0; padding: 1rem 0; background: none; box-shadow: none; }
& .bb-equipe-lista li + li { border-top: 1px solid var(--fio); }
& .bb-equipe-lista li::before { display: none; }
& .bb-equipe-lista li:nth-child(even) .bb-quadro { order: 0; }
& .bb-quadro { height: 6.4rem; margin: 0; border-radius: var(--foto-r); }
& .bb-equipe-texto { padding: 0 0 0 1rem; align-self: center; }
& h3 { font-size: 1.6rem; }
@media (min-width: 64rem) { & .bb-equipe-lista { padding: 1rem 2.5rem; } & .bb-equipe-lista li { grid-template-columns: 11rem minmax(0, 1fr); } & .bb-quadro { height: 9rem; } }`),

  formato("ritual", "bloco", `
& { padding-block: var(--d-sec-y); background: var(--vermelho); color: #fff; }
& .bb-caixa { padding: 0; background: none; color: inherit; text-align: left; -webkit-mask: none; mask: none; }
& .bb-ritual-frase { font-size: clamp(2.8rem, 13vw, 6.4rem); line-height: .96; }`),
  formato("ritual", "discreto", `
& { padding-block: var(--d-sec-y); }
& .bb-caixa { padding: 0; background: none; color: inherit; text-align: left; -webkit-mask: none; mask: none; }
& .bb-ritual-frase { max-width: 20ch; padding-top: 1.2rem; border-top: .5rem solid var(--vermelho); font-size: clamp(1.8rem, 7.6vw, 3rem); line-height: 1.08; }`),

  formato("depoimentos", "um-grande", `
& li { padding: 1.4rem 0; background: none; color: inherit; }
& li + li { border-top: 2px solid currentColor; }
& li:first-child { position: relative; padding: 2rem 1.4rem 1.6rem; background: var(--papel); color: var(--tinta); box-shadow: ${RESMA}; }
& li:first-child::before { ${REGUA} }
& li:first-child blockquote { font-family: var(--d-display); font-size: clamp(1.9rem, 8vw, 3.6rem); font-weight: 400; line-height: 1.05; }`),
  formato("depoimentos", "bloco", `
& { background: var(--verde); color: #f3f0e2; }
& li { padding: 0; background: none; color: inherit; }
& li + li { padding-top: 1.4rem; border-top: 1px solid rgb(243 240 226 / .4); }
& blockquote { font-family: var(--d-display); font-size: clamp(1.6rem, 6.8vw, 2.6rem); font-weight: 400; line-height: 1.12; }`),

  formato("agendamento", "horarios-antes", `
& { background: none; color: inherit; }
& .bb-caixa { display: flex; flex-direction: column; }
& .bb-passos-lista { order: 3; gap: 1rem; margin: 2.2rem 0 0; }
& .bb-passos-lista li { grid-template-columns: 2.8rem minmax(0, 1fr); align-items: start; }
& .bb-passo-numero { height: 2.6rem; border-color: currentColor; font-size: 1.4rem; }
& h3 { font-size: 1.35rem; }
& .bb-botao { align-self: flex-start; }
& .agv { margin-top: 1.4rem; }
& .bb-titulo + .bb-passos-lista + .bb-botao { margin-top: 1.4rem; }`),
  formato("agendamento", "cartoes", `
& { background: none; color: inherit; }
& .bb-passos-lista { gap: 1.1rem; }
& .bb-passos-lista li { grid-template-columns: 5.4rem minmax(0, 1fr); align-items: stretch; gap: 0; background: var(--papel); color: var(--tinta); box-shadow: 0 2px 0 #e2dac4, 0 4px 0 #fffdf6, 0 .6rem .9rem rgb(15 61 54 / .3); }
& .bb-passo-numero, & .bb-passos-lista li:nth-child(2) .bb-passo-numero { height: auto; border: 0; border-right: 2px dotted #b5ac94; border-radius: 0; color: var(--vermelho); font-size: 3.4rem; transform: none; }
& .bb-passos-lista li > div { padding: 1.2rem 1.1rem; }
@media (min-width: 64rem) { & .bb-passos-lista { gap: 1.6rem; } }`),
  formato("agendamento", "bloco", `
& { background: var(--verde); color: #f3f0e2; }
& .bb-passo-numero { border-color: #f3f0e2; }
& .bb-passos-lista { gap: 1.2rem; }`),

  formato("contato", "foto-depois", `
& .bb-caixa { width: min(100% - 2 * var(--goteira), 76rem); max-width: none; padding: 0; background: none; color: inherit; text-align: left; box-shadow: none; }
& .bb-caixa::before, & .bb-caixa::after { display: none; }
& .bb-titulo { padding-top: 0; color: inherit; }
& .bb-dados { grid-template-columns: minmax(0, 1fr); border-top: 2px solid currentColor; }
& .bb-dados > div, & .bb-dados > div:is(:nth-child(-n + 2), :last-child:nth-child(odd)) { grid-column: auto; padding: .8rem 0; border-color: currentColor; }
& .bb-acoes { justify-content: flex-start; }
& .bb-quadro { order: 1; height: clamp(15rem, 70vw, 30rem); margin: 2.4rem calc(-1 * var(--goteira)) 0; }
& .bb-rodape { margin-top: 0; }
@media (min-width: 64rem) { & .bb-caixa { display: grid; grid-template-columns: 1.2fr 1fr; gap: 4rem; } & .bb-quadro { height: 100%; min-height: 28rem; margin: 0; } & .bb-rodape { margin-top: 3rem; } }`),
  formato("contato", "linhas", `
& .bb-caixa { width: min(100% - 2 * var(--goteira), 60rem); max-width: none; padding: 1.8rem 1.1rem 1.6rem; text-align: left; }
& .bb-caixa::after { display: none; }
& .bb-quadro { order: 1; height: 8.5rem; margin-top: 1.4rem; }
& .bb-titulo { padding-top: 0; }
& .bb-dados { grid-template-columns: minmax(0, 1fr); }
& .bb-dados > div, & .bb-dados > div:is(:nth-child(-n + 2), :last-child:nth-child(odd)) { grid-column: auto; display: grid; grid-template-columns: 6.2rem minmax(0, 1fr); gap: 1rem; align-items: baseline; padding: .8rem 0; }
& .bb-acoes { justify-content: flex-start; }
@media (min-width: 64rem) { & .bb-caixa { padding: 3rem; } & .bb-dados > div, & .bb-dados > div:is(:nth-child(-n + 2), :last-child:nth-child(odd)) { grid-template-columns: 14rem minmax(0, 1fr); } & .bb-quadro { height: 14rem; } }`),
].join("\n");
