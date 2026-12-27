/**
 * `toalha`: a toalha pendurada ao lado da maca, com o nome bordado, e a
 * pilha dobrada embaixo. Tudo no eixo, com respiro; separador de seção é a
 * barra tecida (três listras), nunca um fio. Título em Federo.
 *
 * A toalha branca usa `--d-text` como tecido e `--d-bg` como linha.
 * Movimento só dela: a toalha desenrola do varão e assenta com um balanço.
 */
const FELPA = "radial-gradient(rgb(20 51 77 / .055) 1px, transparent 1.4px) 0 0 / 5px 5px";
const BARRA =
  "linear-gradient(var(--d-accent) 0 .45rem, transparent 0 .75rem, var(--d-accent-2) 0 .95rem, transparent 0 1.25rem, var(--d-accent) 0 1.7rem)";

export const TOALHA_CSS = `
.es { text-align: center; }
.es :is(h1, h2, h3, h4) { line-height: 1.12; }
.es .es-titulo { font-size: clamp(2.1rem, 1.6rem + 2.4vw, 3.6rem); line-height: 1.08; }
.es .es-cabeca { display: grid; justify-items: center; gap: .9rem; max-width: 44rem; margin: 0 auto clamp(2rem, 4.5vw, 3.75rem); }
.es .es-lide { max-width: 42ch; font-size: clamp(1.08rem, 1rem + .35vw, 1.25rem); color: var(--d-muted); }
.es .es-secao { position: relative; }
.es .es-botao { border-radius: 99px; padding-inline: 1.9rem; }
.es .es-botao:hover { border-color: var(--d-text); background: var(--d-text); }
.es .es-botao-linha { background: transparent; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-nav-nome { font-family: var(--d-display); font-size: 1.25rem; }
.es .es-nav-menu nav { text-align: left; }

/* Hero: varão, toalha e a figura no chão. */
.es .es-hero { background: linear-gradient(var(--d-bg-alt), var(--d-bg)); }
.es .es-hero-grade { position: relative; padding-block: 2rem 2.75rem; }
.es .es-hero-grade::before { position: absolute; z-index: 2; top: 1.6rem; left: 50%; width: 100vw; height: .8rem; margin-left: -50vw; background: linear-gradient(var(--d-accent-3), color-mix(in srgb, var(--d-accent-3) 55%, var(--d-bg))); content: ""; }
.es .es-hero-texto { position: relative; display: grid; justify-items: center; align-content: start; width: min(100%, 38rem); margin-inline: auto; padding: 3.25rem 1.25rem 5.75rem; background: ${BARRA} 0 calc(100% - 1.9rem) / 100% 1.7rem no-repeat, linear-gradient(90deg, rgb(20 51 77 / .14), transparent 7% 30%, rgb(20 51 77 / .07) 36%, transparent 43% 64%, rgb(20 51 77 / .07) 70%, transparent 77% 93%, rgb(20 51 77 / .14)), ${FELPA}, var(--d-text); color: var(--d-bg); box-shadow: 0 1.5rem 2.5rem rgb(0 0 0 / .28); }
.es .es-hero-texto::after { position: absolute; top: 100%; right: 0; left: 0; height: .8rem; background: repeating-linear-gradient(90deg, var(--d-text) 0 3px, transparent 3px 7px); content: ""; }
@keyframes es-desenrola { 0% { clip-path: inset(0 -3rem 100% -3rem); transform: none; } 60% { clip-path: inset(0 -3rem -4rem -3rem); transform: perspective(60rem) rotateX(-7deg); } 80% { transform: perspective(60rem) rotateX(3.5deg); } 100% { clip-path: inset(0 -3rem -4rem -3rem); transform: none; } }
@media (prefers-reduced-motion: no-preference) { .es:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .es-hero-texto { transform-origin: 50% 0; animation: es-desenrola 1.5s .1s cubic-bezier(.35, 0, .25, 1) backwards; } }
.es .es-hero-nome { font-size: calc(min(clamp(3.1rem, 14.5vw, 6.5rem) * var(--porte), (min(100vw - 5rem, 35.5rem)) / (var(--es-palavra) * .56)) * var(--d-hero-escala)); line-height: 1; text-wrap: balance; }
.es .es-hero-rotulo { margin-top: 1rem; font-size: 1.05rem; font-weight: 600; }
.es :is(.es-hero-slogan, .es-hero-apoio) { max-width: 14ch; margin-top: 1.1rem; font-family: var(--d-display); font-size: clamp(1.4rem, 1.25rem + .8vw, 1.9rem); line-height: 1.2; }
.es .es-hero-p { max-width: 36ch; margin-top: .75rem; text-wrap: pretty; }
.es .es-hero-acao { justify-content: center; margin-top: 1.4rem; }
.es .es-hero .es-botao { border-color: var(--d-bg); background: var(--d-bg); color: var(--d-text); }
.es .es-hero .es-botao-linha { background: transparent; color: var(--d-bg); }
.es .es-hero a:focus-visible { outline-color: var(--d-bg); }
.es .es-hero-cidade { margin-top: 1.1rem; font-weight: 600; }
.es .es-hero-figura { width: min(100%, 26rem); margin: 2.5rem auto 0; }
.es .es-hero .es-quadro { aspect-ratio: 16 / 8; }
.es .es-hero-figura::after { display: block; height: 3.4rem; border-radius: 1.7rem .6rem .6rem 1.7rem; background: linear-gradient(transparent 48%, rgb(0 0 0 / .22) 50%, transparent 54%), linear-gradient(90deg, transparent 72%, var(--d-accent) 72% 75%, transparent 75% 77%, var(--d-accent) 77% 78%, transparent 78%), var(--d-accent-2); box-shadow: 0 1rem 1.75rem rgb(0 0 0 / .25); content: ""; }
.es .es-hero .es-quadro[data-es-foto] { border-radius: var(--d-radius); }

/* Quem atende: uniformes no varão. */
.es .es-equipe-lista { position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; max-width: 46rem; margin-inline: auto; }
.es .es-equipe-lista::before { position: absolute; top: 0; right: 0; left: 0; height: .5rem; border-radius: 99px; background: var(--d-accent-3); content: ""; }
.es .es-equipe .es-quadro { aspect-ratio: 4 / 5; }
.es .es-equipe .es-quadro img { object-position: 50% 0; }
.es .es-equipe .es-quadro[data-es-foto] { margin-top: 1.5rem; border-radius: var(--d-radius); }
.es .es-equipe .es-item-sub { margin-top: 1rem; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-equipe h3 { font-size: clamp(1.5rem, 1.1rem + 1.8vw, 2.3rem); }
.es .es-equipe .es-item-texto { margin-top: .4rem; font-size: .98rem; color: var(--d-muted); }

/* Serviços: a pilha dobrada. A dobra fica à esquerda. */
.es .es-servicos { background: var(--d-bg-alt); }
.es .es-servicos .es-caixa { max-width: 62rem; }
.es .es-familia + .es-familia { margin-top: 3rem; }
.es .es-familia-nome { margin-bottom: 1rem; font-size: 1.7rem; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-servicos-lista { filter: drop-shadow(0 1.25rem 1.5rem rgb(0 0 0 / .25)); }
.es .es-servico { position: relative; padding: 1.35rem 1.15rem 1.6rem 2.1rem; border-radius: 2.6rem .7rem .7rem 2.6rem; background: linear-gradient(90deg, rgb(0 0 0 / .2), transparent 1.4rem), radial-gradient(rgb(20 51 77 / .06) 1px, transparent 1.4px) 0 0 / 5px 5px, var(--tecido); color: var(--linha); text-align: left; }
.es .es-servico + .es-servico { margin-top: 3px; }
.es .es-servico::before { position: absolute; inset: auto .2rem 0 1.5rem; height: 1px; background: rgb(0 0 0 / .22); content: ""; }
.es .es-servico:nth-child(even) { margin-inline: .5rem 0; }
.es .es-servico:nth-child(3n) { margin-inline: .2rem .45rem; }
.es .es-servico:nth-child(4n + 1) { --tecido: var(--d-text); --linha: var(--d-bg); }
.es .es-servico:nth-child(4n + 2) { --tecido: var(--d-accent-2); --linha: var(--d-bg); }
.es .es-servico:nth-child(4n + 3) { --tecido: var(--d-accent); --linha: var(--d-accent-ink); }
.es .es-servico:nth-child(4n) { --tecido: var(--d-accent-3); --linha: var(--d-bg); }
.es .es-servico-numero { display: none; }
.es .es-servico-topo { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: .15rem 1.5rem; }
.es .es-servico-topo :is(h3, h4) { font-size: 1.55rem; }
.es .es-preco { font-weight: 600; }
.es .es-servico-corpo { margin-top: .6rem; font-size: .97rem; line-height: 1.45; }
.es .es-descricao { display: grid; gap: .3rem; }
.es .es-chips { gap: .1rem .45rem; margin-top: .55rem; font-weight: 600; }
.es .es-chips li:not(:last-child)::after { content: " ·"; }
.es .es-servicos .es-botao { margin-top: 2.25rem; }

/* Atendimento: ponto a ponto, pespontado no eixo. */
.es .es-protocolo .es-quadro { width: min(100%, 34rem); aspect-ratio: 16 / 8; margin: 0 auto; }
.es .es-etapas { display: grid; }
.es .es-etapas li { max-width: 32rem; margin-inline: auto; }
.es .es-etapas li::before { display: block; width: 0; height: 2.5rem; margin: 0 auto .75rem; border-left: 2px dashed var(--d-accent); content: ""; }
.es .es-etapa-numero { display: none; }
.es .es-etapas h3 { font-size: 1.7rem; }
.es .es-etapas .es-item-texto { margin: .3rem auto 1rem; color: var(--d-muted); text-wrap: pretty; }

/* Mãos: duas bandejas. */
.es .es-unhas { background: var(--d-bg-elev); }
.es .es-materiais { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; max-width: 54rem; margin-inline: auto; }
.es .es-materiais .es-quadro { aspect-ratio: 1; border-radius: var(--d-radius); background: ${FELPA}, var(--d-text); }
.es .es-materiais li:last-child .es-quadro { background: ${FELPA}, var(--d-accent-2); }
.es .es-materiais img { padding: 13%; }
.es .es-materiais h3 { margin-top: 1rem; font-size: clamp(1.4rem, 1.1rem + 1.2vw, 2rem); }
.es .es-materiais .es-item-texto { margin-top: .3rem; color: var(--d-muted); }
.es .es-fatos { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; max-width: 44rem; margin: 2.25rem auto 0; }
.es .es-fatos h3 { font-family: var(--d-corpo); font-size: .95rem; color: var(--d-muted); }
.es .es-fatos .es-item-texto { margin-top: .15rem; font-family: var(--d-display); font-size: 1.3rem; line-height: 1.2; }

/* Cuidados: a barra tecida entre as frases. */
.es .es-credenciais-lista { max-width: 44rem; margin-inline: auto; }
.es .es-credenciais-lista li { padding-block: 1.35rem; background: linear-gradient(90deg, transparent, var(--d-accent) 20% 80%, transparent) 50% 0 / 100% 3px no-repeat, linear-gradient(90deg, transparent, var(--d-accent-2) 20% 80%, transparent) 50% 6px / 100% 1px no-repeat; }
.es .es-credenciais .es-item-sub { display: none; }
.es .es-credenciais h3 { font-size: clamp(1.5rem, 1.25rem + 1vw, 2rem); }
.es .es-credenciais .es-item-texto { margin-top: .25rem; color: var(--d-muted); }

/* Prateleira: os produtos em pé sobre a tábua. */
.es .es-galeria { background: var(--d-bg-alt); }
.es .es-galeria-lista { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); row-gap: 2rem; }
.es .es-galeria .es-quadro { aspect-ratio: 4 / 5; border-bottom: .55rem solid var(--d-accent-3); }
.es .es-galeria .es-quadro img { padding: 6% 10% 0; object-position: 50% 100%; }
.es .es-galeria-lista li > div:last-child { padding: .7rem .35rem 0; }
.es .es-galeria h3 { font-size: 1.1rem; }
.es .es-galeria .es-item-texto { margin-top: .2rem; font-size: .87rem; line-height: 1.3; color: var(--d-muted); }

/* Preços: etiquetas costuradas. */
.es .es-faixas { display: grid; gap: 1rem; max-width: 48rem; margin-inline: auto; }
.es .es-faixas div { padding: 1.25rem; border-radius: var(--d-radius); outline: 2px dashed color-mix(in srgb, var(--d-bg) 55%, transparent); outline-offset: -.55rem; background: ${FELPA}, var(--d-text); color: var(--d-bg); }
.es .es-faixas dt { font-family: var(--d-display); font-size: 1.8rem; line-height: 1.2; }
.es .es-faixas dd { font-weight: 600; }
.es .es-fatores { display: grid; gap: 1.4rem 2.5rem; margin-top: 2.25rem; }
.es .es-fatores h3 { font-size: 1.35rem; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-fatores .es-item-texto { color: var(--d-muted); }

.es .es-duvidas { background: var(--d-bg-elev); }
.es .es-duvidas-lista { display: grid; max-width: 42rem; margin-inline: auto; }
.es .es-duvidas details { padding-block: .35rem; }
.es .es-duvidas summary { display: grid; justify-items: center; gap: .35rem; min-height: 3.25rem; align-content: center; }
.es .es-duvidas h3 { font-size: 1.35rem; line-height: 1.2; text-wrap: balance; }
.es .es-duvida-sinal { width: 2.5rem; height: 2px; background: var(--d-accent); transition: width .25s; }
.es details[open] .es-duvida-sinal { width: 7rem; }
.es .es-duvidas details > p { max-width: 52ch; margin: .5rem auto 1rem; color: var(--d-muted); }

/* Contato: a mesma toalha, agora estendida. */
.es .es-contato { padding-block: calc(var(--d-sec-y) + .5rem) 0; background: ${BARRA} 0 1.2rem / 100% 1.7rem no-repeat, ${FELPA}, var(--d-text); color: var(--d-bg); }
.es .es-contato .es-lide { color: inherit; }
.es .es-contato .es-cabeca { margin-bottom: 1.75rem; }
.es .es-contato .es-botao { border-color: var(--d-bg); background: var(--d-bg); color: var(--d-text); }
.es .es-contato a:focus-visible { outline-color: var(--d-bg); }
.es .es-dados { display: grid; gap: 1.25rem 2.5rem; margin-top: 2.5rem; }
.es .es-dados dt { font-weight: 600; }
.es .es-dados dd { font-family: var(--d-display); font-size: 1.35rem; line-height: 1.3; }
.es .es-mapa { margin-inline: auto; font-family: var(--d-corpo); font-size: 1rem; }
.es .es-rodape { margin-top: var(--d-sec-y); padding-block: 2rem; background: var(--d-bg); color: var(--d-muted); font-size: .92rem; }
.es .es-rodape-nome { font-family: var(--d-display); font-size: 1.6rem; line-height: 1.2; color: var(--d-text); }
.es .es-rodape p + p { margin-top: .5rem; }

@media (min-width: 40rem) {
  .es .es-hero-texto { padding-inline: 2.5rem; }
  .es .es-servico { padding: 1.6rem 2rem 1.75rem 3.25rem; }
  .es .es-faixas { grid-template-columns: 1fr 1fr; }
  .es .es-fatores { grid-template-columns: repeat(3, 1fr); }
  .es .es-dados { display: flex; flex-wrap: wrap; justify-content: center; }
  .es .es-dados > div { max-width: 20rem; }
}
@media (min-width: 64rem) {
  .es .es-hero-grade { min-height: min(calc(100svh - 4rem), 56rem); }
  .es .es-hero { --pano: min(42rem, 50vw); --lado: calc((min(100vw - 2 * var(--es-gutter), 80rem) - var(--pano)) / 2 - 1.5rem); }
  .es .es-hero-texto { width: var(--pano); padding: 5rem 3rem 7rem; }
  .es .es-hero-nome { font-size: calc(min(clamp(5rem, 8.5vw, 7.5rem) * var(--porte), (var(--pano) - 6rem) / (var(--es-palavra) * .54)) * var(--d-hero-escala)); }
  .es .es-hero-figura { position: absolute; bottom: 2.5rem; left: 0; width: min(17rem, var(--lado)); margin: 0; }
  .es .es-hero-grade::after { position: absolute; z-index: 1; top: 2.2rem; right: 0; width: min(13rem, var(--lado)); height: 58%; background: ${BARRA} 0 calc(100% - 1.5rem) / 100% 1.7rem no-repeat, linear-gradient(90deg, rgb(20 51 77 / .2), transparent 14% 42%, rgb(20 51 77 / .1) 50%, transparent 58% 86%, rgb(20 51 77 / .2)), var(--d-accent-2); box-shadow: 0 1.5rem 2.5rem rgb(0 0 0 / .25); content: ""; }
  .es .es-servico-corpo { display: grid; grid-template-columns: minmax(0, 3fr) minmax(0, 1fr); gap: 2.5rem; }
  .es .es-chips { display: block; margin: 0; }
  .es .es-chips li::after { content: none !important; }
  .es .es-servico:nth-child(even) { margin-inline: 1.5rem 0; }
  .es .es-servico:nth-child(3n) { margin-inline: .5rem 1.25rem; }
  .es .es-etapas { grid-template-columns: repeat(4, 1fr); gap: 2rem; }
  .es .es-galeria-lista { grid-template-columns: repeat(6, minmax(0, 1fr)); }
}
`;
