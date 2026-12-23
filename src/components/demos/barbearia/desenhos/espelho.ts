/**
 * Espelho: o vidro embaçado pela toalha quente. O nome é escrito com o dedo,
 * e dentro da letra se vê a loja nítida (`background-clip: text` com a mesma
 * foto do hero). Serviços em frascos na prateleira, princípios num espelho de
 * três folhas, passos num cano de cobre e, no fim, o vidro já limpo.
 *
 * O vapor NÃO é vidro fosco de interface: é a foto borrada uma vez, parada,
 * sob uma camada quase opaca. A camada escura dentro da letra garante 4,5:1
 * com qualquer foto.
 *
 * Movimento só dele: as gotas escorrem do nome.
 */
const COBRE = "linear-gradient(#f3c4a0, #c47a4a 45%, #7d4223 70%, #d99566)";
const COBRE_DEITADO = "linear-gradient(90deg, #f3c4a0, #c47a4a 45%, #7d4223 75%, #d99566)";
/** Moldura de cobre contínua em qualquer curva (borda transparente sobre degradê). */
const MOLDURA = "linear-gradient(#12343f, #12343f) padding-box, linear-gradient(155deg, #f6cfae, #c47a4a 38%, #7d4223 68%, #d99566) border-box";
const PRATELEIRA = "linear-gradient(#f6f9f8, #cfdcdb 55%, #8fa6a8)";

export const ESPELHO_CSS = `
.be .be-titulo { font-size: clamp(2.7rem, 11.5vw, 4.8rem); line-height: .95; }
.be h3 { font-size: 1.95rem; line-height: 1; }
.be .be-lide, .be .be-sub { color: var(--d-muted); }
.be .be-botao { border-radius: 999px; }
.be .be-botao-linha { border-color: var(--d-accent-3); }
.be .be-secao .be-caixa > .be-botao { display: flex; width: fit-content; margin-inline: auto; }
.be .be-nav-nome { font-family: var(--d-display); font-weight: 400; font-size: 1.5rem; }

.be .be-hero { padding-block: .75rem 2.5rem; }
.be .be-hero-peca { position: relative; display: grid; height: clamp(24rem, 116vw, 31rem); border: .55rem solid transparent; border-radius: 50vw 50vw 1rem 1rem / 34vw 34vw 1rem 1rem; overflow: clip; background: ${MOLDURA}; box-shadow: 0 14px 26px #0006; }
.be .be-hero-peca > * { grid-area: 1 / 1; min-width: 0; min-height: 0; }
.be .be-hero .be-foto { height: 100%; }
.be .be-hero .be-foto img { filter: blur(7px); transform: scale(1.06); object-position: 50% 70%; }
.be .be-hero .be-foto::after { content: ""; position: absolute; inset: 0; background: radial-gradient(120% 60% at 50% 108%, #dfe9e8b8, #dfe9e800), radial-gradient(closest-side, #f2f7f6, #d3e0e0); opacity: .87; }
.be .be-nome { --be-l: var(--be-letra, .385); position: relative; display: grid; align-content: center; padding: 0 .6rem; text-align: center; line-height: .8; transform: rotate(-3deg) scaleY(1.32); font-size: calc(var(--d-hero-escala) * min(8.6rem, (min(100vw - 2 * var(--be-gutter), 34rem) - 2.6rem) / (var(--be-palavra) * var(--be-l)))); background: linear-gradient(rgb(7 28 36 / .74), rgb(7 28 36 / .74)), var(--be-loja, linear-gradient(#0b2a34, #0b2a34)) 50% 70% / cover; -webkit-background-clip: text; background-clip: text; color: transparent; }
.be .be-nome[data-be-porte="longo"] { transform: rotate(-3deg) scaleY(1.1); font-size: calc(var(--d-hero-escala) * min(5.4rem, (min(100vw - 2 * var(--be-gutter), 34rem) - 2.6rem) / (var(--be-palavra) * var(--be-l)))); }
.be .be-nome-texto { position: relative; display: block; -webkit-text-stroke: .018em #0d2f3a; }
.be .be-gotas { position: relative; display: inline-block; width: 0; height: 0; }
.be .be-gotas i { position: absolute; top: -.08em; left: -.2em; width: .055em; height: .5em; border-radius: 0 0 1em 1em; background: linear-gradient(#0d2f3a00, #0d2f3acc 30%, #0d2f3a); transform-origin: 50% 0; }
.be .be-gotas i::after { content: ""; position: absolute; left: 50%; bottom: -.04em; width: .1em; height: .13em; border-radius: 50% 50% 50% 50% / 60% 60% 40% 40%; background: #0d2f3a; transform: translateX(-50%); }
.be .be-gotas i:nth-child(2) { left: -.6em; height: .8em; }
.be .be-gotas i:nth-child(3) { left: -.42em; height: .32em; }
.be .be-nome[data-be-porte="curto"] { font-size: calc(var(--d-hero-escala) * min(13rem, (min(100vw - 2 * var(--be-gutter), 34rem) - 2.6rem) / (var(--be-palavra) * var(--be-l)))); }
@keyframes be-escorre { from { transform: scaleY(.05); } }
@media (prefers-reduced-motion: no-preference) { .be:not([data-d-anim="nenhuma"]) .be-gotas i { animation: be-escorre 3.2s .5s cubic-bezier(.5,.05,.4,1) backwards; } .be:not([data-d-anim="nenhuma"]) .be-gotas i:nth-child(2) { animation-duration: 4.6s; } .be:not([data-d-anim="nenhuma"]) .be-gotas i:nth-child(3) { animation-duration: 2.4s; animation-delay: 1.2s; } }
.be .be-hero-texto { position: relative; margin-inline: -.6rem; padding: 1.9rem .6rem 0; }
.be .be-hero-texto::before { content: ""; position: absolute; inset: 0 0 auto; height: .85rem; border-radius: .2rem; background: ${PRATELEIRA}; box-shadow: 0 7px 10px #0005; }
.be .be-hero-slogan, .be .be-hero-apoio { font-family: var(--d-display); font-size: clamp(2rem, 8.6vw, 3rem); line-height: .98; color: var(--be-realce); }
.be .be-hero-cidade { color: var(--d-muted); }

.be .be-agendamentoRapido { background: var(--d-bg-alt); }
.be .be-rapido { display: grid; grid-template-columns: 1fr; gap: 1.5rem; }
.be .be-rapido .be-foto { width: min(62vw, 17rem); aspect-ratio: 1; margin-left: auto; border-radius: 50%; border: .5rem solid transparent; background: ${MOLDURA}; overflow: visible; }
.be .be-rapido .be-foto img { border-radius: 50%; }
.be .be-rapido .be-foto::before { content: ""; position: absolute; right: calc(100% + .4rem); top: calc(50% - .4rem); width: 100vw; height: .8rem; background: ${COBRE}; }
.be .be-rapido .be-botao { margin-top: 1.25rem; }

.be .be-servicos-topo { display: grid; grid-template-columns: 1fr 8rem; gap: 1rem; align-items: center; }
.be .be-servicos .be-foto { height: 8rem; border-radius: 50%; border: .4rem solid transparent; background: ${MOLDURA}; }
.be .be-servicos .be-foto img { object-position: 78% 50%; }
.be .be-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 0 .9rem; margin-top: 1rem; }
.be .be-servico { position: relative; display: grid; margin-top: 4.6rem; padding: 1.4rem .55rem 1.15rem; border-radius: 1.9rem 1.9rem .5rem .5rem; background: linear-gradient(90deg, #ffffff55, #ffffff12 14%, #0000 60%, #00000040), var(--be-vidro, #9c4f22); }
.be .be-servico:nth-child(4n + 2) { --be-vidro: #2f7466; }
.be .be-servico:nth-child(4n + 3) { --be-vidro: #4d7f93; }
.be .be-servico:nth-child(4n + 4) { --be-vidro: #a8652b; }
.be .be-servico::before { content: ""; position: absolute; left: 50%; bottom: calc(100% - .15rem); width: 34%; height: 3rem; transform: translateX(-50%); background: linear-gradient(#0000 1.9rem, #0003 1.9rem) , linear-gradient(90deg, #fff6, #fff0 30%, #0004) 0 0 / 100% 1.9rem no-repeat, linear-gradient(var(--d-accent-3), var(--d-accent-3)) 0 0 / 100% 1.9rem no-repeat, var(--be-vidro, #9c4f22); border-radius: .35rem .35rem 0 0; }
.be .be-servico::after { content: ""; position: absolute; z-index: -1; left: -.9rem; right: calc(-100% - 1.8rem); top: 100%; height: .85rem; background: ${PRATELEIRA}; box-shadow: 0 7px 10px #0005; }
.be .be-servico:nth-child(even)::after { display: none; }
.be .be-lista { isolation: isolate; padding-bottom: .85rem; }
.be .be-servico-corpo { display: grid; align-content: space-between; gap: .5rem; padding: .8rem .7rem .7rem; border-radius: .2rem; background: #f0f3ea; color: #12262d; }
.be .be-servico-topo { display: contents; }
.be .be-servico h3 { font-size: 1.6rem; line-height: .95; }
.be .be-servico-texto { font-size: .92rem; line-height: 1.35; }
.be .be-preco { order: 3; padding-top: .35rem; border-top: 2px solid #9c4f22; font-family: var(--d-display); font-size: 1.75rem; line-height: 1; }

.be .be-equipe { background: var(--d-bg-alt); }
.be .be-equipe-lista { display: grid; gap: 1.5rem; margin-top: 1.75rem; }
.be .be-equipe-lista > li { display: grid; grid-template-columns: 9.4rem 1fr; gap: 1.1rem; align-items: center; }
.be .be-equipe-lista > li:nth-child(even) { grid-template-columns: 1fr 9.4rem; }
.be .be-equipe-lista > li:nth-child(even) .be-foto { order: 2; }
.be .be-equipe .be-foto { height: 12.4rem; border-radius: 50%; border: .4rem solid transparent; background: ${MOLDURA}; }
.be .be-equipe .be-foto img { object-position: 50% 25%; }
.be .be-equipe-texto { display: grid; gap: .3rem; }
.be .be-equipe-texto p { line-height: 1.4; }

.be .be-ritual { padding-block: 0; }
.be .be-ritual-peca { margin-inline: var(--be-fora); padding: 5rem calc(-1 * var(--be-fora)); color: #12343f; background: radial-gradient(60% 50% at 20% 20%, #fff, #fff0), radial-gradient(70% 60% at 85% 80%, #f7fbfa, #fff0), #cfdedd; text-align: center; }
.be .be-frase { max-width: 52rem; margin-inline: auto; font-family: var(--d-display); font-size: clamp(2.6rem, 11.4vw, 6rem); line-height: .92; text-wrap: balance; }
.be .be-frase > span:first-child:not(:last-child) { display: block; margin-bottom: .35em; opacity: .82; }
.be .be-frase-fim { font-size: 1.18em; }
.be .be-frase-nota { margin-top: 1.75rem; font-weight: 600; }

.be .be-principios { display: grid; gap: .5rem; margin-top: 1.75rem; }
.be .be-principios > li { display: grid; gap: .35rem; align-content: center; padding: 1.6rem 2.4rem 1.6rem 1.5rem; color: #12262d; background: linear-gradient(115deg, #0000 40%, #ffffff90 41% 52%, #0000 53%), linear-gradient(160deg, #dfe9e8, #a9c1c4); clip-path: polygon(0 0, 100% 9%, 100% 91%, 0 100%); }
.be .be-principios > li:nth-child(even) { padding-inline: 1.5rem; clip-path: none; }
.be .be-principios > li:nth-child(3n) { padding-inline: 2.4rem 1.5rem; clip-path: polygon(0 9%, 100% 0, 100% 100%, 0 91%); }
.be .be-principios .be-sub { color: inherit; }

.be .be-agendamento { background: var(--d-bg-alt); }
.be .be-passos { position: relative; display: grid; gap: 1.75rem; margin-top: 1.75rem; }
.be .be-passos::before { content: ""; position: absolute; left: 1.2rem; top: calc(-1 * var(--d-sec-y)); bottom: 0; width: .85rem; background: ${COBRE_DEITADO}; }
.be .be-passos::before { top: 0; border-radius: .5rem; }
.be .be-passos > li { position: relative; display: grid; grid-template-columns: 3.25rem 1fr; gap: 1.1rem; align-items: start; }
.be .be-passo-numero { position: relative; display: grid; place-items: center; width: 3.25rem; height: 3.25rem; border-radius: 50%; border: .35rem solid var(--d-accent-3); background: #f0f3ea; color: #12262d; font-family: var(--d-display); font-size: 1.9rem; line-height: 1; box-shadow: 0 0 0 .2rem #7d4223, 0 5px 9px #0006; }
.be .be-passos p { margin-top: .3rem; }

.be .be-falas { display: grid; gap: 1rem; margin-top: 1.5rem; }
.be .be-falas > li { padding: 1.5rem; border-radius: 1.5rem; background: #dfe9e8; color: #12262d; }
.be .be-falas blockquote { font-family: var(--d-display); font-size: 1.7rem; line-height: 1.05; }
.be .be-falas p { display: flex; flex-wrap: wrap; gap: .25rem .75rem; margin-top: .75rem; }

.be .be-contato-grade { display: grid; gap: 1.75rem; }
.be .be-contato .be-foto { width: min(100%, 22rem); aspect-ratio: 1; margin-inline: auto; border-radius: 50%; border: .55rem solid transparent; background: ${MOLDURA}; }
.be .be-contato .be-foto::after { content: ""; position: absolute; inset: 0; background: linear-gradient(120deg, #fff0 30%, #ffffff30 31% 40%, #fff0 41% 46%, #ffffff24 47% 50%, #fff0 51%); }
.be .be-dados dt { color: var(--d-muted); }
.be .be-rodape { margin-top: var(--d-sec-y); padding-block: 1.5rem 2rem; background: var(--d-accent-2); color: #12262d; }
.be .be-rodape-nome { font-family: var(--d-display); font-size: 1.9rem !important; line-height: 1; margin-bottom: .4rem !important; }

@media (min-width: 40rem) { .be .be-lista { grid-template-columns: repeat(3, 1fr); } .be .be-servico:nth-child(n)::after { display: none; } .be .be-servico:nth-child(3n + 1)::after { display: block; right: calc(-200% - 2.7rem); } .be .be-equipe-lista > li { grid-template-columns: 13rem 1fr; } .be .be-equipe-lista > li:nth-child(even) { grid-template-columns: 1fr 13rem; } .be .be-equipe .be-foto { height: 17rem; } }
@media (min-width: 56rem) {
  .be .be-hero-grade { display: grid; grid-template-columns: 34rem 1fr; gap: 4rem; align-items: end; }
  .be .be-hero-peca { height: 38rem; border-radius: 17rem 17rem 1rem 1rem; }
  .be .be-hero-texto { margin: 0 0 0 -4rem; padding: 3rem 0 0 4rem; }
  .be .be-hero-texto { padding-top: 0; text-align: left !important; justify-items: start !important; }
  .be .be-hero-texto .be-acoes { justify-content: flex-start !important; }
  .be .be-hero-texto::before { position: static; justify-self: stretch; margin: -.4rem 0 .6rem -4rem; }
  .be :is(.be-hero-slogan, .be-hero-apoio) { order: -1; font-size: clamp(3.4rem, 6.4vw, 6rem); line-height: .92; }
  .be .be-rapido { grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
  .be .be-rapido .be-foto { width: 20rem; margin: 0 auto; }
  .be .be-servicos-topo { grid-template-columns: 1fr 15rem; }
  .be .be-servicos .be-foto { height: 15rem; }
  .be .be-lista { grid-template-columns: repeat(6, 1fr); }
  .be .be-servico:nth-child(3n + 1)::after { display: none; }
  .be .be-servico:nth-child(6n + 1)::after { display: block; right: calc(-500% - 5.4rem); }
  .be .be-equipe-lista { grid-template-columns: repeat(3, 1fr); gap: 2rem; }
  .be .be-equipe-lista > li, .be .be-equipe-lista > li:nth-child(even) { grid-template-columns: 1fr; justify-items: center; text-align: center; align-content: start; }
  .be .be-equipe-lista > li:nth-child(even) .be-foto { order: 0; }
  .be .be-equipe .be-foto { width: 15rem; height: 20rem; }
  .be .be-equipe-lista > li:nth-child(even) { margin-top: 3rem; }
  .be .be-ritual-peca { padding-block: 8rem; }
  .be .be-principios { grid-template-columns: 1fr 1.3fr 1fr; gap: .4rem; }
  .be .be-principios > li, .be .be-principios > li:nth-child(3n) { min-height: 20rem; padding: 3rem 2rem; }
  .be .be-principios > li:nth-child(3n + 1) { clip-path: polygon(0 9%, 100% 0, 100% 100%, 0 91%); }
  .be .be-principios > li:nth-child(3n) { clip-path: polygon(0 0, 100% 9%, 100% 91%, 0 100%); }
  .be .be-passos { grid-template-columns: repeat(3, 1fr); }
  .be .be-passos::before { inset: 1.2rem 0 auto; width: auto; height: .85rem; background: ${COBRE}; }
  .be .be-passos > li { grid-template-columns: 1fr; }
  .be .be-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .be .be-contato-grade { grid-template-columns: 1fr 1fr; align-items: center; gap: 4rem; }
  .be .be-contato .be-foto { width: 28rem; }
}
`;
