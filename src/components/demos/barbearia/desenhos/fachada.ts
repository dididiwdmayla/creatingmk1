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
.be { --be-l: var(--be-letra, .82); --be-encaixe: clamp(4rem, 18vw, 7rem); }
.be .be-titulo { font-size: clamp(2.1rem, 9vw, 4.4rem); line-height: .98; letter-spacing: -.01em; font-weight: 800; }
.be h3 { font-size: 1.25rem; font-weight: 800; line-height: 1.05; }
.be .be-lide, .be .be-sub { color: var(--d-muted); }
.be .be-botao { font-weight: 700; min-height: 3.25rem; padding-inline: 1.25rem; }
.be .be-botao:hover { filter: brightness(1.06); }
.be .be-botao:active { background: var(--d-text); border-color: var(--d-text); color: var(--d-bg-alt); }
.be .be-botao-linha:active { color: var(--d-bg-alt); }
.be .be-foto { margin-inline: var(--be-fora); }

.be .be-hero-grade { display: grid; }
.be .be-hero-peca { position: relative; display: grid; align-content: start; min-height: max(20.5rem, 100svh - 3.5rem - 21rem); padding: 1.6rem 0 2.5rem; }
.be .be-hero .be-foto { position: absolute; inset: 0; }
.be .be-hero .be-foto img { object-position: 50% 62%; }
.be .be-hero .be-foto::before, .be .be-hero .be-foto::after { content: ""; position: absolute; inset: 0; z-index: 1; }
.be .be-hero .be-foto::before { background: linear-gradient(#12402feb, #12402fbd var(--be-fim-do-nome), #12402f1f calc(var(--be-fim-do-nome) + 4.5rem), #12402f1f 88%, #12402f66); }
.be .be-hero { --be-fim-do-nome: calc(1.6rem + var(--be-linhas) * var(--be-corpo) * 1.36); --be-corpo: calc(var(--d-hero-escala) * min(7rem, (100vw - 2 * var(--be-gutter)) / (max(4.4, var(--be-linha)) * var(--be-l) * max(1, var(--d-hero-escala))))); }
.be .be-hero .be-foto::after { background: #04130d; opacity: 0; }
@keyframes be-acende { from { opacity: .72; } 30% { opacity: .5; } 38% { opacity: .62; } to { opacity: 0; } }
@media (prefers-reduced-motion: no-preference) { .be:not([data-d-anim="nenhuma"]) .be-hero .be-foto::after { animation: be-acende 1.5s .1s ease-out backwards; } }
.be .be-nome { position: relative; z-index: 2; font-size: var(--be-corpo); font-weight: 800; line-height: 1; text-transform: uppercase; color: #fff; }
.be .be-linha { display: block; white-space: nowrap; transform: scaleY(1.32); transform-origin: 0 0; margin-bottom: .36em; text-shadow: ${LETREIRO(3)}; }
.be .be-hero-texto { position: relative; z-index: 2; padding: 1.6rem 0 2.5rem; background: var(--d-bg); }
.be .be-hero-slogan, .be .be-hero-apoio { font-family: var(--d-display); font-weight: 800; font-size: clamp(1.6rem, 6.6vw, 2.6rem); line-height: 1.02; text-wrap: balance; }
.be .be-hero .be-acoes { align-self: stretch; justify-self: stretch; }
.be .be-hero .be-botao { flex: 1 0 auto; }
.be .be-hero-cidade { color: var(--d-muted); }

.be .be-agendamentoRapido { padding-top: 0; }
.be .be-rapido .be-foto { height: min(27rem, 62svh); }
.be .be-rapido .be-foto img { object-position: 78% 40%; }
.be .be-rapido > div:last-child { position: relative; margin: -6.5rem var(--be-fora) 0 var(--be-encaixe); padding: 1.75rem calc(-1 * var(--be-fora)) 0 1.5rem; background: var(--d-bg); }
.be .be-rapido .be-botao { margin-top: 1.4rem; }

.be .be-servicos { padding-top: 0; }
.be .be-servicos-topo { display: flex; flex-direction: column-reverse; }
.be .be-servicos .be-foto { height: 17rem; }
.be .be-servicos .be-foto img { object-position: 50% 58%; }
.be .be-servicos .be-cabeca { position: relative; z-index: 1; width: fit-content; max-width: 100%; min-height: 6.6rem; box-sizing: border-box; margin: -6.5rem 0 0 var(--be-fora); padding: 1.6rem 1.25rem 0 calc(-1 * var(--be-fora)); background: var(--d-bg); }
.be .be-servicos .be-titulo { max-width: 9ch; }
.be .be-lista { margin-top: 1rem; }
.be .be-servico { padding-block: 1.25rem; border-top: 1px solid var(--d-border); }
.be .be-servico:first-child { border-top: 0; }
.be .be-servico-corpo { display: grid; grid-template-columns: 1fr auto; grid-template-rows: auto 1fr; gap: .5rem 1.25rem; align-items: start; }
.be .be-servico-topo { display: contents; }
.be .be-servico h3 { grid-area: 1 / 1; }
.be .be-preco { grid-area: 1 / 2; justify-self: end; font-family: var(--d-display); font-weight: 800; font-size: 1.4rem; line-height: 1; color: #fff; }
.be .be-servico-texto { grid-area: 2 / 1; color: var(--d-muted); line-height: 1.4; max-width: 30rem; }
.be .be-servico-agendar { grid-area: 1 / 2 / 3 / 3; justify-self: end; margin-top: 2.2rem; display: inline-flex; align-items: center; justify-content: center; min-height: 2.75rem; padding-inline: 1.1rem; border: 2px solid var(--d-accent-2); border-radius: var(--d-radius); color: var(--d-accent-2); font-weight: 700; transition: background-color .2s, color .2s; }
.be .be-servico-agendar:is(:hover, :active) { background: var(--d-accent-2); color: var(--d-bg-alt); }

.be .be-ritual { padding-block: 0; overflow: clip; }
.be .be-ritual-peca { position: relative; display: grid; align-content: end; min-height: 25rem; padding-block: 3rem; }
.be .be-apoio { position: absolute; inset: 0; }
.be .be-ritual .be-foto img { object-position: 40% 0; }
.be .be-ritual .be-foto::after { content: ""; position: absolute; inset: 0; background: #0d33254d; }
.be .be-frase { position: relative; isolation: isolate; font-family: var(--d-display); font-weight: 800; font-size: clamp(2.4rem, 11vw, 6.5rem); line-height: .98; letter-spacing: -.01em; color: #fff; text-wrap: balance; }
.be .be-frase::before { content: ""; position: absolute; z-index: -1; inset: -6rem -100vw -24rem; background: linear-gradient(#0d332500, #0d3325ab 6rem, #0d3325cc); }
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
.be .be-passos > li { display: grid; grid-template-columns: 3.4rem 1fr; gap: 1rem; align-items: start; margin-right: var(--be-fora); margin-left: calc(var(--i) * 7vw); padding: 1.4rem 1.25rem 1.5rem; background: #1b5540; color: #fff; }
.be .be-passos > li:nth-child(2) { background: #226449; }
.be .be-passos > li:nth-child(n + 3) { background: #276c4e; }
.be .be-passo-numero { font-family: var(--d-display); font-weight: 800; font-size: 3.6rem; line-height: .8; color: var(--d-accent-2); }
.be .be-passos p { margin-top: .35rem; }

.be .be-filosofia { background: var(--d-bg-alt); }
.be .be-filosofia { padding-top: 0; }
.be .be-filosofia .be-foto { position: relative; height: 16rem; }
.be .be-filosofia .be-foto img { object-position: 50% 12%; }
.be .be-filosofia .be-cabeca { position: relative; margin: -5rem var(--be-fora) 0 var(--be-encaixe); padding: 1.6rem calc(-1 * var(--be-fora)) 0 1.5rem; background: var(--d-bg-alt); }
.be .be-principios { display: grid; gap: 1.75rem; margin-top: 1.75rem; }
.be .be-principios > li { display: grid; gap: .35rem; }
.be .be-principios h3 { font-size: 1.7rem; color: var(--d-accent-2); }

.be .be-falas { display: grid; gap: 1.5rem; margin-top: 1.5rem; }
.be .be-falas blockquote { font-size: 1.25rem; font-weight: 600; line-height: 1.35; }
.be .be-falas p { display: flex; flex-wrap: wrap; gap: .25rem .75rem; margin-top: .5rem; color: var(--d-muted); }

.be .be-contato { padding-top: 0; }
.be .be-contato .be-foto { height: 20rem; }
.be .be-contato .be-foto img { object-position: 60% 25%; }
.be .be-contato-corpo { position: relative; min-height: 7.5rem; margin: -6.5rem var(--be-encaixe) 0 var(--be-fora); padding: 1.75rem 1rem 0 calc(-1 * var(--be-fora)); background: var(--d-bg); }
.be .be-dados dt { color: var(--d-muted); }
.be .be-dados > div:first-child dd { font-family: var(--d-display); font-weight: 800; font-size: 1.75rem; line-height: 1.08; }
.be .be-rodape { margin-top: 3rem; padding-block: 1.75rem 5rem; background: var(--d-bg-alt); color: var(--d-muted); }
.be .be-rodape-nome { font-family: var(--d-display); font-weight: 800; font-size: 1.6rem !important; line-height: 1.1; text-transform: uppercase; color: var(--d-text); }

/* A foto da casa chega perto de uma cadeira; foto enviada pelo lead entra inteira. */
@media (max-width: 55.99rem) { .be .be-hero .be-foto img[src$="/barbearia/foto/hero.webp"] { position: absolute; right: 0; bottom: 0; width: 148%; max-width: none; height: 148%; object-position: 100% 100%; } }

@media (min-width: 56rem) {
  .be .be-hero { --be-fim-do-nome: calc(3rem + var(--be-linhas) * var(--be-corpo) * 1.36); --be-corpo: calc(var(--d-hero-escala) * min(7.75rem, 16.5rem / var(--be-linhas), var(--be-util) / (max(4.4, var(--be-linha)) * var(--be-l) * max(1, var(--d-hero-escala))))); }
  .be .be-hero-peca { min-height: clamp(34rem, 100svh - 3.5rem, 54rem); padding-top: 3rem; }
  .be .be-hero-grade > * { grid-area: 1 / 1; }
  .be .be-hero .be-foto img { object-position: 50% 78%; }
  .be .be-hero .be-acoes { justify-self: start; }
  .be .be-hero-texto { align-self: end; width: 34rem; margin: calc(var(--be-fim-do-nome) + .5rem) 0 0 var(--be-fora); padding: 2rem 2.5rem 2.5rem calc(-1 * var(--be-fora)); box-sizing: content-box; }
  .be .be-linha { text-shadow: ${LETREIRO(6)}; }
  .be .be-rapido .be-foto { height: 38rem; }
  .be .be-rapido .be-foto img { object-position: 50% 45%; }
  .be .be-rapido > div:last-child { width: 32rem; margin: -15rem var(--be-fora) 0 auto; padding: 2.5rem calc(-1 * var(--be-fora)) 0 2.5rem; box-sizing: content-box; }
  .be .be-servicos .be-foto { height: 26rem; }
  .be .be-servicos .be-cabeca { min-height: 9.1rem; margin-top: -9rem; padding: 2.5rem 3rem 0 calc(-1 * var(--be-fora)); }
  .be .be-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 0 4rem; margin-top: 1.5rem; }
  .be .be-servico:nth-child(2) { border-top: 0; }
  .be .be-ritual-peca { min-height: 38rem; padding-block: 5rem; }
  .be .be-ritual .be-foto img { object-position: 50% 48%; }
  .be .be-frase { max-width: 60rem; }
  .be .be-equipe-lista { display: grid; grid-template-columns: repeat(3, 1fr); }
  .be .be-equipe-lista > li { grid-template-columns: 1fr; grid-template-rows: 24rem auto; }
  .be .be-equipe-lista > li:nth-child(even) { grid-template-rows: auto 24rem; }
  .be .be-equipe-texto { min-height: 13rem; padding: 2rem; }
  .be .be-passos { display: grid; grid-template-columns: repeat(3, 1fr); align-items: end; margin-inline: var(--be-fora); }
  .be .be-passos > li { grid-template-columns: 1fr; align-content: start; gap: 1.5rem; margin: 0; min-height: calc(15rem + 3rem * var(--i)); padding: 2.25rem 2.5rem; box-sizing: border-box; }
  .be .be-passo-numero { font-size: 6rem; }
  .be .be-passos > li:first-child { padding-left: calc(-1 * var(--be-fora)); }
  .be .be-filosofia .be-foto { height: 30rem; }
  .be .be-filosofia .be-cabeca { width: 34rem; min-height: 6.6rem; margin: -9rem var(--be-fora) 0 auto; padding: 2.5rem calc(-1 * var(--be-fora)) 0 2.5rem; box-sizing: content-box; }
  .be .be-principios { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); margin-top: 3rem; gap: 3rem; }
  .be .be-principios > li { align-content: start; }
  .be .be-principios h3 { font-size: 2.4rem; }
  .be .be-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .be .be-contato .be-foto { height: 36rem; }
  .be .be-contato-corpo { width: 36rem; min-height: 18rem; margin-top: -18rem; padding: 2.5rem 3rem 0 calc(-1 * var(--be-fora)); box-sizing: content-box; }
}
`;
