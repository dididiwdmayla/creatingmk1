/**
 * Espuma: a passada da navalha. A página nasce coberta de espuma e o que
 * importa aparece dentro das faixas raspadas, começando pelo nome, uma linha
 * por passada. A espuma vai acabando: o contato é a pele limpa, sem nenhuma.
 *
 * Movimento só dele: a navalha corre até o fim da última faixa e leva a
 * espuma do rabo da passada. O nome nunca fica embaixo dela.
 */
const svg = (corpo: string) => `url("data:image/svg+xml,${encodeURIComponent(corpo)}")`;

/**
 * O cordão de espuma que a navalha empurra para os lados da faixa:
 * `[x, y, raio]` de cada bolha. Repete na horizontal e é irregular em cima e
 * embaixo, então pode atravessar qualquer borda sem mostrar corte reto.
 */
const BOLHAS: readonly (readonly [number, number, number])[] = [
  [4, 20, 12], [21, 25, 8], [33, 17, 13], [50, 22, 9], [60, 26, 6], [70, 18, 11], [88, 23, 10], [101, 15, 8],
  [113, 21, 14], [131, 26, 7], [141, 18, 10], [157, 22, 12], [174, 16, 9], [186, 24, 9], [199, 19, 13], [216, 25, 7], [224, 20, 12],
];
const camada = (cor: string, dy: number, fator = 1) =>
  BOLHAS.map(([x, y, r]) => `<circle cx='${x}' cy='${y + dy}' r='${(r * fator).toFixed(1)}' fill='${cor}'/>`).join("");
const CORDAO = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='220' height='44' viewBox='0 0 220 44'>${camada("#0830202b", 3.5)}${camada("#d3e0d7", 1.5)}${camada("#fff", 0, 0.94)}</svg>`,
);
/** Cordão com `altura` px, deslocado `x` para duas faixas vizinhas não rimarem. */
const cordao = (altura: number, x = "0px") => `var(--be-cordao) ${x} 50% / ${altura * 5}px ${altura}px repeat-x`;

/**
 * O mesmo cordão com a ponta fechada por uma bolha, para acabar no meio da
 * página sem corte reto. Precisa de `padding` do lado da ponta.
 */
const cordaoComPonta = (altura: number, lado: "left" | "right", x: string) => {
  const r = Math.round(altura * 0.27);
  const centro = lado === "right" ? `calc(100% - ${r + 1}px)` : `${r + 1}px`;
  return `radial-gradient(circle at ${centro} 47%, #fff ${r}px, #0000 ${r + 1}px), ${cordao(altura, x)} content-box; padding-${lado}: ${r + 1}px; box-sizing: border-box`;
};

/**
 * A espuma batida que cobre a página: bolhas de vários tamanhos, quase da cor
 * do fundo. A posição sai de uma sequência fixa (razão áurea), então servidor
 * e cliente escrevem o mesmo desenho; o que passa da borda volta do outro lado.
 */
const LADO = 300;
const MASSA = svg(
  `<svg xmlns='http://www.w3.org/2000/svg' width='${LADO}' height='${LADO}'><rect width='${LADO}' height='${LADO}' fill='#e6eee8'/><g fill='#f6faf7' stroke='#d6e2da'>${Array.from({ length: 64 }, (_, i) => {
    const x = Math.round((i * 0.618034 * LADO) % LADO);
    const y = Math.round((i * 0.7548777 * LADO) % LADO);
    const r = 12 + ((i * 7) % 23);
    return [0, -LADO, LADO]
      .flatMap((dx) => [0, -LADO, LADO].map((dy) => [x + dx, y + dy]))
      .filter(([cx, cy]) => cx > -r && cx < LADO + r && cy > -r && cy < LADO + r)
      .map(([cx, cy]) => `<circle cx='${cx}' cy='${cy}' r='${r}'/>`)
      .join("");
  }).join("")}</g></svg>`,
);
/** Nuvem de espuma: bolhas em posição percentual, acompanha qualquer caixa. */
const NUVEM = [
  [18, 32, 3.1], [34, 24, 3.4], [52, 27, 3.8], [71, 24, 3.3], [84, 38, 3], [87, 62, 2.8], [72, 77, 3.4], [54, 74, 3.8], [34, 77, 3.4], [15, 62, 3], [50, 50, 5],
]
  .map(([x, y, r]) => `radial-gradient(circle at ${x}% ${y}%, #fff ${r}rem, #0000 calc(${r}rem + 1px))`)
  .join(", ");

export const ESPUMA_CSS = `
.be { --be-cordao: ${CORDAO}; --be-massa: ${MASSA}; }
.be .be-titulo { font-size: clamp(2.1rem, 9vw, 4rem); line-height: 1; letter-spacing: -.02em; }
.be h3 { font-size: 1.3rem; }
.be .be-lide, .be .be-sub { color: var(--d-muted); }
.be .be-botao { border-radius: .4rem 999px 999px .4rem; padding-right: 1.9rem; }
.be .be-nav-nome { font-family: var(--d-display); font-weight: 400; }

.be .be-hero { position: relative; padding-bottom: 5.5rem; background: var(--be-massa); }
.be .be-hero-peca { position: relative; }
.be .be-hero::after { content: ""; position: absolute; inset: auto 0 -1px; height: 5.25rem; background: linear-gradient(#0000 2.7rem, #fff 2.7rem), ${cordao(84, "-60px")}; }
.be .be-hero .be-foto { height: 11rem; margin-inline: var(--be-fora); overflow: visible; }
.be .be-hero .be-foto img { object-position: 50% 86%; filter: saturate(.35) brightness(1.15); }
.be .be-hero .be-foto::after { content: ""; position: absolute; inset: auto 0 -1.8rem; height: 3.75rem; background: ${cordao(60, "-70px")}; }
.be .be-nome { --be-l: var(--be-letra, .835); position: relative; display: grid; gap: .45rem; margin: .5rem var(--be-fora) 0; line-height: 1; letter-spacing: calc(-.03em + var(--d-hero-espaco)); font-size: calc(var(--d-hero-escala) * min(7.5rem, (min(100vw, 46rem) - var(--be-gutter) - 2.8rem) / (max(4.6, var(--be-linha)) * var(--be-l) * max(1, var(--d-hero-escala))))); }
.be .be-passada { position: relative; justify-self: start; display: block; box-sizing: border-box; min-width: 62vw; padding: .48em .4em .5em var(--be-gutter); background: var(--d-accent); color: var(--d-accent-ink); white-space: nowrap; }
.be .be-passada::before { content: ""; position: absolute; inset: -.85rem 0 auto; height: 28px; background: ${cordaoComPonta(28, "right", "calc(-53px * var(--i))")}; }
.be .be-passada > span { position: relative; display: inline-block; transform: scaleY(1.32); }
.be .be-passada:last-child { padding-right: 1.5em; }
.be .be-passada:last-child::after { content: ""; position: absolute; top: 0; bottom: 0; right: 0; width: 1.1em; background: var(--be-massa); transform: scaleX(0); transform-origin: 100% 50%; }
.be .be-navalha { position: absolute; z-index: 1; top: -.35em; right: -.5em; height: min(3.5em, 11.5rem); width: auto; overflow: visible; transform: rotate(-7deg); }
@keyframes be-raspa { from { transform: translateX(-1em) rotate(-7deg); } }
@keyframes be-some { from { transform: scaleX(1); } }
@media (prefers-reduced-motion: no-preference) { .be:not([data-d-anim="nenhuma"]) .be-navalha { animation: be-raspa 1.5s .5s cubic-bezier(.6,.05,.3,1) backwards; } .be:not([data-d-anim="nenhuma"]) .be-passada:last-child::after { animation: be-some 1.5s .5s cubic-bezier(.6,.05,.3,1) backwards; } }
.be .be-hero-texto { padding-top: 2.6rem; max-width: 19.5rem; }
.be[data-be-alinha="centro"] .be-hero-texto, .be[data-be-alinha="direita"] .be-hero-texto { max-width: none; }
.be .be-hero-slogan, .be .be-hero-apoio { font-family: var(--d-display); font-size: clamp(1.45rem, 6vw, 2.2rem); line-height: 1.08; letter-spacing: -.01em; }
.be .be-hero-cidade { color: var(--d-muted); }

.be .be-ritual { padding-block: .75rem 3.5rem; background: #fff; }
.be .be-frase { font-family: var(--d-display); font-size: clamp(2.35rem, 10.6vw, 6.5rem); line-height: 1.04; letter-spacing: -.03em; }
.be .be-frase > span:first-child:not(:last-child) { display: block; margin-bottom: .3em; }
.be .be-frase-fim { margin-left: calc(var(--be-fora)); padding: .08em .3em .14em calc(-1 * var(--be-fora)); line-height: 1.36; -webkit-box-decoration-break: clone; box-decoration-break: clone; background: var(--d-accent); color: var(--d-accent-ink); }
.be .be-frase-nota { margin-top: 1.5rem; color: var(--d-muted); font-weight: 600; }

.be .be-servicos { background: var(--be-massa); }
.be .be-servicos-topo { display: grid; gap: 1.5rem; }
.be .be-servicos .be-foto { height: 8rem; margin-left: 28%; margin-right: var(--be-fora); border-radius: 4rem 0 0 4rem; overflow: visible; }
.be .be-servicos .be-foto img { border-radius: inherit; }
.be :is(.be-servicos .be-foto, .be-servico-topo)::before, .be :is(.be-servicos .be-foto, .be-servico-topo)::after { content: ""; position: absolute; height: 30px; }
.be .be-servico-topo::before { inset: -15px 1.9rem auto 0; background: ${cordaoComPonta(30, "right", "calc(-61px * var(--i))")}; }
.be .be-servico-topo::after { inset: auto 1.9rem -15px 0; background: ${cordaoComPonta(30, "right", "calc(-97px * var(--i) - 30px)")}; }
.be .be-servicos .be-foto::before, .be .be-servico:nth-child(even) .be-servico-topo::before { inset: -15px 0 auto 1.9rem; background: ${cordaoComPonta(30, "left", "calc(-61px * var(--i, 2))")}; padding-right: 0; }
.be .be-servicos .be-foto::after, .be .be-servico:nth-child(even) .be-servico-topo::after { inset: auto 0 -15px 1.9rem; background: ${cordaoComPonta(30, "left", "calc(-97px * var(--i, 1))")}; padding-right: 0; }
.be .be-lista { display: grid; gap: 1.35rem; margin: 1.75rem var(--be-fora) 0; }
.be .be-servico { max-width: 92%; }
.be .be-servico:nth-child(even) { justify-self: end; }
.be .be-servico { width: 92%; }
.be .be-servico-topo { position: relative; display: flex; align-items: center; justify-content: space-between; gap: .9rem; min-height: 5rem; padding: 1.35rem 1.6rem 1.35rem var(--be-gutter); border-radius: 0 2.5rem 2.5rem 0; background: var(--d-accent); color: var(--d-accent-ink); }
.be .be-servico:nth-child(even) .be-servico-topo { padding: 1.35rem var(--be-gutter) 1.35rem 1.6rem; border-radius: 2.5rem 0 0 2.5rem; }
.be .be-servico-topo > * { position: relative; z-index: 1; min-width: 0; }
.be .be-servico h3 { font-size: 1.12rem; line-height: 1.08; }
.be .be-servico .be-preco { flex: none; font-weight: 700; font-size: 1.2rem; }
.be .be-servico-texto { padding: 1.1rem 1.6rem 0 var(--be-gutter); max-width: 34rem; line-height: 1.4; }
.be .be-servico:nth-child(even) .be-servico-texto { padding: 1.1rem var(--be-gutter) 0 1.6rem; }

.be .be-agendamento { background: #fff; }
.be .be-passos { display: grid; gap: 1.9rem; margin-top: 2rem; }
.be .be-passos > li { display: grid; grid-template-columns: 5.4rem 1fr; gap: 1.1rem; align-items: center; }
.be .be-passo-numero { position: relative; justify-self: center; display: grid; place-items: center; width: calc(3.2rem + .75rem * var(--i)); aspect-ratio: 1; border-radius: 50%; background: var(--d-accent); color: var(--d-accent-ink); font-family: var(--d-display); font-size: 1.6rem; box-shadow: 0 0 0 calc(1.1rem - .5rem * var(--i)) #e2eae4, 0 0 0 calc(1.25rem - .5rem * var(--i)) #cfdcd3; }
.be .be-passos p { margin-top: .25rem; color: var(--d-muted); }

.be .be-equipe { background: var(--be-massa); padding-bottom: var(--d-sec-y); }
.be .be-equipe-lista { display: grid; gap: 2.75rem; margin: 2.25rem var(--be-fora) 0; }
.be .be-equipe .be-foto { height: 13.5rem; overflow: visible; }
.be .be-equipe .be-foto img { object-position: 50% 28%; }
.be .be-equipe [data-be-foto="equipe-2"] img { object-position: 50% 82%; }
.be .be-equipe .be-foto::before { content: ""; position: absolute; z-index: 1; inset: -23px 0 auto; height: 46px; background: ${cordao(46, "calc(-70px * var(--i))")}; }
.be .be-equipe .be-foto::after { content: ""; position: absolute; z-index: 1; inset: auto 0 -30px; height: 60px; background: ${cordao(60, "calc(-110px * var(--i))")}; }
.be .be-equipe-texto { position: relative; z-index: 2; display: grid; gap: .3rem; justify-items: start; padding-inline: var(--be-gutter); }
.be .be-equipe-texto h3 { margin: -1.6rem 0 .3rem calc(-1 * var(--be-gutter)); padding: .4rem 1.4rem .5rem var(--be-gutter); background: var(--d-accent); color: var(--d-accent-ink); font-size: 1.55rem; }
.be .be-equipe-lista > li:nth-child(even) .be-equipe-texto { justify-items: end; text-align: right; }
.be .be-equipe-lista > li:nth-child(even) h3 { margin: -1.6rem calc(-1 * var(--be-gutter)) .3rem 0; padding: .4rem var(--be-gutter) .5rem 1.4rem; }

.be .be-filosofia { position: relative; background: var(--d-accent); color: var(--d-accent-ink); }
.be .be-filosofia::before { content: ""; position: absolute; inset: -36px 0 auto; height: 72px; background: ${cordao(72)}; }
.be .be-filosofia .be-lide { color: inherit; }
.be .be-principios { display: grid; gap: 3.4rem; margin-top: 3.6rem; padding-bottom: 1.5rem; color: var(--d-text); }
.be .be-principios > li { position: relative; isolation: isolate; display: grid; gap: .3rem; align-content: center; width: 94%; min-height: 10rem; padding: 1.5rem 2.2rem; text-align: center; }
.be .be-principios > li::before { content: ""; position: absolute; z-index: -1; inset: -2.6rem -1.4rem; background: ${NUVEM}, linear-gradient(#fff, #fff) 50% 50% / 62% 46% no-repeat; filter: drop-shadow(0 5px 0 #cfe0d6); }
.be .be-principios > li:nth-child(even) { justify-self: end; }

.be .be-agendamentoRapido { background: #fff; }
.be .be-rapido { display: grid; gap: 1.5rem; }
.be .be-rapido .be-foto { width: 82%; height: 13rem; margin-left: var(--be-fora); border-radius: 0 7rem 7rem 0; }
.be .be-rapido .be-foto img { object-position: 60% 40%; }
.be .be-rapido .be-botao { margin-top: 1.25rem; }

.be .be-depoimentos { background: #fff; }
.be .be-falas { display: grid; gap: 1.5rem; margin-top: 1.5rem; }
.be .be-falas > li { padding-left: 1.1rem; border-left: .7rem solid var(--d-accent); }
.be .be-falas blockquote { font-size: 1.15rem; }
.be .be-falas p { display: flex; flex-wrap: wrap; gap: .25rem .75rem; margin-top: .5rem; color: var(--d-muted); }

.be .be-contato { background: var(--d-accent); color: var(--d-accent-ink); }
.be .be-contato-grade { display: grid; gap: 2rem; }
.be .be-contato .be-foto { order: 2; height: 12rem; margin-inline: var(--be-fora); }
.be .be-contato .be-titulo { font-size: clamp(2.6rem, 12vw, 5.5rem); }
.be .be-contato .be-botao { border-color: var(--d-accent-ink); background: var(--d-accent-ink); color: var(--d-accent); }
.be .be-contato .be-botao-linha { background: transparent; color: var(--d-accent-ink); }
.be .be-rodape { padding-block: 1.75rem 2.25rem; }
.be .be-contato .be-foto + * { order: 1; }
.be .be-rodape-nome { font-family: var(--d-display); font-size: 1.3rem !important; }

@media (min-width: 40rem) { .be .be-passada { min-width: 20rem; } }
@media (min-width: 56rem) {
  .be .be-hero-peca .be-foto { height: 19rem; }
  .be .be-nome { margin-top: -5rem; font-size: calc(var(--d-hero-escala) * min(7.5rem, 17.5rem / var(--be-linhas), (var(--be-util) - 28rem) / ((max(4.6, var(--be-linha)) * var(--be-l) + 1.4) * max(1, var(--d-hero-escala))))); }
  .be .be-passada { min-width: calc(16rem - var(--be-fora)); padding-left: calc(-1 * var(--be-fora)); }
  .be .be-hero-grade { display: grid; }
  .be .be-hero-peca, .be .be-hero-texto { grid-area: 1 / 1; min-width: 0; }
  .be .be-hero-texto { position: relative; justify-self: end; align-self: start; width: 25rem; max-width: 25rem; margin-top: 23.5rem; padding-top: 0; }
  .be .be-servicos-topo { grid-template-columns: 1.3fr 1fr; align-items: center; }
  .be .be-servicos .be-foto { height: 12rem; margin-left: 0; }
  .be .be-lista { gap: 1.75rem; }
  .be .be-servico { width: calc(50vw + 16rem); }
  .be .be-servico-topo { padding: 1.4rem 2.4rem 1.4rem calc(-1 * var(--be-fora)); }
  .be .be-servico:nth-child(even) .be-servico-topo { padding: 1.4rem calc(-1 * var(--be-fora)) 1.4rem 2.4rem; }
  .be .be-servico-texto { max-width: none; padding-left: calc(-1 * var(--be-fora)); }
  .be .be-servico:nth-child(even) .be-servico-texto { padding-left: 2.4rem; }
  .be .be-servico h3 { font-size: 1.9rem; }
  .be .be-servico .be-preco { font-size: 1.5rem; }
  .be .be-passos { grid-template-columns: repeat(3, 1fr); gap: 3rem; }
  .be .be-equipe-lista { grid-template-columns: repeat(3, 1fr); gap: 0; }
  .be .be-equipe .be-foto { height: 25rem; }
  .be .be-principios { grid-template-columns: repeat(3, 1fr); gap: 2rem; }
  .be .be-principios > li { position: relative; isolation: isolate; display: grid; gap: .3rem; align-content: center; width: 94%; min-height: 10rem; padding: 1.5rem 2.2rem; text-align: center; }
.be .be-principios > li::before { content: ""; position: absolute; z-index: -1; inset: -2.6rem -1.4rem; background: ${NUVEM}, linear-gradient(#fff, #fff) 50% 50% / 62% 46% no-repeat; filter: drop-shadow(0 5px 0 #cfe0d6); }
  .be .be-principios > li:nth-child(even) { margin-top: 3rem; justify-self: auto; }
  .be .be-rapido { grid-template-columns: 1.2fr 1fr; gap: 4rem; align-items: center; }
  .be .be-rapido .be-foto { width: auto; height: 22rem; border-radius: 0 12rem 12rem 0; }
  .be .be-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .be .be-contato-grade { grid-template-columns: 1.1fr 1fr; gap: 4rem; align-items: center; }
  .be .be-contato .be-foto { height: 30rem; margin-left: 0; }
}
`;
