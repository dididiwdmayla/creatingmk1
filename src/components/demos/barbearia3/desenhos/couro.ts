/**
 * `couro`: a tira em que se assenta a navalha, em couro preto, pendurada numa
 * parede rosa de cal. O nome é estampado nela, de baixo para cima, na altura
 * da tela; os serviços vão e voltam num pesponto só; a página fecha na ponta
 * da tira, com o ilhós.
 *
 * O couro é matéria fixa (estampa crua sobre preto), então a cor de destaque
 * trocada pelo operador nunca apaga texto sobre ele.
 */
const GRAO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8 .5' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 -.24'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23g)'/%3E%3C/svg%3E")`;

export const COURO_CSS = `
.bb { --couro: var(--d-accent-2); --estampa: #f7ead6; --linha: #d9b98f; --lona: var(--d-accent-3); --grao: ${GRAO}; }
.bb .bb-titulo { font-size: clamp(1.9rem, 6vw, 3.5rem); line-height: 1.05; }

/* Abertura: a tira desce do teto e ocupa a altura da tela. */
.bb .bb-hero { display: grid; grid-template: auto 1fr / 53% 1fr; gap: 1rem 1.1rem; height: max(41rem, min(100svh, 58rem)); padding: 4.25rem var(--goteira) 1.75rem 0; background: radial-gradient(70% 40% at 92% 12%, rgb(255 255 255 / .28), transparent), radial-gradient(60% 40% at 70% 88%, rgb(160 70 60 / .16), transparent), var(--d-bg); }
.bb .bb-topo-cidade { display: none; }
.bb[data-bb-porte="medio"] .bb-hero { grid-template-columns: 42% 1fr; }
.bb .bb-peca { container-type: size; position: relative; grid-row: 1 / 3; margin: -4.25rem 0 0; padding-block: 3.6rem 6.5rem; filter: drop-shadow(.5rem 1rem .9rem rgb(94 32 30 / .5)); }
.bb .bb-peca::before { content: ""; position: absolute; inset: 0; border-radius: 0 0 50% 50% / 0 0 6rem 6rem; background: radial-gradient(circle at 50% calc(100% - 3.1rem), var(--d-bg) .62rem, #b9b4aa .68rem .95rem, transparent 1rem), var(--grao), linear-gradient(90deg, #101113, var(--couro) 7%, #3b3e44 42%, #26282c 91%, #0d0e10); }
.bb .bb-peca::after { content: ""; position: absolute; inset: 0 .7rem 1rem; border: dashed var(--linha); border-width: 0 2px 2px; border-radius: 0 0 50% 50% / 0 0 5.4rem 5.4rem; opacity: .85; }
.bb .bb-nome { --base: calc(80cqw / (var(--linhas) * .98)); --av: .6; position: absolute; z-index: 1; inset: 3.4rem 0 6.4rem; display: grid; align-content: center; writing-mode: vertical-rl; transform: rotate(180deg); font-size: min(calc(var(--base) * var(--d-hero-escala)), calc((100cqh - 1rem) / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); line-height: .98; color: var(--estampa); text-shadow: 0 0 1px rgb(0 0 0 / .8), .02em -.02em 0 rgb(0 0 0 / .45); }
.bb .bb-linha { width: auto; height: fit-content; }
.bb[data-bb-alinha="centro"] .bb-linha { margin: auto 0; }
.bb[data-bb-alinha="direita"] .bb-linha { margin: auto 0 0; }
.bb .bb-nome { overflow: hidden; }
.bb .bb-nome::after { content: ""; position: absolute; z-index: -1; inset: 0; opacity: 0; background: linear-gradient(transparent 30%, rgb(255 255 255 / .3) 50%, transparent 70%); }
.bb .bb-hero > .bb-quadro { height: min(44svh, 24rem); border-radius: var(--d-radius); }
.bb .bb-hero-texto { display: grid; align-content: end; gap: .9rem; min-width: 0; }
.bb .bb-slogan { font-family: var(--d-display); font-size: clamp(1.45rem, 6.4vw, 2.6rem); line-height: 1.08; }
.bb .bb-hero-p, .bb .bb-apoio { font-size: 1rem; line-height: 1.45; color: var(--d-muted); }
.bb .bb-hero .bb-botao { width: 100%; padding-inline: .75rem; }
/* O botão flutuante mora embaixo, à direita, na coluna do texto: ela termina antes, e quem cede é a foto. */
@media (max-width: 63.99rem) {
  .bb:not([data-bb-sem-zap]) .bb-hero { grid-template-rows: minmax(8rem, 1fr) auto; padding-bottom: 5rem; }
  .bb:not([data-bb-sem-zap]) .bb-hero > .bb-quadro { height: 100%; max-height: min(44svh, 24rem); }
}

/* O avesso da tira: lona crua. */
.bb .bb-filosofia { background: repeating-linear-gradient(0deg, rgb(120 90 60 / .1) 0 1px, transparent 1px 4px), repeating-linear-gradient(90deg, rgb(120 90 60 / .1) 0 1px, transparent 1px 4px), var(--lona); color: var(--d-text); }
.bb .bb-filosofia .bb-titulo { max-width: 22ch; font-family: var(--d-corpo); font-size: 1.25rem; font-weight: 600; line-height: 1.3; }
.bb .bb-filosofia-lista { display: grid; gap: 1.6rem; margin-top: 1.9rem; }
.bb .bb-filosofia h3 { font-size: clamp(2.3rem, 11vw, 4.4rem); line-height: .98; }
.bb .bb-filosofia .bb-item-texto { max-width: 34ch; margin-top: .45rem; }

/* Serviços: um pesponto só, que vai e volta sobre o couro. */
.bb .bb-servicos { padding-top: 0; background: var(--grao), linear-gradient(90deg, #1c1d20, var(--couro) 14%, #303338 55%, #222427); color: var(--estampa); }
.bb .bb-servicos .bb-caixa { display: flex; flex-direction: column; }
.bb .bb-servicos .bb-quadro { order: -1; height: 12.5rem; margin: 0 calc(-1 * var(--goteira)) 2.25rem; }
.bb .bb-servicos .bb-quadro img { object-position: 50% 42%; }
.bb .bb-servicos-lista { margin-top: 1.6rem; }
.bb .bb-servicos-lista li { padding: 1.35rem 1.35rem 1.35rem 0; border: 3px dashed var(--linha); border-width: 3px 3px 3px 0; border-radius: 0 2.6rem 2.6rem 0; margin-right: -.5rem; margin-left: 1.4rem; }
.bb .bb-servicos-lista li + li { margin-top: -3px; }
.bb .bb-servicos-lista li:nth-child(even) { padding: 1.35rem 0 1.35rem 1.35rem; border-width: 3px 0 3px 3px; border-radius: 2.6rem 0 0 2.6rem; margin-inline: -.5rem 1.4rem; text-align: right; }
.bb .bb-servico-linha { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0 1rem; }
.bb .bb-servicos-lista li:nth-child(even) .bb-servico-linha { flex-direction: row-reverse; }
.bb .bb-servicos h3 { font-size: clamp(1.6rem, 6.6vw, 2.4rem); line-height: 1.08; }
.bb .bb-preco { font-family: var(--d-display); font-size: clamp(1.35rem, 5.4vw, 1.9rem); white-space: nowrap; }
.bb .bb-servico-texto { margin-top: .3rem; font-weight: 500; line-height: 1.4; }
.bb .bb-servicos .bb-link { align-self: start; margin-top: 1.2rem; }

/* As mãos: faixas de parede a parede, com a etiqueta de couro costurada. */
.bb .bb-equipe .bb-caixa { width: 100%; max-width: none; }
.bb .bb-equipe .bb-titulo { margin-inline: var(--goteira); }
.bb .bb-equipe-lista { margin-top: 1.6rem; }
.bb .bb-equipe-lista li { position: relative; padding-bottom: 2.4rem; }
.bb .bb-equipe-lista li:last-child { padding-bottom: 0; }
.bb .bb-equipe .bb-quadro { height: 14.5rem; }
.bb .bb-equipe-texto { position: relative; width: min(17.5rem, 78vw); margin: -3.4rem 0 0 var(--goteira); padding: 1rem 1.2rem 1.1rem; border-radius: var(--d-radius); background: var(--grao), linear-gradient(100deg, #222428, #34373c); color: var(--estampa); font-weight: 500; outline: 2px dashed var(--linha); outline-offset: -.45rem; }
.bb .bb-equipe-lista li:nth-child(even) .bb-equipe-texto { margin-left: auto; margin-right: var(--goteira); }
.bb .bb-equipe h3 { font-size: 1.75rem; line-height: 1.05; }
.bb .bb-equipe .bb-item-sub { font-weight: 700; }
.bb .bb-equipe .bb-link { margin: 1.2rem var(--goteira) 0; }

/* Uma cinta atravessa a foto com a pergunta. */
.bb .bb-rapido { padding-top: 0; }
.bb .bb-rapido .bb-quadro { height: 19rem; margin-inline: calc(-1 * var(--goteira)); }
.bb .bb-rapido .bb-quadro img { object-position: 50% 40%; }
.bb .bb-rapido .bb-titulo { position: relative; margin: -5.6rem calc(-1 * var(--goteira) - 1rem) 2.2rem; padding: 1.15rem calc(var(--goteira) + 1rem); background: var(--grao), linear-gradient(#17181b, var(--couro) 14%, #34373c 60%, #222428 86%, #111214); color: var(--estampa); transform: rotate(-4deg); box-shadow: 0 .8rem 1.2rem rgb(94 32 30 / .45); }
.bb .bb-rapido .bb-titulo::before { content: ""; position: absolute; inset: .4rem 0; border-block: 2px dashed var(--linha); }
.bb .bb-opcao input:checked + span { border-color: var(--couro); background: var(--couro); color: var(--estampa); }
.bb .bb-escolha .bb-botao { width: 100%; }
.bb .bb-rapido .bb-lide { max-width: 32ch; margin-bottom: 1.2rem; font-size: 1.15rem; }

.bb .bb-ritual { background: var(--d-bg-alt); }
.bb .bb-ritual-frase { font-family: var(--d-display); font-size: clamp(2.2rem, 10vw, 5rem); line-height: 1.04; text-wrap: balance; }
.bb .bb-ritual-sub { margin-top: 1.2rem; padding-top: 1.2rem; border-top: 2px dashed currentColor; color: var(--d-muted); }

.bb .bb-depoimentos blockquote { font-family: var(--d-display); font-size: 1.6rem; line-height: 1.2; }
.bb .bb-depoimentos-lista { display: grid; gap: 2rem; margin-top: 1.6rem; }
.bb .bb-depoimentos .bb-autor { color: var(--d-muted); }

/* Os três furos da cinta. */
.bb .bb-passos-lista { position: relative; display: grid; gap: 1.4rem; margin: 1.8rem 0 2rem; padding: 1.2rem 0; }
.bb .bb-passos-lista::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 4.6rem; border-radius: .5rem .5rem 2.3rem 2.3rem; background: var(--grao), linear-gradient(90deg, #101113, var(--couro) 20%, #3b3e44 55%, #141518); }
.bb .bb-passos-lista li { position: relative; display: grid; grid-template-columns: 4.6rem 1fr; gap: 1.2rem; align-items: center; min-height: 6rem; }
.bb .bb-passo-numero { display: grid; place-items: center; width: 3rem; height: 3rem; margin-inline: auto; border-radius: 50%; background: #f3e6d2; color: #1c1d20; box-shadow: 0 0 0 .22rem #b9b4aa; font-family: var(--d-display); font-size: 1.35rem; }
.bb .bb-passos h3 { font-size: 1.7rem; line-height: 1.1; }
.bb .bb-passos .bb-item-texto { color: var(--d-muted); }

/* A ponta da tira. */
.bb .bb-contato { padding-top: 0; }
.bb .bb-contato .bb-caixa { width: min(100% - 1.5rem, 76rem); padding: 2.6rem 1.6rem 8.5rem; border-radius: 0 0 50% 50% / 0 0 9rem 9rem; background: radial-gradient(circle at 50% calc(100% - 3.6rem), var(--d-bg) .95rem, #b9b4aa 1.02rem 1.35rem, transparent 1.4rem), var(--grao), linear-gradient(90deg, #121316, #2a2c30 5%, #35383d 50%, #27292d 95%, #0f1012); color: var(--estampa); }
.bb .bb-contato .bb-caixa::after { content: ""; position: absolute; inset: 0 .75rem 1.1rem; border: dashed var(--linha); border-width: 0 2px 2px; border-radius: 0 0 50% 50% / 0 0 8.2rem 8.2rem; pointer-events: none; }
.bb .bb-contato .bb-dados { margin: 1.5rem 0; }
.bb .bb-contato .bb-acoes { position: relative; z-index: 1; }
.bb :is(.bb-contato, .bb-servicos) .bb-botao { background: var(--estampa); color: #1c1d20; }
.bb .bb-contato .bb-quadro { width: 9rem; height: 9rem; margin: 1.8rem auto 0; border-radius: 50%; border: 2px dashed var(--linha); padding: .4rem; }
.bb .bb-contato .bb-quadro img { border-radius: 50%; }
.bb .bb-rodape { padding-top: 2.5rem; color: var(--d-muted); text-align: center; }
.bb .bb-rodape-nome { font-family: var(--d-display); font-size: 1.5rem; color: var(--d-text); }

@media (min-width: 40rem) {
  .bb .bb-hero.bb-hero { grid-template-columns: clamp(15rem, 38%, 24rem) 1fr; column-gap: 2rem; }
}
@media (min-width: 64rem) {
  /* Na tela larga a tira deita e atravessa a sala. */
  .bb .bb-topo-cidade { display: block; }
  .bb .bb-hero.bb-hero { grid-template: 1fr auto / 1fr 46%; column-gap: 4rem; height: max(44rem, min(100svh, 62rem)); padding: 5.5rem var(--goteira) 3.5rem; }
  .bb .bb-peca { grid-area: 2 / 1 / 3 / 3; z-index: 1; height: 17rem; margin: 0 5vw 0 calc(-1 * var(--goteira)); padding: 0; }
  .bb .bb-peca::before { border-radius: 0 8.5rem 8.5rem 0; background: radial-gradient(circle at calc(100% - 5rem) 50%, var(--d-bg) 1rem, #b9b4aa 1.1rem 1.5rem, transparent 1.56rem), var(--grao), linear-gradient(#101113, var(--couro) 9%, #3b3e44 42%, #26282c 89%, #0d0e10); }
  .bb .bb-peca::after { inset: .8rem 1.1rem .8rem 0; border-width: 2px 2px 2px 0; border-radius: 0 7.7rem 7.7rem 0; }
  .bb .bb-nome { inset: 0 9rem 0 var(--goteira); writing-mode: horizontal-tb; transform: none; font-size: min(calc(min(12rem, 14.5rem / var(--linhas)) * var(--d-hero-escala)), calc((100cqw - 9rem - var(--goteira)) / (var(--maior) * (var(--av) + var(--espaco)) * var(--folga)))); }
  .bb .bb-linha { width: fit-content; }
  .bb[data-bb-alinha="centro"] .bb-linha { margin: 0 auto; }
  .bb[data-bb-alinha="direita"] .bb-linha { margin: 0 0 0 auto; }
  .bb .bb-nome::after { background: linear-gradient(90deg, transparent 30%, rgb(255 255 255 / .3) 50%, transparent 70%); }
  .bb .bb-hero > .bb-quadro { grid-area: 1 / 2; height: calc(100% + 5rem); }
  .bb .bb-hero-texto { grid-area: 1 / 1; align-content: center; gap: 1.2rem; max-width: 34rem; }
  .bb .bb-hero-p { font-size: 1.2rem; }
  .bb .bb-hero .bb-botao { width: auto; padding-inline: 1.8rem; }
  .bb .bb-filosofia-lista { grid-template-columns: repeat(2, 1fr); gap: 2.5rem; }
  .bb .bb-servicos { padding-top: var(--d-sec-y); }
  .bb .bb-servicos .bb-caixa { display: grid; grid-template-columns: 24rem 1fr; column-gap: 4rem; align-items: start; }
  .bb .bb-servicos .bb-quadro { grid-area: 1 / 1 / 4 / 2; height: 100%; min-height: 34rem; margin: 0; border-radius: var(--d-radius); }
  .bb .bb-equipe .bb-caixa { width: min(100% - 2 * var(--goteira), 76rem); }
  .bb .bb-equipe .bb-titulo { margin-inline: 0; }
  .bb .bb-equipe-lista { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
  .bb .bb-equipe-lista li { padding: 0; }
  .bb .bb-equipe .bb-quadro { height: 26rem; }
  .bb .bb-equipe .bb-equipe-lista li .bb-equipe-texto { width: auto; margin: -4rem 1rem 0; }
  .bb .bb-equipe .bb-link { margin-inline: 0; }
  .bb .bb-rapido .bb-quadro { height: 30rem; }
  .bb .bb-rapido .bb-titulo { margin: -9rem -2rem 4rem; padding-left: calc(var(--goteira) + 4vw); font-size: 4rem; transform: rotate(-2deg); }
  .bb .bb-passos-lista { grid-template-columns: repeat(3, 1fr); gap: 2rem; padding: 0; }
  .bb .bb-passos-lista::before { inset: 0 0 auto; width: auto; height: 4.6rem; border-radius: .5rem 2.3rem 2.3rem .5rem; background: var(--grao), linear-gradient(#101113, var(--couro) 20%, #3b3e44 55%, #141518); }
  .bb .bb-passos-lista li { grid-template: 4.6rem auto / 1fr; align-items: start; }
  .bb .bb-passo-numero { align-self: center; margin-inline: 1.2rem; }
  .bb .bb-contato .bb-caixa { width: min(100% - 2 * var(--goteira), 52rem); padding: 4rem 5rem 10rem; }
  .bb .bb-contato .bb-dados { grid-template-columns: 1fr 1fr; gap: 1.5rem 2rem; }
}

/* Movimento: a luz corre a tira para cima e para baixo, como a navalha. */
@media (prefers-reduced-motion: no-preference) {
  @keyframes bb-afia { 0%, 100% { transform: translateY(30%); opacity: 0; } 10%, 90% { opacity: 1; } 50% { transform: translateY(-30%); opacity: 1; } }
  .bb:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bb-nome::after { animation: bb-afia 3.4s .5s ease-in-out 2; }
  @keyframes bb-afia-deitada { 0%, 100% { transform: translateX(-30%); opacity: 0; } 10%, 90% { opacity: 1; } 50% { transform: translateX(30%); opacity: 1; } }
  @media (min-width: 64rem) { .bb:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bb-nome::after { animation-name: bb-afia-deitada; } }
}
`;
