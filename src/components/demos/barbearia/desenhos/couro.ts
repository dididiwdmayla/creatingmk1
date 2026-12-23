/**
 * `couro`: a tira em que se assenta a navalha. O nome é marcado a fogo nela,
 * de baixo para cima, na altura da tela; os serviços vão e voltam num
 * pesponto só; a página fecha na ponta da tira, com o furo.
 *
 * O couro é matéria fixa (tinta queimada `--queimado` sobre `--couro`), então
 * a cor de destaque trocada pelo operador nunca apaga texto sobre ele.
 */
const GRAO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8 .5' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2 0 0 0 0 .07 0 0 0 0 .03 0 0 0 .7 -.34'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23g)'/%3E%3C/svg%3E")`;

export const COURO_CSS = `
.be { --couro: var(--d-accent-2); --queimado: #1a0702; --linha: #f6dcb6; --lona: var(--d-accent-3); --grao: ${GRAO}; }
.be .be-titulo { font-size: clamp(1.9rem, 6vw, 3.5rem); line-height: 1.05; }

/* Abertura: a tira desce do teto e ocupa a altura da tela. */
.be .be-hero { display: grid; grid-template: auto 1fr / 53% 1fr; gap: 1rem 1.1rem; height: max(41rem, min(100svh, 58rem)); padding: 4.25rem var(--goteira) 1.75rem 0; background: radial-gradient(120% 70% at 85% 20%, #4d2318, transparent), var(--d-bg); }
.be .be-topo-cidade { display: none; }
.be[data-be-porte="medio"] .be-hero { grid-template-columns: 42% 1fr; }
.be .be-peca { container-type: size; position: relative; grid-row: 1 / 3; margin: -4.25rem 0 0; padding-block: 3.6rem 6.5rem; filter: drop-shadow(0 1.2rem 1.4rem rgb(0 0 0 / .5)); }
.be .be-peca::before { content: ""; position: absolute; inset: 0; border-radius: 0 0 50% 50% / 0 0 6rem 6rem; background: radial-gradient(circle at 50% calc(100% - 3.1rem), var(--d-bg) .62rem, #6d3a18 .68rem .95rem, transparent 1rem), var(--grao), linear-gradient(90deg, #8a4d22, var(--couro) 7%, #d3935b 42%, #c68148 91%, #7f431c); }
.be .be-peca::after { content: ""; position: absolute; inset: 0 .7rem 1rem; border: dashed var(--linha); border-width: 0 2px 2px; border-radius: 0 0 50% 50% / 0 0 5.4rem 5.4rem; opacity: .85; }
.be .be-nome { --base: calc(80cqw / (var(--linhas) * .98)); --av: .6; position: absolute; z-index: 1; inset: 3.4rem 0 6.4rem; display: grid; align-content: center; writing-mode: vertical-rl; transform: rotate(180deg); font-size: min(calc(var(--base) * var(--d-hero-escala)), calc((100cqh - 1rem) / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); line-height: .98; color: var(--queimado); text-shadow: 0 -1px 0 rgb(255 226 186 / .5), 0 0 .09em rgb(70 22 4 / .55); }
.be .be-linha { width: auto; height: fit-content; }
.be[data-be-alinha="centro"] .be-linha { margin: auto 0; }
.be[data-be-alinha="direita"] .be-linha { margin: auto 0 0; }
.be .be-nome { overflow: hidden; }
.be .be-nome::after { content: ""; position: absolute; z-index: -1; inset: 0; opacity: 0; background: linear-gradient(transparent 30%, rgb(255 236 206 / .5) 50%, transparent 70%); }
.be .be-hero > .be-quadro { height: min(44svh, 24rem); border-radius: var(--d-radius); }
.be .be-hero > .be-quadro img { object-position: 62% 50%; filter: sepia(.45) saturate(1.2) brightness(.92); }
.be .be-hero-texto { display: grid; align-content: end; gap: .9rem; min-width: 0; }
.be .be-slogan { font-family: var(--d-display); font-size: clamp(1.45rem, 6.4vw, 2.6rem); line-height: 1.08; }
.be .be-hero-p, .be .be-apoio { font-size: 1rem; line-height: 1.45; color: var(--d-muted); }
.be .be-hero .be-botao { width: 100%; padding-inline: .75rem; }

/* O avesso da tira: lona crua. */
.be .be-filosofia { background: repeating-linear-gradient(0deg, rgb(90 70 40 / .09) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgb(90 70 40 / .09) 0 1px, transparent 1px 4px), var(--lona); color: var(--queimado); }
.be .be-filosofia .be-titulo { max-width: 22ch; font-family: var(--d-corpo); font-size: 1.25rem; font-weight: 600; line-height: 1.3; }
.be .be-filosofia-lista { display: grid; gap: 1.6rem; margin-top: 1.9rem; }
.be .be-filosofia h3 { font-size: clamp(2.3rem, 11vw, 4.4rem); line-height: .98; }
.be .be-filosofia .be-item-texto { max-width: 34ch; margin-top: .45rem; }

/* Serviços: um pesponto só, que vai e volta sobre o couro. */
.be .be-servicos { padding-top: 0; background: var(--grao), linear-gradient(90deg, #bd7740, var(--couro) 14%, #cf8c53 55%, #c17b44); color: var(--queimado); }
.be .be-servicos .be-caixa { display: flex; flex-direction: column; }
.be .be-servicos .be-quadro { order: -1; height: 12.5rem; margin: 0 calc(-1 * var(--goteira)) 2.25rem; }
.be .be-servicos .be-quadro img { object-position: 50% 42%; }
.be .be-servicos-lista { margin-top: 1.6rem; }
.be .be-servicos-lista li { padding: 1.35rem 1.35rem 1.35rem 0; border: 3px dashed var(--linha); border-width: 3px 3px 3px 0; border-radius: 0 2.6rem 2.6rem 0; margin-right: -.5rem; margin-left: 1.4rem; }
.be .be-servicos-lista li + li { margin-top: -3px; }
.be .be-servicos-lista li:nth-child(even) { padding: 1.35rem 0 1.35rem 1.35rem; border-width: 3px 0 3px 3px; border-radius: 2.6rem 0 0 2.6rem; margin-inline: -.5rem 1.4rem; text-align: right; }
.be .be-servico-linha { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 1rem; }
.be .be-servicos-lista li:nth-child(even) .be-servico-linha { flex-direction: row-reverse; }
.be .be-servicos h3 { font-size: clamp(1.6rem, 6.6vw, 2.4rem); line-height: 1.08; }
.be .be-preco { font-family: var(--d-display); font-size: clamp(1.35rem, 5.4vw, 1.9rem); white-space: nowrap; }
.be .be-servico-texto { margin-top: .3rem; font-weight: 500; line-height: 1.4; }
.be .be-servicos .be-link { align-self: start; margin-top: 1.2rem; }

/* As mãos: faixas de parede a parede, com a etiqueta de couro costurada. */
.be .be-equipe .be-caixa { width: 100%; max-width: none; }
.be .be-equipe .be-titulo { margin-inline: var(--goteira); }
.be .be-equipe-lista { margin-top: 1.6rem; }
.be .be-equipe-lista li { position: relative; padding-bottom: 2.4rem; }
.be .be-equipe-lista li:last-child { padding-bottom: 0; }
.be .be-equipe .be-quadro { height: 14.5rem; }
.be .be-equipe .be-quadro:not([data-be-slot="equipe-3"]) img { filter: sepia(.35) saturate(1.1); }
.be .be-equipe .be-quadro[data-be-slot="equipe-1"][data-be-padrao] img { object-position: 50% 18%; }
.be .be-equipe .be-quadro[data-be-slot="equipe-2"][data-be-padrao] img { object-position: 50% 66%; }
.be .be-equipe .be-quadro[data-be-slot="equipe-3"][data-be-padrao] img { object-position: 50% 56%; }
.be .be-equipe-texto { position: relative; width: min(17.5rem, 78vw); margin: -3.4rem 0 0 var(--goteira); padding: 1rem 1.2rem 1.1rem; border-radius: var(--d-radius); background: var(--grao), linear-gradient(100deg, #c47d46, #d08e56); color: var(--queimado); font-weight: 500; outline: 2px dashed var(--linha); outline-offset: -.45rem; }
.be .be-equipe-lista li:nth-child(even) .be-equipe-texto { margin-left: auto; margin-right: var(--goteira); }
.be .be-equipe h3 { font-size: 1.75rem; line-height: 1.05; }
.be .be-equipe .be-item-sub { font-weight: 700; }
.be .be-equipe .be-link { margin: 1.2rem var(--goteira) 0; }

/* Uma cinta atravessa a foto com a pergunta. */
.be .be-rapido { padding-top: 0; }
.be .be-rapido .be-quadro { height: 19rem; margin-inline: calc(-1 * var(--goteira)); }
.be .be-rapido .be-quadro img { object-position: 50% 40%; }
.be .be-rapido .be-titulo { position: relative; margin: -5.6rem calc(-1 * var(--goteira) - 1rem) 2.2rem; padding: 1.15rem calc(var(--goteira) + 1rem); background: var(--grao), linear-gradient(#a45f2d, var(--couro) 14%, #d08e56 60%, #c47d46 86%, #97531f); color: var(--queimado); transform: rotate(-4deg); box-shadow: 0 .8rem 1.4rem rgb(0 0 0 / .45); }
.be .be-rapido .be-titulo::before { content: ""; position: absolute; inset: .4rem 0; border-block: 2px dashed var(--linha); }
.be .be-rapido .be-lide { max-width: 32ch; margin-bottom: 1.2rem; font-size: 1.15rem; }

.be .be-ritual { background: var(--d-bg-alt); }
.be .be-ritual-frase { font-family: var(--d-display); font-size: clamp(2.2rem, 10vw, 5rem); line-height: 1.04; text-wrap: balance; }
.be .be-ritual-sub { margin-top: 1.2rem; padding-top: 1.2rem; border-top: 2px dashed var(--couro); color: var(--d-muted); }

.be .be-depoimentos blockquote { font-family: var(--d-display); font-size: 1.6rem; line-height: 1.2; }
.be .be-depoimentos-lista { display: grid; gap: 2rem; margin-top: 1.6rem; }
.be .be-depoimentos .be-autor { color: var(--d-muted); }

/* Os três furos da cinta. */
.be .be-passos-lista { position: relative; display: grid; gap: 1.4rem; margin: 1.8rem 0 2rem; padding: 1.2rem 0; }
.be .be-passos-lista::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 4.6rem; border-radius: .5rem .5rem 2.3rem 2.3rem; background: var(--grao), linear-gradient(90deg, #8a4d22, var(--couro) 20%, #d3935b 55%, #8f4f24); }
.be .be-passos-lista li { position: relative; display: grid; grid-template-columns: 4.6rem 1fr; gap: 1.2rem; align-items: center; min-height: 6rem; }
.be .be-passo-numero { display: grid; place-items: center; width: 3rem; height: 3rem; margin-inline: auto; border-radius: 50%; background: #1a0805; color: var(--linha); box-shadow: 0 0 0 .22rem #7a421c, inset 0 .25rem .4rem #000; font-family: var(--d-display); font-size: 1.35rem; }
.be .be-passos h3 { font-size: 1.7rem; line-height: 1.1; }
.be .be-passos .be-item-texto { color: var(--d-muted); }

/* A ponta da tira. */
.be .be-contato { padding-top: 0; }
.be .be-contato .be-caixa { width: min(100% - 1.5rem, 76rem); padding: 2.6rem 1.6rem 8.5rem; border-radius: 0 0 50% 50% / 0 0 9rem 9rem; background: radial-gradient(circle at 50% calc(100% - 3.6rem), var(--d-bg) .95rem, #6d3a18 1.02rem 1.35rem, transparent 1.4rem), var(--grao), linear-gradient(90deg, #8f5024, #c9834b 5%, #d08f57 50%, #c68048 95%, #864a20); color: var(--queimado); }
.be .be-contato .be-caixa::after { content: ""; position: absolute; inset: 0 .75rem 1.1rem; border: dashed var(--linha); border-width: 0 2px 2px; border-radius: 0 0 50% 50% / 0 0 8.2rem 8.2rem; pointer-events: none; }
.be .be-contato .be-dados { margin: 1.5rem 0; }
.be .be-contato .be-acoes { position: relative; z-index: 1; }
.be .be-contato .be-botao { background: var(--queimado); color: var(--linha); }
.be .be-contato .be-quadro { width: 9rem; height: 9rem; margin: 1.8rem auto 0; border-radius: 50%; border: 2px dashed var(--linha); padding: .4rem; }
.be .be-contato .be-quadro img { border-radius: 50%; }
.be .be-rodape { padding-top: 2.5rem; color: var(--d-muted); text-align: center; }
.be .be-rodape-nome { font-family: var(--d-display); font-size: 1.5rem; color: var(--d-text); }

@media (min-width: 40rem) {
  .be .be-hero.be-hero { grid-template-columns: clamp(15rem, 38%, 24rem) 1fr; column-gap: 2rem; }
}
@media (min-width: 64rem) {
  /* Na tela larga a tira deita e atravessa a sala. */
  .be .be-topo-cidade { display: block; }
  .be .be-hero.be-hero { grid-template: 1fr auto / 1fr 46%; column-gap: 4rem; height: max(44rem, min(100svh, 62rem)); padding: 5.5rem var(--goteira) 3.5rem; }
  .be .be-peca { grid-area: 2 / 1 / 3 / 3; z-index: 1; height: 17rem; margin: 0 5vw 0 calc(-1 * var(--goteira)); padding: 0; }
  .be .be-peca::before { border-radius: 0 8.5rem 8.5rem 0; background: radial-gradient(circle at calc(100% - 5rem) 50%, var(--d-bg) 1rem, #6d3a18 1.1rem 1.5rem, transparent 1.56rem), var(--grao), linear-gradient(#8a4d22, var(--couro) 9%, #d3935b 42%, #c68148 89%, #7f431c); }
  .be .be-peca::after { inset: .8rem 1.1rem .8rem 0; border-width: 2px 2px 2px 0; border-radius: 0 7.7rem 7.7rem 0; }
  .be .be-nome { inset: 0 9rem 0 var(--goteira); writing-mode: horizontal-tb; transform: none; font-size: min(calc(min(12rem, 14.5rem / var(--linhas)) * var(--d-hero-escala)), calc((100cqw - 9rem - var(--goteira)) / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); }
  .be .be-linha { width: fit-content; }
  .be[data-be-alinha="centro"] .be-linha { margin: 0 auto; }
  .be[data-be-alinha="direita"] .be-linha { margin: 0 0 0 auto; }
  .be .be-nome::after { background: linear-gradient(90deg, transparent 30%, rgb(255 236 206 / .5) 50%, transparent 70%); }
  .be .be-hero > .be-quadro { grid-area: 1 / 2; height: calc(100% + 5rem); }
  .be .be-hero-texto { grid-area: 1 / 1; align-content: center; gap: 1.2rem; max-width: 34rem; }
  .be .be-hero-p { font-size: 1.2rem; }
  .be .be-hero .be-botao { width: auto; padding-inline: 1.8rem; }
  .be .be-filosofia-lista { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  .be .be-servicos { padding-top: var(--d-sec-y); }
  .be .be-servicos .be-caixa { display: grid; grid-template-columns: 24rem 1fr; column-gap: 4rem; align-items: start; }
  .be .be-servicos .be-quadro { grid-area: 1 / 1 / 4 / 2; height: 100%; min-height: 34rem; margin: 0; border-radius: var(--d-radius); }
  .be .be-equipe .be-caixa { width: min(100% - 2 * var(--goteira), 76rem); }
  .be .be-equipe .be-titulo { margin-inline: 0; }
  .be .be-equipe-lista { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
  .be .be-equipe-lista li { padding: 0; }
  .be .be-equipe .be-quadro { height: 26rem; }
  .be .be-equipe .be-equipe-lista li .be-equipe-texto { width: auto; margin: -4rem 1rem 0; }
  .be .be-equipe .be-link { margin-inline: 0; }
  .be .be-rapido .be-quadro { height: 30rem; }
  .be .be-rapido .be-titulo { margin: -9rem -2rem 4rem; padding-left: calc(var(--goteira) + 4vw); font-size: 4rem; transform: rotate(-2deg); }
  .be .be-passos-lista { grid-template-columns: repeat(3, 1fr); gap: 2rem; padding: 0; }
  .be .be-passos-lista::before { inset: 0 0 auto; width: auto; height: 4.6rem; border-radius: .5rem 2.3rem 2.3rem .5rem; background: var(--grao), linear-gradient(#8a4d22, var(--couro) 20%, #d3935b 55%, #8f4f24); }
  .be .be-passos-lista li { grid-template: 4.6rem auto / 1fr; align-items: start; }
  .be .be-passo-numero { align-self: center; margin-inline: 1.2rem; }
  .be .be-contato .be-caixa { width: min(100% - 2 * var(--goteira), 52rem); padding: 4rem 5rem 10rem; }
  .be .be-contato .be-dados { grid-template-columns: 1fr 1fr; gap: 1.5rem 2rem; }
}

/* Movimento: a luz corre a tira para cima e para baixo, como a navalha. */
@media (prefers-reduced-motion: no-preference) {
  @keyframes be-afia { 0%, 100% { transform: translateY(30%); opacity: 0; } 10%, 90% { opacity: 1; } 50% { transform: translateY(-30%); opacity: 1; } }
  .be:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .be-nome::after { animation: be-afia 3.4s .5s ease-in-out 2; }
  @keyframes be-afia-deitada { 0%, 100% { transform: translateX(-30%); opacity: 0; } 10%, 90% { opacity: 1; } 50% { transform: translateX(30%); opacity: 1; } }
  @media (min-width: 64rem) { .be:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .be-nome::after { animation-name: be-afia-deitada; } }
}
`;
