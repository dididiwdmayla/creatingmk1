/**
 * Cadeira: a cadeira de ferro da barbearia, de cima a baixo. O encosto em
 * capitonê abre a página, o nome é o apoio de pé fundido, cada serviço é um
 * gomo do estofado, os princípios são o pedestal de louça e o contato é a
 * chapa rebitada no piso.
 *
 * Movimento só dela: o apoio de pé bascula e trava. O primeiro quadro já
 * mostra o nome inteiro, inclinado.
 */
const NIQUEL = "linear-gradient(#fff, #a7b2b7 40%, #5f6b71 58%, #d5dbde)";
const COURO = "linear-gradient(#4f131a, #9a313a 26%, #7f232c 60%, #3d0c12)";
/** Um losango do capitonê, para os painéis grandes. */
const CAPITONE = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='76' height='88' viewBox='0 0 50 58'><defs><radialGradient id='g' cx='.5' cy='.36' r='.62'><stop offset='0' stop-color='#93303a'/><stop offset='.5' stop-color='#741e27'/><stop offset='1' stop-color='#430d14'/></radialGradient><path id='l' d='M25 0 50 29 25 58 0 29Z' fill='url(#g)'/></defs><rect width='50' height='58' fill='#38090f'/><use href='#l'/><use href='#l' x='-25' y='-29'/><use href='#l' x='25' y='-29'/><use href='#l' x='-25' y='29'/><use href='#l' x='25' y='29'/><g fill='#a8424a' stroke='#2c0a0e'><circle cx='25' cy='0' r='3'/><circle cx='25' cy='58' r='3'/><circle cx='0' cy='29' r='3'/><circle cx='50' cy='29' r='3'/></g></svg>`,
)}")`;

export const CADEIRA_CSS = `
.be { --be-louca: linear-gradient(#fdfbf7, #ece6db 70%, #cfc6b8); }
.be .be-titulo { font-size: clamp(2rem, 8.4vw, 3.6rem); line-height: 1.05; }
.be h3 { font-size: 1.3rem; }
.be .be-lide, .be .be-sub { color: var(--d-muted); }
.be .be-botao { border-radius: 999px; border-color: transparent; box-shadow: inset 0 2px 1px #fff8, inset 0 -3px 3px #0004, 0 3px 0 #0006; }
.be .be-botao-linha { border-color: var(--d-border); box-shadow: none; }
.be .be-nav { border-bottom: 1px solid var(--d-border); }

.be .be-hero { padding-top: 1.25rem; }
.be .be-encosto { display: block; width: min(100%, 27rem); margin: 0 auto -.35rem; }
.be .be-hero-peca { perspective: 900px; }
.be .be-nome { display: grid; justify-items: center; width: min(100vw - 1rem, 100% * var(--d-hero-escala)); margin-inline: calc((100% - min(100vw - 1rem, 100% * var(--d-hero-escala))) / 2); transform-origin: 50% 0; text-transform: uppercase; }
.be .be-trilho { position: relative; display: block; width: 100%; padding: .8rem 1.1rem .1rem; }
.be .be-trilho::before { content: ""; position: absolute; inset: 0 0 auto; height: .8rem; border-radius: .4rem; background: ${NIQUEL}; box-shadow: 0 5px 8px #0007; }
.be .be-trilho:last-child { padding-bottom: .9rem; }
.be .be-trilho:last-child::after { content: ""; position: absolute; inset: auto 0 0; height: .8rem; border-radius: .4rem; background: ${NIQUEL}; box-shadow: 0 8px 14px #0009; }
.be .be-trilho svg { display: block; width: 100%; overflow: visible; }
.be .be-trilho text { fill: var(--be-realce); font-family: var(--d-hero-font); filter: drop-shadow(0 4px 0 #6f7b81) drop-shadow(0 9px 6px #000a); }
.be .be-hero-peca::after { content: ""; display: block; height: 1.1rem; margin: -.2rem auto 0; width: 86%; background: radial-gradient(closest-side, #0009, #0000); }
@keyframes be-bascula { 0% { transform: rotateX(-42deg); } 62% { transform: rotateX(9deg); } 82% { transform: rotateX(-3deg); } 100% { transform: none; } }
@media (prefers-reduced-motion: no-preference) { .be:not([data-d-anim="nenhuma"]) .be-nome { animation: be-bascula .95s .15s cubic-bezier(.3,.7,.4,1) backwards; } }
.be .be-hero-texto { padding-block: 1.1rem 2rem; }
.be .be-hero-slogan, .be .be-hero-apoio { font-family: var(--d-display); font-size: clamp(1.5rem, 6.3vw, 2.4rem); line-height: 1.12; text-wrap: balance; }
.be .be-hero-cidade { color: var(--d-muted); }
.be .be-hero .be-foto { height: 15rem; margin-inline: var(--be-fora); border-block: .5rem solid var(--d-bg-elev); }
.be .be-hero .be-foto img { object-position: 50% 96%; }

.be .be-servicos { background: var(--d-bg-alt); }
.be .be-servicos > .be-caixa { display: flex; flex-direction: column; align-items: flex-start; }
.be .be-servicos-topo { display: contents; }
.be .be-servicos .be-foto { order: 1; align-self: stretch; height: 8.5rem; margin-top: 1.5rem; border-radius: 4.25rem; border: 3px solid var(--d-accent-3); }
.be .be-servicos .be-lista { align-self: stretch; }
.be .be-servicos .be-caixa > .be-botao { order: 2; margin-top: 1.5rem; }
.be .be-lista { margin: 1.75rem var(--be-fora) 0; padding-inline: .6rem; }
.be .be-servico { padding: 1.05rem 1.5rem 1.2rem; border-radius: 2.4rem; background: ${COURO}; box-shadow: inset 0 0 0 1px #0005; }
.be .be-servico + .be-servico { margin-top: .3rem; }
.be .be-servico-topo { display: flex; align-items: baseline; justify-content: space-between; gap: 1rem; }
.be .be-preco { font-family: var(--d-display); font-size: 1.3rem; }
.be .be-servico-texto { margin-top: .3rem; max-width: 34rem; color: #f3dad3; line-height: 1.4; }

.be .be-principios { display: grid; justify-items: center; margin-top: 2rem; color: #2c0a0e; }
.be .be-principios > li { position: relative; display: grid; gap: .25rem; width: calc(80% + 10% * var(--i)); padding: 1.35rem 1.5rem 1.7rem; background: var(--be-louca); border-radius: 1.6rem 1.6rem .7rem .7rem; text-align: center; }
.be .be-principios > li + li { margin-top: .75rem; }
.be .be-principios > li + li::before { content: ""; position: absolute; left: 11%; right: 11%; top: -.75rem; height: .75rem; background: ${NIQUEL}; }
.be .be-principios h3 { font-size: 1.7rem; }
.be .be-principios .be-sub { color: inherit; }

.be .be-equipe { background: var(--d-bg-alt); }
.be .be-equipe-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.75rem 1rem; margin-top: 1.75rem; }
.be .be-equipe-lista > li { min-width: 0; }
.be .be-equipe-lista > li:first-child { grid-column: 1 / -1; }
.be .be-equipe .be-foto { aspect-ratio: 1; border: 4px solid var(--d-accent-3); border-radius: 2.8rem 2.8rem .9rem .9rem; }
.be .be-equipe-lista > li:first-child .be-foto { aspect-ratio: 3 / 2; border-radius: 5rem 5rem 1.2rem 1.2rem; }
.be .be-equipe .be-foto img { object-position: 50% 30%; }
.be .be-equipe-texto { display: grid; gap: .3rem; margin-top: .9rem; }
.be .be-equipe-texto h3 { font-size: 1.15rem; }
.be .be-equipe-lista > li:first-child h3 { font-size: 1.6rem; }
.be .be-equipe-texto p { font-size: .95rem; line-height: 1.4; }

.be .be-ritual { padding-block: 0; }
.be .be-ritual-peca { margin-inline: calc(var(--be-fora) - 2rem); padding: 4.5rem calc(2rem - var(--be-fora)); background: ${CAPITONE} 50% 0; box-shadow: inset 0 26px 40px #1b0508, inset 0 -26px 40px #1b0508; }
.be .be-frase { max-width: 60rem; margin-inline: auto; font-family: var(--d-display); font-size: clamp(1.75rem, 7.6vw, 4rem); line-height: 1.16; color: #fff; text-shadow: 0 2px 0 #1b0508, 0 0 14px #1b0508; transform: rotate(-5deg); text-wrap: balance; }
.be .be-frase-nota { max-width: 60rem; margin: 2rem auto 0; font-weight: 600; color: #fff; text-shadow: 0 0 8px #1b0508, 0 0 2px #1b0508; transform: rotate(-5deg); }

.be .be-rapido { display: grid; gap: 1.25rem; }
.be .be-rapido .be-foto { height: 9.5rem; margin-left: var(--be-fora); margin-right: 12%; border: .55rem solid #ece6db; border-left: 0; border-radius: 0 5rem 5rem 0; }
.be .be-rapido .be-foto img { object-position: 50% 45%; }
.be .be-rapido .be-botao { margin-top: 1.25rem; }

.be .be-falas { display: grid; gap: .5rem; margin-top: 1.5rem; }
.be .be-falas > li { padding: 1.4rem 1.6rem; border-radius: 2rem; background: ${COURO}; }
.be .be-falas p { display: flex; flex-wrap: wrap; gap: .25rem .75rem; margin-top: .6rem; color: #f3dad3; }

.be .be-agendamento { background: var(--d-bg-alt); }
.be .be-passos { position: relative; display: grid; gap: 1.6rem; margin-top: 1.75rem; }
.be .be-passos::before { content: ""; position: absolute; left: 1.2rem; top: .4rem; bottom: .4rem; width: 1.1rem; background: repeating-linear-gradient(#0000 0 6px, var(--d-bg-alt) 6px 9px) 100% 0 / 45% 100% no-repeat, linear-gradient(90deg, #6d797f, #eef1f2 40%, #8b979d); border-radius: 3px; }
.be .be-passos > li { position: relative; display: grid; grid-template-columns: 3.5rem 1fr; gap: 1rem; }
.be .be-passo-numero { display: grid; place-items: center; width: 3.5rem; height: 3.5rem; border-radius: 50%; background: radial-gradient(circle at 35% 28%, #fff, #d5dbde 45%, #87939a); color: #2c0a0e; font-family: var(--d-display); font-size: 1.5rem; box-shadow: 0 3px 6px #0008; }
.be .be-passos h3 { font-size: 1.5rem; }
.be .be-passos p { margin-top: .25rem; }

.be .be-contato-grade { display: grid; }
.be .be-contato .be-foto { height: 11rem; margin-inline: .9rem; border: .5rem solid var(--d-bg-elev); border-bottom: 0; border-radius: 1.5rem 1.5rem 0 0; }
.be .be-contato-corpo { position: relative; z-index: 1; padding: 2.4rem 1.6rem; border-radius: 1.1rem; color: #2c0a0e; box-shadow: 0 10px 20px #0009; }
.be .be-contato-corpo { background: radial-gradient(circle at .95rem .95rem, #5f6b71 0 4px, #0000 5px), radial-gradient(circle at calc(100% - .95rem) .95rem, #5f6b71 0 4px, #0000 5px), radial-gradient(circle at .95rem calc(100% - .95rem), #5f6b71 0 4px, #0000 5px), radial-gradient(circle at calc(100% - .95rem) calc(100% - .95rem), #5f6b71 0 4px, #0000 5px), repeating-linear-gradient(90deg, #fff3 0 1px, #0000 1px 3px), linear-gradient(100deg, #c3cbcf, #eef1f2 45%, #bfc8cc); }
.be .be-contato .be-titulo { font-size: clamp(1.9rem, 8vw, 3.2rem); }
.be .be-contato .be-botao { border-color: transparent; background: #2c0a0e; color: #fff; box-shadow: none; }
.be .be-contato .be-botao-linha { border-color: #2c0a0e; background: transparent; color: #2c0a0e; }
.be .be-rodape { margin-top: -3rem; padding: 6.5rem 0 2.5rem; background: linear-gradient(#0000, var(--d-bg) 8.5rem), conic-gradient(#ece6db 25%, #6d1a22 0 50%, #ece6db 0 75%, #6d1a22 0) 50% 0 / 5rem 5rem; }
.be .be-rodape .be-caixa { padding-top: 3rem; }
.be .be-rodape-nome { font-family: var(--d-display); font-size: 1.25rem !important; }

@media (min-width: 56rem) {
  .be .be-hero-grade { display: grid; grid-template-columns: 1.15fr 1fr; gap: 0 4rem; align-items: center; padding-bottom: 3.5rem; }
  .be .be-hero-peca { grid-row: 1 / 3; justify-self: center; width: calc(100% - max(0, var(--be-linhas) - 2) * 4.75rem); }
  .be .be-hero-texto { padding-bottom: 1.5rem; }
  .be .be-hero .be-foto { height: 17rem; margin: 0; border: 4px solid var(--d-accent-3); border-radius: 5rem 5rem 1.2rem 1.2rem; }
  .be .be-servicos .be-foto { height: 13rem; border-radius: 6.5rem; }
  .be .be-lista { margin-inline: 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: .3rem; }
  .be .be-servico { padding: 1.6rem 2.2rem 1.8rem; border-radius: 3rem; }
  .be .be-servico + .be-servico { margin: 0; }
  .be .be-filosofia .be-caixa { display: grid; grid-template-columns: 1fr 1.25fr; gap: 4rem; align-items: center; }
  .be .be-principios { margin: 0; }
  .be .be-equipe-lista { grid-template-columns: 1.7fr 1fr 1fr; gap: 1.5rem; }
  .be .be-equipe-lista > li:first-child { grid-column: auto; }
  .be .be-equipe .be-foto, .be .be-equipe-lista > li:first-child .be-foto { aspect-ratio: auto; height: 21rem; }
  .be .be-ritual-peca { padding-block: 8rem; }
  .be .be-rapido { grid-template-columns: 1fr 1fr; gap: 4rem; align-items: center; }
  .be .be-rapido .be-foto { height: 18rem; margin-right: 0; border-radius: 0 9rem 9rem 0; }
  .be .be-passos { grid-template-columns: repeat(3, 1fr); gap: 2rem; }
  .be .be-passos::before { left: 0; right: 0; bottom: auto; top: 1.2rem; width: auto; height: 1.1rem; background: repeating-linear-gradient(90deg, #0000 0 6px, var(--d-bg-alt) 6px 9px) 0 100% / 100% 45% no-repeat, linear-gradient(#eef1f2, #8b979d); }
  .be .be-passos > li { grid-template-columns: 1fr; }
  .be .be-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .be .be-contato-grade { grid-template-columns: 1fr 1.3fr; align-items: center; }
  .be .be-contato .be-foto { height: 24rem; margin: 0 -1rem 0 0; border-bottom: .5rem solid var(--d-bg-elev); border-radius: 1.5rem 0 0 1.5rem; }
  .be .be-contato-corpo { padding: 3.5rem; }
}
`;
