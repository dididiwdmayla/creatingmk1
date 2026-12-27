/**
 * `azulejo`: a sala revestida. Tudo é peça sobre uma malha com rejunte à
 * vista (vão de 4 px na cor da borda): o nome tem uma letra por peça, os
 * serviços formam um xadrez, os números ocupam a peça inteira.
 *
 * `--t` é o lado da peça do nome. A Rubik Mono One avança 0,85em por letra:
 * com corpo 0,84 da peça e o resto em `letter-spacing`, cada letra cai no
 * centro da sua. Movimento só dela: as peças são assentadas uma a uma.
 */
export const AZULEJO_CSS = `
.es :is(h1, h2, h3, h4) { text-transform: uppercase; line-height: 1.12; }
.es .es-titulo { max-width: 20ch; font-size: clamp(1.4rem, .95rem + 2.1vw, 2.75rem); line-height: 1.14; }
.es .es-cabeca { display: grid; gap: .9rem 3rem; margin-bottom: clamp(1.5rem, 3.5vw, 3rem); }
.es .es-lide { max-width: 46ch; font-size: clamp(1.1rem, 1rem + .4vw, 1.3rem); line-height: 1.45; color: var(--d-muted); }
.es .es-secao { border-top: 4px solid var(--d-border); }
.es .es-botao { border-radius: 0; padding: .9rem 1.5rem; font-weight: 700; }
.es .es-botao:hover { border-color: var(--d-text); background: var(--d-text); color: var(--d-bg-elev); }
.es .es-botao-linha { border-color: var(--d-accent); background: var(--d-bg-elev); color: var(--d-accent-texto, var(--d-accent)); }
.es .es-nav { border-bottom: 4px solid var(--d-border); background: var(--d-bg-elev); }
.es .es-nav-nome { font-family: var(--d-display); font-size: .95rem; text-transform: uppercase; }
.es .es-nav-links a { font-weight: 600; }
/* Conjunto de peças: o rejunte é o vão. */
.es :is(.es-servicos-lista, .es-etapas, .es-credenciais-lista, .es-materiais, .es-fatos, .es-faixas, .es-fatores, .es-galeria-lista, .es-equipe-lista, .es-duvidas-lista, .es-dados) { display: grid; gap: 4px; padding: 4px; background: var(--d-border); }

/* Hero: a parede. */
.es .es-hero { --fila: 6; --parede: min(100vw - 2 * var(--es-gutter), 80rem); --t: calc(var(--parede) / max(var(--fila), var(--es-palavra)) * min(1, var(--d-hero-escala))); background: var(--d-bg-alt); }
.es .es-hero:has([data-es-porte="curto"]) { --fila: 4; }
.es .es-hero:has([data-es-porte="longo"]) { --fila: 9; }
.es .es-hero-grade { display: grid; gap: 1.25rem; padding-block: 1.25rem 1.75rem; }
.es .es-hero-nome { width: 100%; box-shadow: 3px 3px 0 var(--d-border), 3px 0 0 var(--d-border); font-size: calc(var(--t) * .84); line-height: 1; letter-spacing: calc(var(--t) * .286); background: linear-gradient(var(--d-border) 3px, transparent 3px) 0 0 / var(--t) var(--t), linear-gradient(90deg, var(--d-border) 3px, transparent 3px) 0 0 / var(--t) var(--t), var(--d-bg); padding-bottom: var(--t); }
.es .es-hero-nome > span { font-size: inherit; }
.es .es-palavra { display: inline-block; width: calc(var(--n) * var(--t)); height: var(--t); line-height: calc(var(--t) * 1.02); text-indent: calc(var(--t) * .143); vertical-align: top; white-space: nowrap; background: linear-gradient(var(--d-border) 3px, transparent 3px) 0 0 / var(--t) var(--t), linear-gradient(90deg, var(--d-border) 3px, transparent 3px) 0 0 / var(--t) var(--t), linear-gradient(160deg, rgb(255 255 255 / .22), transparent 45%) 0 0 / var(--t) var(--t), var(--d-accent); color: var(--d-accent-ink); }
@keyframes es-assenta { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
@media (prefers-reduced-motion: no-preference) { .es:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .es-palavra { animation: es-assenta calc(var(--n) * var(--passo)) calc(.1s + var(--a) * var(--passo)) steps(var(--n)) backwards; } }
.es .es-hero-texto { display: grid; justify-items: start; min-width: 0; }
.es .es-hero-rotulo { margin-top: 1.25rem; font-size: 1.1rem; font-weight: 700; }
.es :is(.es-hero-slogan, .es-hero-apoio) { max-width: 26ch; margin-top: .35rem; font-size: clamp(1.45rem, 1.2rem + 1.2vw, 2.2rem); font-weight: 700; line-height: 1.12; letter-spacing: -.02em; }
.es .es-hero-p { max-width: 42ch; margin-top: .75rem; font-size: 1.1rem; color: var(--d-muted); }
.es .es-hero-acao { gap: 4px; margin-top: 1.25rem; }
.es .es-hero-cidade { margin-top: 1rem; font-weight: 700; }
.es .es-hero .es-quadro { border: 4px solid var(--d-border); background: var(--d-accent-2); aspect-ratio: 16 / 9; }
.es .es-hero .es-quadro img { padding: 5%; }

/* Atendimento: quatro peças numeradas. */
.es .es-protocolo-corpo { display: grid; gap: 4px; background: var(--d-border); }
.es .es-protocolo .es-quadro { aspect-ratio: 16 / 7; margin: 4px 4px 0; background: var(--d-bg-elev); }
.es .es-protocolo .es-quadro img { padding: 3% 8%; }
.es .es-etapas { grid-template-columns: 1fr 1fr; }
.es .es-etapas li { padding: 1rem .9rem 1.15rem; background: var(--d-bg-elev); }
.es .es-etapas li:nth-child(4n + 1), .es .es-etapas li:nth-child(4n) { background: var(--d-bg-alt); }
.es .es-etapa-numero { display: block; font-family: var(--d-display); font-size: 4.5rem; line-height: 1; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-etapas h3 { margin-top: .75rem; font-family: var(--d-corpo); font-size: 1.15rem; font-weight: 700; text-transform: none; }
.es .es-etapas .es-item-texto { margin-top: .3rem; font-size: .95rem; line-height: 1.4; }

/* Serviços: xadrez. */
.es .es-servicos { background: var(--d-bg-alt); }
.es .es-familia + .es-familia { margin-top: 2rem; }
.es .es-familia-nome { margin-bottom: .75rem; font-size: 1.15rem; }
.es .es-servico { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
.es .es-servico-topo { display: flex; flex-direction: column; min-width: 0; padding: .9rem .8rem; background: var(--cor); color: var(--tinta); }
.es .es-servico:nth-child(even) .es-servico-topo { order: 2; }
.es .es-servico:nth-child(4n + 1) { --cor: var(--d-accent); --tinta: var(--d-accent-ink); }
.es .es-servico:nth-child(4n + 2) { --cor: var(--d-accent-2); --tinta: var(--d-text); }
.es .es-servico:nth-child(4n + 3) { --cor: var(--d-text); --tinta: var(--d-bg-elev); }
.es .es-servico:nth-child(4n) { --cor: var(--d-accent-3); --tinta: var(--d-text); }
.es .es-servico-numero { font-family: var(--d-display); font-size: 2.6rem; line-height: 1; }
.es .es-servico-topo :is(h3, h4) { margin-top: auto; padding-top: 1.5rem; font-size: clamp(.86rem, 3.7vw, 1.05rem); line-height: 1.25; }
.es .es-preco { margin-top: .5rem; font-size: 1.05rem; font-weight: 700; line-height: 1.25; }
.es .es-servico-corpo { min-width: 0; padding: .9rem .8rem; background: var(--d-bg-elev); font-size: .92rem; line-height: 1.38; }
.es .es-descricao { display: grid; gap: .45rem; }
.es .es-chips { display: block; margin-top: .6rem; color: var(--d-muted); }
.es .es-chips li { display: inline; }
.es .es-chips li:not(:last-child)::after { content: ", "; }
.es .es-servicos .es-botao { margin-top: 1.25rem; }

/* Higiene: a barra de acabamento. */
.es .es-credenciais { background: var(--d-text); color: var(--d-bg-elev); }
.es .es-credenciais-lista li { padding: 1rem .95rem; background: var(--d-bg-elev); color: var(--d-text); box-shadow: inset .5rem 0 0 var(--cor, var(--d-accent-2)); padding-left: 1.4rem; }
.es .es-credenciais-lista li:nth-child(even) { --cor: var(--d-accent-3); }
.es .es-credenciais .es-item-sub { display: none; }
.es .es-credenciais h3 { font-family: var(--d-corpo); font-size: 1.2rem; font-weight: 700; text-transform: none; }
.es .es-credenciais .es-item-texto { margin-top: .2rem; }

/* Unhas: duas peças grandes e a régua de fatos. */
.es .es-materiais { grid-template-columns: 1fr 1fr; }
.es .es-materiais li { display: grid; grid-template-rows: auto 1fr; min-width: 0; background: var(--d-bg-elev); }
.es .es-materiais .es-quadro { aspect-ratio: 1; background: var(--d-accent-3); }
.es .es-materiais li:last-child .es-quadro { background: var(--d-accent); }
.es .es-materiais img { padding: 12%; }
.es .es-materiais li > div:last-child { padding: .9rem; }
.es .es-materiais h3 { font-size: clamp(.95rem, .7rem + 1.1vw, 1.5rem); }
.es .es-materiais .es-item-texto { margin-top: .4rem; font-size: .97rem; line-height: 1.4; }
.es .es-fatos { grid-template-columns: repeat(3, 1fr); padding-top: 0; }
.es .es-fatos li { min-width: 0; padding: .7rem .6rem; background: var(--d-bg-alt); }
.es .es-fatos h3 { font-family: var(--d-corpo); font-size: .92rem; font-weight: 400; text-transform: none; }
.es .es-fatos .es-item-texto { font-size: 1.02rem; font-weight: 700; line-height: 1.2; }

/* Preços: duas peças de cor. */
.es .es-precos { background: var(--d-bg-alt); }
.es .es-faixas div { display: grid; gap: .5rem; padding: 1.1rem; background: var(--d-accent-2); }
.es .es-faixas div:nth-child(even) { background: var(--d-accent-3); }
.es .es-faixas dt { font-family: var(--d-display); font-size: clamp(1.15rem, .9rem + 1.3vw, 1.9rem); line-height: 1.1; text-transform: uppercase; }
.es .es-faixas dd { font-size: 1.25rem; font-weight: 700; }
.es .es-fatores { padding-top: 0; }
.es .es-fatores li { padding: .9rem 1.1rem; background: var(--d-bg-elev); }
.es .es-fatores h3 { font-family: var(--d-corpo); font-size: 1.1rem; font-weight: 700; text-transform: none; }

/* Ferramentas: painel de seis peças. */
.es .es-galeria-lista { grid-template-columns: 1fr 1fr; }
.es .es-galeria-lista li { display: grid; grid-template-rows: auto 1fr; min-width: 0; background: var(--d-bg-elev); }
.es .es-galeria .es-quadro { aspect-ratio: 1; background: var(--cor); }
.es .es-galeria-lista li:nth-child(6n + 1) { --cor: var(--d-accent-2); }
.es .es-galeria-lista li:nth-child(6n + 2) { --cor: var(--d-bg-alt); }
.es .es-galeria-lista li:nth-child(6n + 3) { --cor: var(--d-accent); }
.es .es-galeria-lista li:nth-child(6n + 4) { --cor: var(--d-accent-3); }
.es .es-galeria-lista li:nth-child(6n + 5) { --cor: var(--d-accent-2); }
.es .es-galeria-lista li:nth-child(6n) { --cor: var(--d-bg-alt); }
.es .es-galeria img { padding: 11%; }
.es .es-galeria-lista li > div:last-child { padding: .6rem .75rem .75rem; }
.es .es-galeria h3 { font-family: var(--d-corpo); font-size: 1.05rem; font-weight: 700; text-transform: none; }
.es .es-galeria .es-item-texto { font-size: .92rem; line-height: 1.3; color: var(--d-muted); }

.es .es-duvidas { background: var(--d-bg-alt); }
.es .es-duvidas details { background: var(--d-bg-elev); }
.es .es-duvidas summary { display: grid; grid-template-columns: minmax(0, 1fr) 3.5rem; align-items: stretch; min-height: 3.5rem; }
.es .es-duvidas h3 { align-self: center; padding: .75rem 1rem; font-family: var(--d-corpo); font-size: 1.08rem; font-weight: 700; line-height: 1.25; text-transform: none; }
.es .es-duvida-sinal { border-left: 4px solid var(--d-border); background: var(--d-accent-2); }
.es details[open] .es-duvida-sinal { background: var(--d-accent); }
.es .es-duvidas details > p { max-width: 64ch; padding: .25rem 1rem 1.1rem; }

.es .es-equipe-lista { grid-template-columns: 1fr 1fr; }
.es .es-equipe-lista li { display: grid; grid-template-rows: auto 1fr; min-width: 0; background: var(--d-bg-elev); }
.es .es-equipe .es-quadro { aspect-ratio: 1; background: var(--d-accent-2); }
.es .es-equipe li:nth-child(even) .es-quadro { background: var(--d-accent-3); }
.es .es-equipe .es-quadro img { padding: 10%; }
.es .es-equipe-lista li > div:last-child { padding: .9rem; }
.es .es-equipe h3 { margin-top: .15rem; font-size: clamp(.86rem, .6rem + 1.3vw, 1.5rem); }
.es .es-equipe .es-item-texto { margin-top: .4rem; font-size: .97rem; line-height: 1.4; }

.es .es-contato { padding-bottom: 0; background: var(--d-accent); color: var(--d-accent-ink); }
.es .es-contato .es-lide { color: inherit; }
.es .es-contato-grade { display: grid; gap: 2rem; padding-bottom: var(--d-sec-y); }
.es .es-contato .es-cabeca { margin-bottom: 1.5rem; }
.es .es-contato .es-botao { border-color: var(--d-accent-2); background: var(--d-accent-2); color: var(--d-text); }
.es .es-contato .es-botao:hover { border-color: var(--d-bg-elev); background: var(--d-bg-elev); }
.es .es-contato a:focus-visible { outline-color: var(--d-accent-2); }
.es .es-dados { align-content: start; }
.es .es-dados > div { padding: .8rem 1rem; background: var(--d-bg-elev); color: var(--d-text); }
.es .es-dados dt { color: var(--d-muted); }
.es .es-dados dd { font-size: 1.15rem; font-weight: 700; line-height: 1.35; }
.es .es-rodape { padding-block: 1.5rem; border-top: 4px solid var(--d-border); background: var(--d-text); color: var(--d-bg-elev); }
.es .es-rodape-nome { font-family: var(--d-display); font-size: 1.1rem; line-height: 1.2; text-transform: uppercase; }
.es .es-rodape p + p { margin-top: .4rem; }

/* No celular a foto é mais uma peça da parede, logo abaixo do nome. */
@media (max-width: 63.99rem) {
  .es .es-hero-grade { gap: 0; }
  .es .es-hero-texto { display: contents; }
  .es .es-hero-nome { order: -2; }
  .es .es-hero-figura { order: -1; width: calc(100% + 3px); margin-top: calc(var(--t) * -1); }
  .es .es-hero .es-quadro { border-width: 3px; aspect-ratio: 2 / 1; }
  .es .es-hero-acao { display: grid; width: 100%; }
  .es .es-hero-acao .es-botao { width: 100%; }
  .es .es-hero-acao .es-botao:not(.es-botao-linha) { border-color: var(--d-text); background: var(--d-text); }
}
@media (min-width: 40rem) {
  .es .es-credenciais-lista { grid-template-columns: 1fr 1fr; }
  .es .es-galeria-lista { grid-template-columns: repeat(3, 1fr); }
  .es .es-faixas { grid-template-columns: 1fr 1fr; }
  .es .es-fatores { grid-template-columns: repeat(3, 1fr); }
  .es .es-servico-topo { padding: 1.1rem; }
  .es .es-servico-corpo { padding: 1.1rem; font-size: 1rem; }
}
@media (min-width: 64rem) {
  .es .es-hero { --fila: 10; }
  .es .es-hero:has([data-es-porte="curto"]) { --fila: 7; }
  .es .es-hero:has([data-es-porte="longo"]) { --fila: 18; }
  /* A foto acompanha o texto por baixo da parede; a sobra vai para a última linha. */
  .es .es-hero-grade { grid-template: auto repeat(6, auto) 1fr / minmax(0, 1fr) 44%; gap: 0 2rem; justify-items: start; }
  .es .es-hero-texto { display: contents; }
  .es .es-hero-nome { grid-column: 1 / -1; }
  .es .es-hero-texto > :not(h1) { grid-column: 1; }
  .es .es-hero-figura { grid-area: 2 / 2 / -1 / 3; width: 100%; margin-top: 1.25rem; }
  .es .es-hero .es-quadro { aspect-ratio: 16 / 8; }
  .es .es-cabeca { grid-template-columns: 3fr 2fr; align-items: end; }
  .es .es-protocolo .es-quadro { aspect-ratio: 16 / 4; }
  .es .es-etapas { grid-template-columns: repeat(4, 1fr); }
  .es .es-etapas li { padding: 1.25rem; }
  .es .es-etapas li:nth-child(n) { background: var(--d-bg-elev); }
  .es .es-etapas li:nth-child(even) { background: var(--d-bg-alt); }
  .es .es-etapa-numero { font-size: 7rem; }
  .es .es-servicos-lista { grid-template-columns: 1fr 1fr; }
  .es .es-servico:nth-child(n) .es-servico-topo { order: 0; }
  .es .es-servico:nth-child(4n + 3) .es-servico-topo, .es .es-servico:nth-child(4n) .es-servico-topo { order: 2; }
  /* Família ímpar: a última ocupa a fileira inteira, sem buraco na parede. */
  .es .es-servico:last-child:nth-child(odd) { grid-column: 1 / -1; grid-template-columns: calc((100% - 12px) / 4) 1fr; }
  .es .es-servico:last-child:nth-child(odd) .es-servico-topo { order: 0; }
  .es .es-servico:last-child:nth-child(odd) .es-servico-corpo > * { max-width: 60ch; }
  .es .es-servico-topo :is(h3, h4) { font-size: 1.15rem; }
  .es .es-credenciais-lista { grid-template-columns: repeat(4, 1fr); }
  .es .es-materiais .es-quadro { aspect-ratio: 5 / 3; }
  .es .es-materiais img { padding: 4%; }
  .es .es-fatos li { padding: 1rem 1.1rem; }
  .es .es-galeria-lista { grid-template-columns: repeat(6, 1fr); }
  .es .es-duvidas-grade, .es .es-equipe .es-caixa { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 4rem; align-items: start; }
  .es :is(.es-duvidas, .es-equipe, .es-contato) .es-cabeca { grid-template-columns: 1fr; }
  .es .es-contato-grade { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 4rem; }
}
`;
