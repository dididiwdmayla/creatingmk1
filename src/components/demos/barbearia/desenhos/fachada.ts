/**
 * Fachada: a loja na tela inteira. Cada seção é uma foto de ponta a ponta e
 * um bloco liso, da cor da página, encaixado na borda dela, sempre entrando
 * pelo lado oposto ao da seção anterior. O nome é letra sólida e grossa,
 * presa na parede da própria foto da loja.
 *
 * O véu verde sobre a foto do hero e sobre a da frase garante 4,5:1 com
 * qualquer foto, inclusive uma branca. Movimento só dela: a foto do hero
 * clareia uma vez, como luz que se acende (só `opacity`).
 */
const LETREIRO = (n: number) =>
  `${Array.from({ length: n }, (_, i) => `${i + 1}px ${i + 1}px 0 #061c14`).join(", ")}, ${n + 2}px ${n + 6}px 12px #0009`;

export const FACHADA_CSS = `
.be { --be-l: var(--be-letra, .82); --be-encaixe: clamp(1.4rem, 7vw, 7rem); }
.be .be-titulo { font-size: clamp(2.1rem, 9vw, 4.4rem); line-height: .98; letter-spacing: -.01em; font-weight: 800; }
.be h3 { font-size: 1.25rem; font-weight: 800; line-height: 1.05; }
.be .be-lide, .be .be-sub { color: var(--d-muted); }
.be .be-botao { font-weight: 700; min-height: 3.25rem; padding-inline: 1.25rem; }
.be .be-botao:hover { filter: brightness(1.06); }
.be .be-botao:active { background: var(--d-text); border-color: var(--d-text); color: var(--d-bg-alt); }
.be .be-botao-linha:active { color: var(--d-bg-alt); }
.be .be-foto { margin-inline: var(--be-fora); }

.be .be-hero-grade { display: grid; }
.be .be-hero-peca { position: relative; display: grid; align-content: start; min-height: max(24rem, 100svh - 3.5rem - 17.5rem); padding: 1.6rem 0 6rem; }
.be .be-hero .be-foto { position: absolute; inset: 0; }
.be .be-hero .be-foto img { object-position: 58% 100%; }
.be .be-hero .be-foto::before, .be .be-hero .be-foto::after { content: ""; position: absolute; inset: 0; z-index: 1; }
.be .be-hero .be-foto::before { background: linear-gradient(#12402ff2, #12402fd9 calc(1.6rem + var(--be-linhas) * var(--be-corpo) * .7), #12402f1f calc(5rem + var(--be-linhas) * var(--be-corpo)), #12402f1f 70%, #12402f73); }
.be .be-hero { --be-corpo: calc(var(--d-hero-escala) * min(7rem, (100vw - 2 * var(--be-gutter)) / (max(4.4, var(--be-linha)) * var(--be-l) * max(1, var(--d-hero-escala))))); }
.be .be-hero .be-foto::after { background: #04130d; opacity: 0; }
@keyframes be-acende { from { opacity: .72; } 30% { opacity: .5; } 38% { opacity: .62; } to { opacity: 0; } }
@media (prefers-reduced-motion: no-preference) { .be:not([data-d-anim="nenhuma"]) .be-hero .be-foto::after { animation: be-acende 1.5s .1s ease-out backwards; } }
.be .be-nome { position: relative; z-index: 2; font-size: var(--be-corpo); font-weight: 800; line-height: 1; text-transform: uppercase; color: #fff; }
.be .be-linha { display: block; white-space: nowrap; transform: scaleY(1.32); transform-origin: 0 0; margin-bottom: .36em; text-shadow: ${LETREIRO(5)}; }
.be .be-hero-texto { position: relative; z-index: 2; margin: -3.5rem var(--be-encaixe) 0 var(--be-fora); padding: 1.6rem .4rem 2.5rem calc(-1 * var(--be-fora)); background: var(--d-bg); }
.be .be-hero-slogan, .be .be-hero-apoio { font-family: var(--d-display); font-weight: 800; font-size: clamp(1.6rem, 6.6vw, 2.6rem); line-height: 1.02; text-wrap: balance; }
.be .be-hero-cidade { color: var(--d-muted); }

.be .be-agendamentoRapido { padding-top: 0; }
.be .be-rapido .be-foto { height: min(27rem, 62svh); }
.be .be-rapido .be-foto img { object-position: 78% 40%; }
.be .be-rapido > div:last-child { position: relative; margin: -5.5rem var(--be-fora) 0 var(--be-encaixe); padding: 1.75rem calc(-1 * var(--be-fora)) 0 1.5rem; background: var(--d-bg); }
.be .be-rapido .be-botao { margin-top: 1.4rem; }

.be .be-servicos { padding-top: 0; }
.be .be-servicos-topo { display: flex; flex-direction: column-reverse; }
.be .be-servicos .be-foto { height: 15rem; }
.be .be-servicos .be-foto img { object-position: 50% 42%; }
.be .be-servicos .be-cabeca { position: relative; z-index: 1; margin: -2.9rem var(--be-encaixe) 0 var(--be-fora); padding: 1.5rem 1rem 0 calc(-1 * var(--be-fora)); background: var(--d-bg); }
.be .be-lista { margin-top: 1rem; }
.be .be-servico { padding-block: 1.25rem; border-top: 1px solid var(--d-border); }
.be .be-servico:first-child { border-top: 0; }
.be .be-servico-corpo { display: grid; grid-template-columns: 1fr auto; gap: .5rem 1.25rem; align-items: center; }
.be .be-servico-topo { grid-column: 1 / -1; display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
.be .be-preco { font-family: var(--d-display); font-weight: 800; font-size: 1.4rem; line-height: 1; color: #fff; }
.be .be-servico-texto { color: var(--d-muted); line-height: 1.4; max-width: 30rem; }
.be .be-servico-agendar { grid-column: 2; display: inline-flex; align-items: center; justify-content: center; min-height: 2.75rem; padding-inline: 1.1rem; border: 2px solid var(--d-accent-2); border-radius: var(--d-radius); color: var(--d-accent-2); font-weight: 700; transition: background-color .2s, color .2s; }
.be .be-servico-agendar:is(:hover, :active) { background: var(--d-accent-2); color: var(--d-bg-alt); }

.be .be-ritual { padding-block: 0; }
.be .be-ritual-peca { position: relative; display: grid; align-content: end; min-height: 25rem; padding-block: 3rem; }
.be .be-apoio { position: absolute; inset: 0; }
.be .be-ritual .be-foto img { object-position: 40% 0; }
.be .be-ritual .be-foto::after { content: ""; position: absolute; inset: 0; background: linear-gradient(#0d33254d, #0d3325d9 42%, #0d3325eb); }
.be .be-frase { position: relative; font-family: var(--d-display); font-weight: 800; font-size: clamp(2.4rem, 11vw, 6.5rem); line-height: .98; letter-spacing: -.01em; color: #fff; text-wrap: balance; }
.be .be-frase > span { display: block; }
.be .be-frase-fim { color: var(--d-accent-2); }
.be .be-frase-nota { position: relative; margin-top: 1rem; font-weight: 600; color: #fff; }

.be .be-equipe .be-titulo { max-width: 12ch; }
.be .be-equipe-lista { margin: 1.75rem var(--be-fora) 0; }
.be .be-equipe-lista > li { display: grid; grid-template-columns: 1fr 1fr; min-height: 15.5rem; background: var(--d-bg-elev); }
.be .be-equipe-lista > li:nth-child(even) { background: var(--d-bg-alt); }
.be .be-equipe-lista > li:nth-child(even) .be-foto { order: 1; }
.be .be-equipe .be-foto { margin: 0; }
.be .be-equipe .be-foto img { position: absolute; inset: 0; object-position: 50% 30%; }
.be .be-equipe [data-be-foto="equipe-2"] img { object-position: 40% 78%; }
.be .be-equipe [data-be-foto="equipe-3"] img { object-position: 45% 50%; }
.be .be-equipe-texto { display: grid; align-content: center; gap: .35rem; padding: 1.25rem; }
.be .be-equipe-texto h3 { font-size: 1.7rem; }
.be .be-equipe-texto p:last-child:not(.be-sub) { margin-top: .35rem; line-height: 1.4; }

.be .be-passos { margin-top: 1.75rem; }
.be .be-passos > li { display: grid; grid-template-columns: 3.4rem 1fr; gap: 1rem; align-items: start; margin-right: var(--be-fora); margin-left: calc(var(--i) * var(--be-encaixe)); padding: 1.4rem 1.25rem 1.5rem; background: #1b5540; color: #fff; }
.be .be-passos > li:nth-child(2) { background: #226449; }
.be .be-passos > li:nth-child(n + 3) { background: #297352; }
.be .be-passo-numero { font-family: var(--d-display); font-weight: 800; font-size: 3.6rem; line-height: .8; color: var(--d-accent-2); }
.be .be-passos p { margin-top: .35rem; }

.be .be-filosofia { background: var(--d-bg-alt); }
.be .be-principios { display: grid; gap: 1.75rem; margin-top: 1.75rem; }
.be .be-principios > li { display: grid; gap: .35rem; }
.be .be-principios h3 { font-size: 1.7rem; color: var(--d-accent-2); }

.be .be-falas { display: grid; gap: 1.5rem; margin-top: 1.5rem; }
.be .be-falas blockquote { font-size: 1.25rem; font-weight: 600; line-height: 1.35; }
.be .be-falas p { display: flex; flex-wrap: wrap; gap: .25rem .75rem; margin-top: .5rem; color: var(--d-muted); }

.be .be-contato { padding-top: 0; }
.be .be-contato .be-foto { height: 18rem; }
.be .be-contato .be-foto img { object-position: 60% 25%; }
.be .be-contato-corpo { position: relative; min-height: 5.5rem; margin: -4.5rem var(--be-encaixe) 0 var(--be-fora); padding: 1.75rem 1rem 0 calc(-1 * var(--be-fora)); background: var(--d-bg); }
.be .be-dados dt { color: var(--d-muted); }
.be .be-dados > div:first-child dd { font-family: var(--d-display); font-weight: 800; font-size: 1.75rem; line-height: 1.08; }
.be .be-rodape { margin-top: 3rem; padding-block: 1.75rem 5rem; background: var(--d-bg-alt); color: var(--d-muted); }
.be .be-rodape-nome { font-family: var(--d-display); font-weight: 800; font-size: 1.6rem !important; line-height: 1.1; text-transform: uppercase; color: var(--d-text); }

@media (max-width: 24rem) { .be .be-hero .be-botao { padding-inline: .85rem; } }

@media (min-width: 56rem) {
  .be .be-hero { --be-corpo: calc(var(--d-hero-escala) * min(11rem, 25rem / var(--be-linhas), var(--be-util) / (max(4.4, var(--be-linha)) * var(--be-l) * max(1, var(--d-hero-escala))))); }
  .be .be-hero-peca { min-height: clamp(34rem, 100svh - 3.5rem, 54rem); padding-top: 3rem; }
  .be .be-hero-grade > * { grid-area: 1 / 1; }
  .be .be-hero .be-foto img { object-position: 50% 82%; }
  .be .be-hero-texto { align-self: end; width: 34rem; margin: 0 0 0 var(--be-fora); padding: 2rem 2.5rem 2.5rem calc(-1 * var(--be-fora)); box-sizing: content-box; }
  .be .be-linha { text-shadow: ${LETREIRO(9)}; }
  .be .be-rapido .be-foto { height: 38rem; }
  .be .be-rapido .be-foto img { object-position: 50% 45%; }
  .be .be-rapido > div:last-child { width: 32rem; margin: -15rem var(--be-fora) 0 auto; padding: 2.5rem calc(-1 * var(--be-fora)) 0 2.5rem; box-sizing: content-box; }
  .be .be-servicos .be-foto { height: 26rem; }
  .be .be-servicos .be-cabeca { width: fit-content; margin-top: -5.5rem; padding: 2.25rem 3rem 0 calc(-1 * var(--be-fora)); }
  .be .be-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 0 4rem; margin-top: 1.5rem; }
  .be .be-servico:nth-child(2) { border-top: 0; }
  .be .be-servico-corpo { height: 100%; }
  .be .be-ritual-peca { min-height: 38rem; padding-block: 5rem; }
  .be .be-frase { max-width: 60rem; }
  .be .be-equipe-lista { display: grid; grid-template-columns: repeat(3, 1fr); }
  .be .be-equipe-lista > li { grid-template-columns: 1fr; grid-template-rows: 24rem auto; }
  .be .be-equipe-lista > li:nth-child(even) { grid-template-rows: auto 24rem; }
  .be .be-equipe-texto { min-height: 13rem; padding: 2rem; }
  .be .be-passos { display: grid; grid-template-columns: repeat(3, 1fr); align-items: end; margin-inline: var(--be-fora); }
  .be .be-passos > li { grid-template-columns: 1fr; align-content: start; gap: 1.5rem; margin: 0; min-height: calc(15rem + 3rem * var(--i)); padding: 2.25rem 2.5rem; box-sizing: border-box; }
  .be .be-passo-numero { font-size: 6rem; }
  .be .be-passos > li:first-child { padding-left: calc(-1 * var(--be-fora)); }
  .be .be-filosofia .be-caixa { display: grid; grid-template-columns: 1fr 1.6fr; gap: 4rem; }
  .be .be-principios { margin: 0; gap: 2.25rem; }
  .be .be-principios h3 { font-size: 2.4rem; }
  .be .be-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .be .be-contato .be-foto { height: 36rem; }
  .be .be-contato-corpo { width: 36rem; min-height: 18rem; margin-top: -18rem; padding: 2.5rem 3rem 0 calc(-1 * var(--be-fora)); box-sizing: content-box; }
}
`;
