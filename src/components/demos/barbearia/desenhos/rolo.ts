/**
 * Rolo: a lona de ferramentas aberta na bancada. O nome é tinta de estêncil na
 * frente do bolso e as ferramentas saem por cima; cada serviço mostra a sua,
 * presa por um elástico; a equipe são retratos guardados nos bolsos. No fim
 * do dia a lona enrola e o contato é o verso de jeans.
 *
 * Movimento só dele: as ferramentas sobem de dentro do bolso.
 */
const TRAMA =
  "repeating-linear-gradient(0deg, #0000 0 2px, #6b430a14 2px 3px), repeating-linear-gradient(90deg, #0000 0 2px, #fff3d014 2px 3px)";
const SARJA =
  "repeating-linear-gradient(45deg, #0000 0 2px, #ffffff0f 2px 3px)";
const COURO = "linear-gradient(90deg, #5f2510, #94431f 22%, #8a3c1b 78%, #5a220f)";
/** Costura horizontal: pesponto claro. */
const PONTO = (cor: string) => `repeating-linear-gradient(90deg, ${cor} 0 9px, #0000 9px 14px)`;

export const ROLO_CSS = `
.be { background: ${TRAMA}, var(--d-bg); --be-jeans: #1c3252; }
.be .be-titulo { font-size: clamp(2.1rem, 9.4vw, 4rem); line-height: 1; text-transform: uppercase; }
.be h3 { font-size: 1.5rem; line-height: 1.05; }
.be .be-lide, .be .be-sub { color: var(--d-muted); }
.be .be-sub { font-weight: 600; }
.be .be-botao { border-radius: .3rem; outline: 2px dashed color-mix(in srgb, var(--d-accent-ink) 75%, #0000); outline-offset: -7px; padding: .85rem 1.5rem; }
.be .be-botao-linha { border-color: var(--d-text); outline: none; }
.be .be-botao:focus-visible { outline: 3px solid var(--d-text); outline-offset: 3px; }
.be .be-nav { background: ${SARJA}, var(--be-jeans); color: #f8edd2; }
.be .be-nav-nome { font-family: var(--d-display); font-weight: 400; text-transform: uppercase; }

.be .be-hero { padding: 1.5rem 0 2.75rem; }
.be .be-hero-peca { position: relative; padding-top: 13.5rem; }
.be .be-bolsos { position: absolute; inset: 0 .4rem auto 39%; height: 19rem; display: flex; justify-content: space-between; }
.be .be-bolsos i { position: relative; flex: 1; }
.be .be-bolsos i:last-child { display: none; }
.be .be-bolsos .be-ferramenta { position: absolute; left: 50%; top: calc(50% + 1.1rem * var(--be-desce, 0)); width: 17.5rem; margin: -2rem 0 0 -8.75rem; transform: rotate(90deg); filter: drop-shadow(4px 0 3px #3a240580); }
.be .be-bolsos i:nth-child(2) { --be-desce: 1; }
.be .be-bolsos i:nth-child(3) { --be-desce: -.4; }
.be .be-bolsos i:nth-child(4) { --be-desce: 2; }
@keyframes be-sobe { from { transform: translateY(6.5rem); } }
@media (prefers-reduced-motion: no-preference) { .be:not([data-d-anim="nenhuma"]) .be-bolsos i { animation: be-sobe .8s calc(.25s + .16s * var(--i)) cubic-bezier(.25,1.3,.5,1) backwards; } }
.be .be-hero .be-foto { position: absolute; left: .45rem; top: .35rem; width: 35.5%; height: 17rem; border: .4rem solid #fdf6e3; transform: rotate(-3deg); box-shadow: 0 5px 12px #3a240580; }
.be .be-hero .be-foto img { object-position: 42% 88%; }
.be { --be-alto: 100rem; }
/* Nome de várias palavras curtas dá linhas altas: a altura também limita o corpo, e o botão fica na tela. */
@media (max-width: 40rem) { .be { --be-alto: max(9rem, 100svh - 38.9rem); } }
@media (max-width: 40rem) and (max-height: 50rem) { .be { --be-alto: max(9rem, 100svh - 33.2rem); } }
.be .be-nome { --be-l: var(--be-letra, .735); position: relative; display: grid; align-content: center; min-height: 12rem; margin-inline: calc(-1 * min(var(--be-gutter) - .5rem, 1rem)); padding: 3.3rem .9rem 1.9rem; text-align: center; text-transform: uppercase; line-height: 1.06; font-size: calc(var(--d-hero-escala) * min(8.5rem, var(--be-alto) / (var(--be-voltas, 1) * 1.06), (min(100vw - 2 * var(--be-gutter), 38rem) - .4rem) / (max(3.2, var(--be-palavra)) * var(--be-l) * max(1, var(--d-hero-escala))))); color: var(--d-text); background: ${PONTO("#1c3252")} 0 2.05rem / 100% 2px no-repeat, linear-gradient(var(--be-jeans), var(--be-jeans)) 0 0 / 100% 1.7rem no-repeat, linear-gradient(#0000 1.7rem, #6b430a59 1.7rem, #0000 2.6rem), ${TRAMA}, var(--d-bg-alt); border-radius: .3rem .3rem .8rem .8rem; box-shadow: 0 8px 14px #3a24054d, inset 0 -2px 0 #a56f1a; }
.be .be-nome::before { content: ""; position: absolute; inset: .85rem 0 auto; height: 2px; background: ${PONTO("#f0b95c")}; }
.be .be-nome::after { content: ""; position: absolute; inset: auto .6rem .55rem; height: 2px; background: ${PONTO("#1c3252")}; }
.be .be-nome-texto { display: block; transform: scaleY(1.28); text-wrap: balance; }
.be .be-nome[data-be-porte="longo"] { font-size: calc(var(--d-hero-escala) * min(6rem, (min(100vw - 2 * var(--be-gutter), 38rem) - .4rem) / (max(4.4, var(--be-palavra)) * var(--be-l) * max(1, var(--d-hero-escala))))); }
.be .be-nome[data-be-porte="longo"] .be-nome-texto { transform: none; line-height: .98; }
.be .be-hero-texto { padding-top: 1.6rem; }
.be .be-hero-slogan, .be .be-hero-apoio { font-family: var(--d-display); font-size: clamp(1.55rem, 6.6vw, 2.5rem); line-height: 1.08; }
.be .be-hero-cidade { color: var(--d-muted); font-weight: 600; }
.be .be-hero .be-acoes { display: grid; justify-items: start; gap: .4rem; width: 100%; }
.be .be-hero .be-botao:first-child:not(.be-botao-linha) { width: 100%; box-sizing: border-box; min-height: 3.6rem; font-size: 1.1rem; }
/* De ponta a ponta ele passaria por baixo do botão flutuante. */
@media (max-width: 40rem) { .be .be-hero .be-botao:first-child:not(.be-botao-linha) { width: auto; max-width: calc(100vw - var(--be-gutter) - 10.25rem); } }
.be .be-hero .be-botao-linha { padding-inline: 0; border: 0; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: .3em; }
@media (max-width: 40rem) and (max-height: 50rem) { .be .be-hero-texto :is(.be-hero-p, .be-hero-cidade) { order: 1; } }

.be .be-servicos { padding-top: 2.5rem; border-top: 1.7rem solid var(--be-jeans); background: ${PONTO("#1c3252")} 0 .5rem / 100% 2px no-repeat, ${TRAMA}, var(--d-bg-alt); }
.be .be-servicos-topo { display: grid; gap: 1.25rem; }
.be .be-servicos .be-foto { height: 8.5rem; border: .4rem solid #fdf6e3; transform: rotate(1.2deg); box-shadow: 0 5px 12px #3a240566; }
.be .be-lista { margin-top: .75rem; }
.be .be-servico { padding-block: 1.4rem 1.35rem; background: ${PONTO("#7a4d0c")} 0 100% / 100% 2px no-repeat; }
.be .be-elastico { position: relative; padding: .45rem 0; }
.be .be-elastico .be-ferramenta { display: block; width: 100%; max-height: 4.6rem; filter: drop-shadow(0 4px 3px #3a240580); }
.be .be-elastico::after { content: ""; position: absolute; left: 60%; top: 0; bottom: 0; width: 1.6rem; border-radius: .2rem; background: linear-gradient(90deg, #0000 3px, #f0b95c 3px 4px, #0000 4px calc(100% - 4px), #f0b95c calc(100% - 4px) calc(100% - 3px), #0000 0), repeating-linear-gradient(0deg, #ffffff1f 0 1px, #0000 1px 4px), var(--be-jeans); box-shadow: 0 3px 5px #3a240580; }
.be .be-servico:nth-child(even) .be-elastico { transform: scaleX(-1); }
.be .be-servico-topo { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; margin-top: .8rem; }
.be .be-preco { font-family: var(--d-display); font-size: 1.5rem; }
.be .be-servico-texto { margin-top: .25rem; max-width: 34rem; line-height: 1.4; }

.be .be-passos { position: relative; display: grid; gap: 1.5rem; margin-top: 1.75rem; padding: 1.5rem 0 2.75rem; }
.be .be-passos::before { content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 4.2rem; background: linear-gradient(90deg, #0000 .38rem, #f0b95c80 .38rem .48rem, #0000 .48rem calc(100% - .48rem), #f0b95c80 calc(100% - .48rem) calc(100% - .38rem), #0000 0), ${COURO}; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 1.8rem), 50% 100%, 0 calc(100% - 1.8rem)); }
.be .be-passos > li { position: relative; display: grid; grid-template-columns: 4.2rem 1fr; gap: 1.25rem; align-items: center; min-height: 5.5rem; }
.be .be-passo-numero { justify-self: center; display: grid; place-items: center; width: 2.75rem; height: 2.75rem; border-radius: 50%; background: var(--d-bg-elev); color: var(--d-text); font-family: var(--d-display); font-size: 1.5rem; box-shadow: 0 0 0 .25rem #c9d0d0, 0 0 0 .32rem #5d6a70, inset 0 3px 4px #3a240566; }
.be .be-passos p { margin-top: .2rem; }

.be .be-equipe { border-top: 1.7rem solid var(--be-jeans); background: ${PONTO("#1c3252")} 0 .5rem / 100% 2px no-repeat, ${TRAMA}, var(--d-bg-alt); }
.be .be-equipe-lista { display: grid; gap: 2rem; margin-top: 1.5rem; }
.be .be-equipe .be-foto { width: 74%; height: 13rem; margin-inline: 8% auto; border: .4rem solid #fdf6e3; border-bottom: 0; transform: rotate(-2deg); box-shadow: 0 5px 12px #3a240580; }
.be .be-equipe-lista > li:nth-child(even) .be-foto { margin-inline: auto 8%; transform: rotate(2deg); }
.be .be-equipe .be-foto img { object-position: 50% 25%; }
.be .be-equipe [data-be-foto="equipe-2"] img { object-position: 50% 88%; }
.be .be-equipe-texto { position: relative; display: grid; gap: .25rem; margin-top: -2.75rem; padding: 2rem 1.25rem 1.5rem; border-radius: .2rem .2rem 1.6rem 1.6rem; background: ${PONTO("#7a4d0c")} 0 1.35rem / 100% 2px no-repeat, linear-gradient(var(--be-jeans), var(--be-jeans)) 0 0 / 100% 1rem no-repeat, ${TRAMA}, var(--d-bg); box-shadow: 0 5px 10px #3a240559; }
.be .be-equipe-texto p { line-height: 1.4; }

.be .be-agendamentoRapido { background: ${SARJA}, var(--be-jeans); color: #f8edd2; }
.be .be-rapido { display: grid; gap: 1.5rem; }
.be .be-rapido .be-lide { color: #e6d9ba; }
.be .be-rapido .be-foto { height: 13.5rem; padding: .7rem; background: var(--d-bg); }
.be .be-rapido .be-foto::after { content: ""; position: absolute; inset: .28rem; border: 2px dashed #1c3252; }
.be .be-rapido .be-foto img { object-position: 60% 42%; }
.be .be-rapido .be-botao { margin-top: 1.25rem; border-color: #f0b95c; background: #f0b95c; color: #1f1608; outline-color: #1f160899; }

.be .be-filosofia .be-caixa { position: relative; }
.be .be-filosofia .be-caixa::before { content: ""; position: absolute; inset: 0; background: linear-gradient(90deg, #e9dcba, #fffaf0 6% 94%, #e9dcba); box-shadow: 0 6px 12px #3a240559; }
.be .be-filosofia .be-caixa { padding: 2.4rem 1.6rem; box-sizing: border-box; }
.be .be-filosofia .be-caixa::after { content: ""; position: absolute; inset: .7rem -.3rem; border-block: 2px dashed #7f3518; pointer-events: none; }
.be .be-filosofia .be-cabeca, .be .be-filosofia .be-principios { position: relative; }
.be .be-filosofia .be-titulo { color: #7f3518; }
.be .be-principios { margin-top: .75rem; }
.be .be-principios > li { display: grid; gap: .2rem; padding-block: 1rem; }
.be .be-principios > li + li { border-top: 1px solid #cdb98a; }

.be .be-falas { display: grid; gap: 1.25rem; margin-top: 1.5rem; }
.be .be-falas > li { padding: 1.5rem 1.25rem; background: var(--d-bg-elev); box-shadow: 0 4px 10px #3a24054d; }
.be .be-falas blockquote { font-size: 1.1rem; }
.be .be-falas p { display: flex; flex-wrap: wrap; gap: .25rem .75rem; margin-top: .6rem; }

.be .be-ritual { padding-bottom: 0; background: linear-gradient(#0000, #a56f1a66), ${TRAMA}, var(--d-bg); }
.be .be-ritual-peca { position: relative; padding-bottom: 14rem; }
.be .be-frase { font-family: var(--d-display); font-size: clamp(2.5rem, 11.4vw, 6rem); line-height: 1; text-transform: uppercase; text-wrap: balance; }
.be .be-frase > span:first-child:not(:last-child) { display: block; color: var(--d-muted); font-size: .72em; line-height: 1.1; margin-bottom: .3em; }
.be .be-frase-nota { margin-top: 1rem; font-weight: 600; }
.be .be-ritual-peca::before { content: ""; position: absolute; left: 3%; right: 3%; bottom: 2.6rem; height: 8.4rem; border-radius: 1.5rem / 4.2rem; background: radial-gradient(ellipse 1.5rem 4.2rem at 1.5rem 50%, #6b430a 0 10%, #e8b960 13% 28%, #6b430a 31% 36%, #e8b960 39% 54%, #6b430a 57% 62%, #e8b960 65% 80%, #6b430a 83% 88%, #e2ab4e 91% 99%, #0000), ${TRAMA}, linear-gradient(#a56f1a, #f0c069 26%, #d99b36 60%, #7d5010); box-shadow: 0 18px 18px -6px #3a240599; }
.be .be-ritual-peca::after { content: ""; position: absolute; left: 44%; bottom: 2.2rem; width: 3.4rem; height: 9.2rem; border-radius: .5rem; background: radial-gradient(circle at 50% 50%, #5d6a70 0 .3rem, #dfe4e4 .34rem .8rem, #0000 .84rem), linear-gradient(90deg, #0000 .3rem, #f0b95c .3rem .4rem, #0000 .4rem calc(100% - .4rem), #f0b95c calc(100% - .4rem) calc(100% - .3rem), #0000 0), linear-gradient(#10203a, #2d4c77 30%, #1c3252 60%, #0c182c); }

.be .be-contato { background: ${SARJA}, var(--be-jeans); color: #f8edd2; }
.be .be-contato-grade { display: grid; gap: 1.75rem; }
.be .be-contato .be-foto { height: 12rem; padding: .7rem; background: ${COURO}; }
.be .be-contato .be-foto::after { content: ""; position: absolute; inset: .28rem; border: 2px dashed #f0b95c; }
.be .be-contato .be-botao { border-color: #f0b95c; background: #f0b95c; color: #1f1608; outline-color: #1f160899; }
.be .be-contato .be-botao-linha { background: transparent; color: #f8edd2; }
.be .be-dados dt { color: #e6d9ba; }
.be .be-rodape { margin-top: 2.5rem; padding-block: 1.5rem 2.25rem; background: ${PONTO("#f0b95c")} 0 0 / 100% 2px no-repeat; }
.be .be-rodape-nome { font-family: var(--d-display); font-size: 1.4rem !important; text-transform: uppercase; }

@media (min-width: 40rem) {
  .be .be-bolsos i:last-child { display: block; }
  .be .be-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 0 2.5rem; }
}
@media (min-width: 56rem) {
  .be .be-hero-grade { display: grid; grid-template-columns: 40rem 1fr; gap: 3.5rem; align-items: end; }
  .be .be-hero-texto { padding-bottom: 1.5rem; }
  .be .be-hero-peca { padding-top: 16rem; }
  .be .be-hero .be-foto { width: 14rem; height: 19rem; left: 1.5rem; }
  .be .be-bolsos { height: 21rem; left: 44%; }
  .be .be-bolsos .be-ferramenta { width: 20rem; margin-left: -10rem; }
  .be .be-nome { margin-inline: 0; }
  .be .be-servicos-topo { grid-template-columns: 1.4fr 1fr; align-items: center; gap: 3rem; }
  .be .be-servicos .be-foto { height: 12rem; }
  .be .be-passos { grid-template-columns: repeat(3, 1fr); gap: 1rem; padding: 0 3rem 0 1.5rem; }
  .be .be-passos::before { inset: 0 0 auto; width: auto; height: 4.2rem; background: linear-gradient(#0000 .38rem, #f0b95c80 .38rem .48rem, #0000 .48rem calc(100% - .48rem), #f0b95c80 calc(100% - .48rem) calc(100% - .38rem), #0000 0), linear-gradient(#5f2510, #94431f 22%, #8a3c1b 78%, #5a220f); clip-path: polygon(0 0, calc(100% - 1.8rem) 0, 100% 50%, calc(100% - 1.8rem) 100%, 0 100%); }
  .be .be-passos > li { grid-template-columns: 1fr; align-items: start; }
  .be .be-passo-numero { justify-self: start; margin-block: .72rem; }
  .be .be-equipe-lista { grid-template-columns: repeat(3, 1fr); }
  .be .be-equipe .be-foto { height: 19rem; }
  .be .be-equipe-lista > li { display: grid; grid-template-rows: auto 1fr; }
  .be .be-rapido { grid-template-columns: 1fr 1.1fr; gap: 4rem; align-items: center; }
  .be .be-rapido .be-foto { height: 21rem; }
  .be .be-filosofia .be-caixa { display: grid; grid-template-columns: 1fr 1.6fr; gap: 3rem; padding: 3.5rem; align-items: center; }
  .be .be-principios { margin: 0; }
  .be .be-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .be .be-ritual-peca::before { left: 18%; right: 18%; }
  .be .be-ritual-peca::after { left: calc(50% - 1.7rem); }
  .be .be-contato-grade { grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
  .be .be-contato .be-foto { height: 26rem; }
}
`;
