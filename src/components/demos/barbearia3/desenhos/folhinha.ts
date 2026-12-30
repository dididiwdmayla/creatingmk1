/**
 * `folhinha`: o calendário de parede que o comércio dá no fim do ano. O nome
 * vai impresso onde vai o nome da loja, entre a estampa e o mês. O mês é o de
 * verdade: dia passado sai riscado, hoje ganha um círculo de caneta, a lua
 * entra no dia certo e cada dia que falta é um pedido de horário.
 *
 * Papel, régua de lata e tinta são matéria fixa: a cor de destaque trocada
 * pelo operador pinta os botões e nunca apaga texto impresso.
 */
const LATA = "linear-gradient(#f4f6f6, #aab4b4 30%, #dfe5e5 48%, #8d9999 80%, #6d7979)";
/** Prego e cordão, por cima da régua. */
const PREGO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 40'%3E%3Cpath d='M12 40L60 8L108 40' fill='none' stroke='%23f5ecd2' stroke-width='2.5'/%3E%3Ccircle cx='60' cy='8' r='5' fill='%23566260'/%3E%3Ccircle cx='58.500' cy='6.500' r='1.600' fill='%23fff'/%3E%3C/svg%3E")`;
/** Borda rasgada: a serrilha de quem arrancou a folha. */
const RASGO = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='14' preserveAspectRatio='none'%3E%3Cpath d='M0 14V7L6 3L11 8L18 4L24 9L31 5L37 7L44 2L51 8L57 5L64 10L70 4L77 7L84 3L90 9L97 5L104 8L111 3L120 7V14Z'/%3E%3C/svg%3E")`;

export const FOLHINHA_CSS = `
.bb { --papel: var(--d-bg-elev); --vermelho: var(--d-accent-2); --verde: var(--d-accent-3); --tinta: #191a18; --fio: #d9d2be; }
.bb .bb-titulo { font-size: clamp(2.3rem, 10vw, 4.4rem); line-height: .98; }

/* Parede com barrado, folha pendurada. */
.bb .bb-hero { padding: 4.9rem 1rem 0; background: radial-gradient(80% 30% at 20% 8%, rgb(255 255 255 / .35), transparent), var(--d-bg); }
.bb .bb-topo-cidade { max-width: 50%; }
.bb .bb-peca { position: relative; padding: .8rem 0 0; background: var(--papel); color: var(--tinta); box-shadow: 0 2px 0 #e6dfca, 0 4px 0 #fffdf6, 0 6px 0 #dcd4bd, 0 8px 0 #fffdf6, 0 1.6rem 1.8rem -.5rem rgb(15 61 54 / .55); }
.bb .bb-peca::before { content: ""; position: absolute; z-index: 1; inset: -.35rem -.4rem auto; height: 1.05rem; border-radius: .2rem; background: ${LATA}; box-shadow: 0 2px 3px rgb(0 0 0 / .3); }
.bb .bb-peca::after { content: ""; position: absolute; left: 50%; top: -2.75rem; width: 7.5rem; height: 2.5rem; margin-left: -3.75rem; background: ${PREGO} center / contain no-repeat; }
.bb .bb-peca > .bb-quadro { height: clamp(9.5rem, 24svh, 13rem); margin-inline: .7rem; }
.bb .bb-nome { --base: 5.6rem; --av: .665; --largura: calc(100cqi - 1.8rem); padding: .75rem .9rem .35rem; line-height: .92; color: var(--vermelho); }
.bb .bb-brinde span { display: block; }
.bb .bb-brinde { padding: 0 .9rem .5rem; font-size: .95rem; font-weight: 600; line-height: 1.3; text-align: center; text-wrap: balance; }
.bb .bb-mes { position: relative; }
.bb .bb-mes-nome { display: flex; align-items: baseline; justify-content: space-between; padding: .3rem .9rem .4rem; background: var(--verde); color: #fffdf6; font-family: var(--d-display); font-size: 1.5rem; line-height: 1.15; }
.bb .bb-mes-nome b { font-weight: 400; }
.bb .bb-semana, .bb .bb-dias { display: grid; grid-template-columns: repeat(7, 1fr); padding-inline: .4rem; text-align: center; }
.bb .bb-semana { padding-block: .3rem .1rem; font-weight: 700; font-size: .95rem; line-height: 1.3; }
.bb .bb-dias { padding-bottom: .5rem; }
.bb .bb-dias li { position: relative; border-top: 1px solid var(--fio); font-family: var(--d-display); font-size: 1.4rem; line-height: 1; }
.bb .bb-dias :is(a, li > span) { position: relative; z-index: 1; display: grid; place-items: center; min-height: 2.75rem; }
.bb .bb-dias a:hover { background: rgb(15 61 54 / .1); }
.bb li[data-domingo] { color: var(--vermelho); }
.bb .bb-dias li[data-fora] { font-size: 1.05rem; }
.bb .bb-dias li[data-passado] { color: #57544b; background: linear-gradient(to top right, transparent 47.5%, rgb(25 26 24 / .3) 48.5% 50.5%, transparent 51.5%) center / 62% 74% no-repeat; }
.bb .bb-dias li[data-passado][data-domingo] { color: #8a3541; }
.bb .bb-dias li[data-passado][data-fora] { background: none; }
.bb .bb-circulo { position: absolute; inset: -.2rem -.1rem; width: calc(100% + .2rem); height: calc(100% + .4rem); overflow: visible; pointer-events: none; }
.bb .bb-circulo path { fill: none; stroke: #1d3fb0; stroke-width: 3; stroke-linecap: round; vector-effect: non-scaling-stroke; }
.bb .bb-lua { width: 1em; height: 1em; }
.bb .bb-dias .bb-lua { position: absolute; top: .22rem; right: .18rem; width: .72rem; height: .72rem; }
.bb .bb-lua-fundo { fill: var(--tinta); stroke: var(--tinta); stroke-width: 1.6; }
.bb .bb-lua-luz { fill: #fffdf6; }
.bb .bb-hero-texto { display: grid; justify-items: center; gap: .7rem; margin: -2.2rem -1rem 0; padding: 4.6rem 1.25rem var(--d-sec-y); background: var(--d-bg-alt); border-top: .35rem solid #5fa08f; text-align: center; }
.bb .bb-slogan { font-family: var(--d-display); font-size: clamp(1.9rem, 8.4vw, 3rem); line-height: 1; text-wrap: balance; }
.bb .bb-hero-p { max-width: 34ch; }
.bb .bb-hero .bb-acoes { justify-content: center; }
/*
 * No celular a folha ocupa a primeira tela inteira, e o botão ficava embaixo
 * dela. Ele sobe e vira a tarja impressa entre a estampa e o nome.
 */
@media (max-width: 39.99rem) {
  .bb .bb-hero { --estampa: 8.5rem; }
  .bb .bb-hero:has(.bb-acoes .bb-botao) .bb-peca > .bb-quadro { height: var(--estampa); margin-bottom: 3.25rem; }
  .bb .bb-hero .bb-botao { position: absolute; z-index: 1; top: calc(5.7rem + var(--estampa)); left: 1.7rem; right: 1.7rem; border-radius: 0; }
}

/* Serviços: uma folha de bloco por serviço, com o preço no lugar do dia. */
.bb .bb-servicos { background: var(--d-bg); }
.bb .bb-servicos .bb-quadro { height: 9.5rem; margin: 1.4rem 0 0; border: .7rem solid var(--papel); border-top-width: 1.4rem; box-shadow: 0 .5rem .9rem rgb(15 61 54 / .3); }
.bb .bb-servicos-lista { display: grid; gap: .9rem; margin-top: 1.4rem; }
.bb .bb-servicos-lista li { display: grid; grid-template: auto 1fr / 7.4rem minmax(0, 1fr); min-height: 7.6rem; background: var(--papel); color: var(--tinta); box-shadow: 0 2px 0 #e2dac4, 0 4px 0 #fffdf6, 0 .6rem .9rem rgb(15 61 54 / .3); }
.bb .bb-servico-linha { display: contents; }
.bb .bb-servicos h3 { grid-area: 1 / 2; padding: .95rem 1rem 0; font-size: clamp(1.5rem, 6.4vw, 2rem); line-height: 1.02; }
.bb .bb-servico-texto { grid-area: 2 / 2; padding: .35rem 1rem .9rem; line-height: 1.35; }
.bb .bb-preco { grid-area: 1 / 1 / 3 / 2; display: grid; place-content: center; padding: .5rem; border-right: 2px dotted #b5ac94; font-family: var(--d-display); font-size: 1.3rem; line-height: 1.05; text-align: center; color: var(--vermelho); }
.bb .bb-preco[data-bb-partes] { position: relative; grid-template: 1.7rem 1fr / auto auto; place-content: stretch center; align-items: center; padding: 0 .4rem .3rem; }
.bb .bb-preco[data-bb-partes]::before { content: ""; position: absolute; inset: 0 0 auto; height: 1.7rem; background: var(--vermelho); }
.bb .bb-preco small:first-child { grid-column: 1 / 3; position: relative; color: #fff; font-family: var(--d-corpo); font-size: 1rem; font-weight: 700; }
.bb .bb-preco b { font-size: min(3.8rem, calc(7.9rem / var(--digitos))); font-weight: 400; line-height: .9; letter-spacing: -.03em; text-align: right; }
.bb .bb-preco small:last-child { font-size: 1rem; transform: translateY(-.75rem); }
.bb .bb-servicos .bb-link { margin-top: 1.4rem; }

/* A lua: noite na parede, uma fase por linha. */
.bb .bb-filosofia { background: var(--verde); color: #f3f0e2; }
.bb .bb-filosofia-lista { margin-top: 1.6rem; }
.bb .bb-filosofia-lista li { position: relative; display: grid; grid-template-columns: 5.6rem 1fr; column-gap: 1.1rem; align-content: center; min-height: 7.4rem; padding: .9rem 0; border-top: 1px solid rgb(243 240 226 / .3); }
.bb .bb-filosofia-lista li > * { grid-column: 2; }
.bb .bb-filosofia-lista li:has([data-atual]) { margin-inline: -.9rem; padding-inline: .9rem; border: 0; background: #f3f0e2; color: var(--tinta); }
.bb .bb-filosofia-lista li:has([data-atual]) + li { border-top: 0; }
.bb .bb-filosofia .bb-fase { grid-area: 1 / 1 / 4 / 2; display: grid; justify-items: center; align-content: center; gap: .35rem; font-size: 1rem; font-weight: 700; line-height: 1.1; }
.bb .bb-fase .bb-lua { width: 4.1rem; height: 4.1rem; }
.bb .bb-fase .bb-lua-fundo { fill: #08241f; stroke: #7fb3a6; stroke-width: .5; }
.bb .bb-filosofia h3 { align-self: end; font-size: clamp(1.8rem, 7.6vw, 2.4rem); line-height: 1; }

/* De que horas: uma folha vermelha inteira. */
.bb .bb-rapido { background: var(--vermelho); color: #fff; }
.bb .bb-rapido .bb-quadro { height: 15rem; margin-bottom: 1.8rem; border: .7rem solid var(--papel); border-top-width: 1.4rem; transform: rotate(-1.5deg); box-shadow: 0 .8rem 1.2rem rgb(60 0 10 / .4); }
.bb .bb-lide { max-width: 32ch; margin: .8rem 0 1.2rem; font-size: 1.12rem; }
.bb .bb-opcao input:checked + span { border-color: #fff; background: #fff; color: #8d0c20; }
.bb .bb-rapido .bb-botao { width: 100%; background: #fffdf6; color: #8d0c20; }

/* Três folhinhas na parede. */
.bb .bb-equipe-lista { display: grid; gap: 1.7rem; margin-top: 1.9rem; }
.bb .bb-equipe-lista li { position: relative; display: grid; grid-template-columns: 46% 1fr; min-height: 13rem; padding-top: .7rem; background: var(--papel); color: var(--tinta); box-shadow: 0 2px 0 #e2dac4, 0 4px 0 #fffdf6, 0 1rem 1.2rem -.3rem rgb(15 61 54 / .45); }
.bb .bb-equipe-lista li::before { content: ""; position: absolute; inset: -.3rem -.3rem auto; height: .8rem; border-radius: .15rem; background: ${LATA}; }
.bb .bb-equipe-lista li:nth-child(even) .bb-quadro { order: 1; }
.bb .bb-equipe .bb-quadro { margin: .5rem; }
.bb .bb-equipe .bb-quadro img { position: absolute; inset: 0; }
.bb .bb-equipe-texto { align-self: center; padding: .8rem 1rem; }
.bb .bb-equipe h3 { font-size: clamp(1.8rem, 7.4vw, 2.3rem); line-height: 1; color: var(--vermelho); }
.bb .bb-equipe .bb-item-sub { margin-top: .2rem; font-weight: 700; }

/* O verso da folha arrancada. */
.bb .bb-ritual { padding-block: 0 var(--d-sec-y); }
.bb .bb-ritual .bb-caixa { padding: 3.4rem 1.4rem 3rem; background: #f5edd3; color: var(--tinta); text-align: center; -webkit-mask: ${RASGO} 0 0 / 7.5rem .875rem repeat-x, linear-gradient(#000 0 0) 0 .85rem / 100% 100% no-repeat; mask: ${RASGO} 0 0 / 7.5rem .875rem repeat-x, linear-gradient(#000 0 0) 0 .85rem / 100% 100% no-repeat; }
.bb .bb-ritual-frase { font-family: var(--d-display); font-size: clamp(2.4rem, 11vw, 4.6rem); line-height: 1; text-wrap: balance; }
.bb .bb-ritual-sub { margin-top: 1.1rem; }

.bb .bb-depoimentos-lista { display: grid; gap: 1rem; margin-top: 1.5rem; }
.bb .bb-depoimentos li { padding: 1.3rem 1.2rem; background: var(--papel); color: var(--tinta); }
.bb .bb-depoimentos blockquote { font-size: 1.25rem; font-weight: 600; line-height: 1.35; }

/* Passos circulados de caneta. */
.bb .bb-passos { background: var(--papel); color: var(--tinta); }
.bb .bb-passos-lista { display: grid; gap: 1.5rem; margin: 1.7rem 0 1.8rem; }
.bb .bb-passos-lista li { display: grid; grid-template-columns: 4.6rem 1fr; gap: 1.1rem; align-items: center; }
.bb .bb-passo-numero { display: grid; place-items: center; height: 4.2rem; border: 3px solid #1d3fb0; border-radius: 47% 53% 58% 42% / 52% 44% 56% 48%; font-family: var(--d-display); font-size: 2.5rem; line-height: 1; transform: rotate(-7deg); }
.bb .bb-passos-lista li:nth-child(2) .bb-passo-numero { border-radius: 58% 42% 45% 55% / 46% 57% 43% 54%; transform: rotate(5deg); }
.bb .bb-passos h3 { font-size: 1.65rem; line-height: 1.05; }

/* Fecho: a última folha pendurada, com a loja na estampa e os dados no lugar dos dias. */
.bb .bb-contato { padding-bottom: 0; }
.bb .bb-contato .bb-caixa { position: relative; display: flex; flex-direction: column; padding: .8rem .7rem 1.6rem; background: var(--papel); color: var(--tinta); text-align: center; box-shadow: 0 2px 0 #e6dfca, 0 4px 0 #fffdf6, 0 6px 0 #dcd4bd, 0 1.4rem 1.6rem -.5rem rgb(15 61 54 / .5); }
.bb .bb-contato .bb-caixa::before { content: ""; position: absolute; z-index: 1; inset: -.35rem -.4rem auto; height: 1.05rem; border-radius: .2rem; background: ${LATA}; }
.bb .bb-contato .bb-caixa::after { content: ""; position: absolute; left: 50%; top: -2.75rem; width: 7.5rem; height: 2.5rem; margin-left: -3.75rem; background: ${PREGO} center / contain no-repeat; }
.bb .bb-contato .bb-quadro { order: -1; height: 13rem; }
.bb .bb-contato .bb-titulo { padding: 1.1rem 0 1rem; color: var(--vermelho); }
.bb .bb-contato .bb-dados { display: grid; gap: 0; margin: 0 0 1.4rem; border-top: .5rem solid var(--verde); }
.bb .bb-contato .bb-dados > div { min-width: 0; padding: .7rem .3rem; border-bottom: 1px solid var(--fio); overflow-wrap: anywhere; }
.bb .bb-contato .bb-acoes { justify-content: center; }
.bb .bb-rodape { width: 100%; margin-top: 2.6rem; padding: 1.7rem var(--goteira) 1.9rem; background: var(--papel); color: var(--tinta); text-align: center; }
.bb .bb-rodape-nome { margin-bottom: .4rem; font-family: var(--d-display); font-size: clamp(1.9rem, 8vw, 3rem); line-height: 1; color: var(--vermelho); }

@media (min-width: 40rem) {
  .bb .bb-hero { padding-inline: var(--goteira); }
  .bb .bb-hero-texto { margin-inline: calc(-1 * var(--goteira)); }
  .bb .bb-contato .bb-dados { grid-template-columns: 1fr 1fr; }
  .bb .bb-contato .bb-dados > div:is(:nth-child(-n + 2), :last-child:nth-child(odd)) { grid-column: 1 / 3; }
  .bb .bb-peca { max-width: 38rem; margin-inline: auto; }
  .bb .bb-equipe-lista { grid-template-columns: repeat(3, 1fr); gap: 1.4rem; }
  .bb .bb-equipe-lista li { grid-template: 15rem auto / 1fr; }
  .bb .bb-equipe-lista li:nth-child(even) .bb-quadro { order: 0; }
  .bb .bb-equipe-texto { align-self: start; }
}
@media (min-width: 64rem) {
  .bb .bb-hero { display: grid; grid-template-columns: 1fr minmax(0, 37rem); gap: 5rem; align-items: center; min-height: min(100svh, 62rem); padding: 5.2rem max(var(--goteira), calc((100% - 76rem) / 2)) 3rem; }
  .bb .bb-peca { order: 1; width: 100%; margin: 0; }
  .bb .bb-nome { --base: 6.4rem; }
  .bb .bb-peca > .bb-quadro { height: clamp(9rem, 22svh, 13rem); }
  .bb .bb-peca > .bb-quadro[data-bb-padrao] img { object-position: 50% 34%; }
  .bb .bb-hero-texto { justify-items: start; gap: 1.2rem; margin: 0; padding: 0; border: 0; background: none; text-align: left; }
  .bb .bb-slogan { font-size: 4.6rem; line-height: .95; }
  .bb .bb-hero-p { font-size: 1.25rem; }
  .bb .bb-servicos .bb-caixa { display: grid; grid-template-columns: 22rem 1fr; gap: 1.5rem 3.5rem; }
  .bb .bb-servicos .bb-titulo { align-self: end; }
  .bb .bb-servicos .bb-quadro { grid-area: 2 / 1; height: 100%; min-height: 20rem; margin: 0; }
  .bb .bb-servicos-lista { grid-area: 1 / 2 / 4 / 3; grid-template-columns: 1fr 1fr; gap: 1.4rem; margin: 0; }
  .bb .bb-filosofia-lista { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.5rem; margin-top: 2.6rem; }
  .bb .bb-filosofia-lista li, .bb .bb-filosofia-lista li:has([data-atual]) { grid-template-columns: 1fr; align-content: start; gap: .5rem; margin: 0; padding: 1.8rem 1.4rem; border: 1px solid rgb(243 240 226 / .3); }
  .bb .bb-filosofia-lista li > *, .bb .bb-filosofia .bb-fase { grid-area: auto; }
  .bb .bb-fase .bb-lua { width: 7rem; height: 7rem; }
  .bb .bb-rapido .bb-caixa { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
  .bb .bb-rapido .bb-quadro { height: 26rem; margin: 0; }
  .bb .bb-equipe-lista { gap: 2.5rem; }
  .bb .bb-equipe-lista li { grid-template-rows: 22rem auto; }
  .bb .bb-ritual .bb-caixa { padding: 5rem 4rem 4.5rem; }
  .bb .bb-passos-lista { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  .bb .bb-contato .bb-caixa { max-width: 44rem; padding-bottom: 2rem; }
  .bb .bb-contato .bb-quadro { height: 20rem; }
}

/* Movimento: a folha do mês passado é arrancada e a caneta circula o dia. */
@media (prefers-reduced-motion: no-preference) {
  .bb .bb-mes::after { content: ""; position: absolute; z-index: 2; inset: 0; opacity: 0; pointer-events: none; transform-origin: 0 0; background: linear-gradient(var(--verde) 2.45rem, #f7f1dd 0); box-shadow: 0 .6rem 1.2rem rgb(0 0 0 / .25); }
  @keyframes bb-arranca { 0% { opacity: 1; transform: none; } 30% { opacity: 1; transform: rotate(5deg) translateY(.4rem); } 75% { opacity: 1; } 100% { opacity: 0; transform: rotate(24deg) translate(1rem, 55%); } }
  .bb:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bb-mes::after { animation: bb-arranca .85s .25s cubic-bezier(.5, 0, .8, .6) backwards; }
  @keyframes bb-caneta { from { stroke-dashoffset: 1; } }
  .bb .bb-circulo path { stroke-dasharray: 1; stroke-dashoffset: 0; }
  .bb:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bb-circulo path { animation: bb-caneta .6s 1.1s ease-out backwards; }
}
`;
