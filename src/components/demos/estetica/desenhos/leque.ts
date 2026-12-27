/**
 * `leque`: o mostruário de cores que se abre em leque sobre a mesa. Tudo é
 * ponta pintada (topo em arco, base reta) e o que não é ponta é etiqueta
 * redonda. Título em Shrikhand, pincelada grossa.
 *
 * Movimento só dela: o leque do hero abre a partir do pino.
 */
const PONTA = "border-radius: 50% 50% var(--base) var(--base) / var(--arco) var(--arco) var(--base) var(--base);";

export const LEQUE_CSS = `
.es { --c6: color-mix(in srgb, var(--d-accent) 55%, var(--d-accent-2)); --c7: color-mix(in srgb, var(--d-accent) 38%, var(--d-bg-elev)); --base: 1.25rem; --arco: 7rem; }
.es :is(h1, h2, h3, h4) { line-height: 1.05; }
.es .es-titulo { max-width: 14ch; font-size: clamp(2.5rem, 1.6rem + 4vw, 5rem); line-height: .98; }
.es .es-cabeca { display: grid; gap: 1rem 3rem; margin-bottom: clamp(1.75rem, 4vw, 3.5rem); }
.es .es-lide { max-width: 44ch; font-size: clamp(1.1rem, 1rem + .4vw, 1.35rem); line-height: 1.45; color: var(--d-muted); }
.es .es-botao { border-radius: 99px; padding-inline: 1.75rem; font-weight: 700; }
.es .es-botao:hover { border-color: var(--d-text); background: var(--d-text); color: var(--d-bg-elev); }
.es .es-botao-linha { background: transparent; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-nav-nome { font-family: var(--d-display); font-size: 1.35rem; }
.es .es-nav-links a { font-weight: 600; }

/* Hero: nome no alto, leque subindo da base. */
.es .es-hero { overflow: clip; }
.es .es-hero-grade { padding-block: clamp(1.25rem, 3vw, 2.5rem) 2.5rem; }
.es .es-hero-texto { display: grid; justify-items: start; }
.es .es-hero-nome { font-size: calc(min(clamp(3.4rem, 17vw, 11rem) * var(--porte), (100vw - 2.5rem) / (var(--es-palavra) * .64)) * var(--d-hero-escala)); line-height: .92; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-hero-rotulo { margin-top: 1rem; font-size: 1.05rem; font-weight: 700; }
.es :is(.es-hero-slogan, .es-hero-apoio) { max-width: 22ch; margin-top: .5rem; font-family: var(--d-display); font-size: clamp(1.4rem, 1.2rem + 1vw, 2.1rem); line-height: 1.1; }
.es .es-hero-p { max-width: 40ch; margin-top: .75rem; font-size: 1.08rem; color: var(--d-muted); }
.es .es-hero-acao { margin-top: 1.25rem; }
.es .es-hero-cidade { margin-top: 1rem; font-weight: 600; }
.es .es-hero-figura { --h: min(82vw, 27rem); position: relative; height: calc(var(--h) * 1.26); margin-top: 1.25rem; }
.es .es-leque i { position: absolute; bottom: calc(var(--h) * .25); left: 50%; width: calc(var(--h) * .27); height: var(--h); margin-left: calc(var(--h) * -.135); transform: rotate(calc(var(--p) * 17deg)); transform-origin: 50% 100%; border-radius: 50% 50% 0 0 / 22% 22% 0 0; background: var(--cor); box-shadow: 0 0 0 1px rgb(0 0 0 / .1), -.4rem .2rem 1rem rgb(59 10 30 / .18); }
.es .es-leque i::after { position: absolute; top: 13%; left: 20%; width: 9%; height: 34%; border-radius: 99px; background: rgb(255 255 255 / .38); content: ""; }
.es .es-leque i:nth-child(1) { --cor: var(--d-accent-3); }
.es .es-leque i:nth-child(2) { --cor: var(--d-accent-2); }
.es .es-leque i:nth-child(3) { --cor: var(--d-text); }
.es .es-leque i:nth-child(4) { --cor: var(--c7); }
.es .es-leque i:nth-child(5) { --cor: var(--d-accent); }
.es .es-leque i:nth-child(6) { --cor: var(--d-bg-elev); }
.es .es-leque i:nth-child(7) { --cor: var(--c6); }
.es .es-leque i:nth-child(8) { --cor: var(--d-accent-3); }
.es .es-leque i:nth-child(9) { --cor: var(--d-accent-2); }
@keyframes es-abre { from { transform: rotate(0deg); } }
@media (prefers-reduced-motion: no-preference) { .es:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .es-leque i { animation: es-abre 1.1s calc(.15s + var(--i) * 35ms) cubic-bezier(.2, 1.25, .35, 1) backwards; } }
.es .es-hero .es-quadro { position: absolute; bottom: 0; left: 50%; width: calc(var(--h) * .5); height: calc(var(--h) * .5); transform: translateX(-50%); border: .4rem solid var(--d-bg); border-radius: 50%; background: var(--d-bg-elev); }
.es .es-hero .es-quadro img { padding: 14%; }

/* Serviços: a cartela de pontas. No celular corre para o lado. */
.es .es-servicos { background: var(--d-bg-alt); overflow: clip; }
.es .es-familia + .es-familia { margin-top: 2.25rem; }
.es .es-familia-nome { margin-bottom: 1rem; font-size: 1.6rem; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-servicos-lista { display: flex; gap: .75rem; margin-inline: calc(var(--es-gutter) * -1); padding: .25rem var(--es-gutter) 1rem; overflow-x: auto; scroll-snap-type: x proximity; scroll-padding-inline: var(--es-gutter); scrollbar-width: thin; scrollbar-color: var(--d-accent) transparent; }
.es .es-servico { position: relative; flex: 0 0 min(17rem, 74vw); scroll-snap-align: start; padding: 4.75rem 1.35rem 1.5rem; ${PONTA} background: var(--cor); color: var(--tinta); }
.es .es-servico::before { position: absolute; top: 1.6rem; left: 21%; width: .6rem; height: 2.6rem; border-radius: 99px; background: currentColor; content: ""; opacity: .28; rotate: 24deg; }
.es .es-servico:nth-child(5n + 1) { --cor: var(--d-accent); --tinta: var(--d-accent-ink); }
.es .es-servico:nth-child(5n + 2) { --cor: var(--d-accent-2); --tinta: var(--d-text); }
.es .es-servico:nth-child(5n + 3) { --cor: var(--d-text); --tinta: var(--d-bg-elev); }
.es .es-servico:nth-child(5n + 4) { --cor: var(--d-bg-elev); --tinta: var(--d-text); }
.es .es-servico:nth-child(5n + 5) { --cor: var(--d-accent-3); --tinta: var(--d-bg-elev); }
.es .es-servico-topo { min-height: 7.5rem; text-align: center; }
.es .es-servico-numero { display: none; }
.es .es-servico-topo :is(h3, h4) { font-size: 1.55rem; text-wrap: balance; }
.es .es-preco { margin-top: .5rem; font-weight: 700; }
.es .es-servico-corpo { margin-top: 1rem; font-size: .95rem; line-height: 1.42; }
.es .es-descricao { display: grid; gap: .5rem; }
.es .es-chips { gap: .1rem .4rem; margin-top: .75rem; font-weight: 600; }
.es .es-chips li:not(:last-child)::after { content: " ·"; }
.es .es-servicos .es-botao { margin-top: 1.25rem; }

/* Galeria: seis pontas pequenas, cada produto na sua cor. */
.es .es-galeria-lista { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.25rem .75rem; text-align: center; }
.es .es-galeria .es-quadro { --base: .6rem; --arco: 32%; aspect-ratio: 3 / 4; ${PONTA} background: var(--cor); }
.es .es-galeria-lista li:nth-child(6n + 1) { --cor: var(--d-bg-elev); }
.es .es-galeria-lista li:nth-child(6n + 2) { --cor: var(--d-accent-2); }
.es .es-galeria-lista li:nth-child(6n + 3) { --cor: var(--c6); }
.es .es-galeria-lista li:nth-child(6n + 4) { --cor: var(--c7); }
.es .es-galeria-lista li:nth-child(6n + 5) { --cor: var(--d-accent-3); }
.es .es-galeria-lista li:nth-child(6n + 6) { --cor: var(--d-bg-elev); }
.es .es-galeria .es-quadro img { padding: 24% 10% 10%; }
.es .es-galeria h3 { margin-top: .6rem; font-size: 1.05rem; }
.es .es-galeria .es-item-texto { margin-top: .15rem; font-size: .85rem; line-height: 1.3; color: var(--d-muted); }

/* Unhas: dois discos que se encostam. */
.es .es-unhas { background: var(--d-bg-elev); }
.es .es-materiais { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: center; }
.es .es-materiais .es-quadro { aspect-ratio: 1; border-radius: 50%; background: var(--d-bg); }
.es .es-materiais li:first-child .es-quadro { margin-right: -.75rem; }
.es .es-materiais li:last-child .es-quadro { margin-left: -.75rem; background: var(--d-accent-2); }
.es .es-materiais img { padding: 18%; }
.es .es-materiais h3 { margin-top: 1rem; font-size: clamp(1.35rem, 1rem + 1.6vw, 2.2rem); color: var(--d-accent-texto, var(--d-accent)); }
.es .es-materiais .es-item-texto { max-width: 30ch; margin: .4rem auto 0; }
.es .es-fatos { display: flex; flex-wrap: wrap; justify-content: center; gap: .6rem; margin-top: 2rem; }
.es .es-fatos li { display: flex; gap: .5rem; padding: .55rem 1.1rem; border-radius: 99px; background: var(--d-bg-alt); }
.es .es-fatos h3 { font-family: var(--d-corpo); font-size: 1rem; font-weight: 700; line-height: inherit; }

/* Preços: duas etiquetas grandes. */
.es .es-precos { background: var(--d-accent); color: var(--d-accent-ink); }
.es .es-precos .es-lide { color: inherit; }
.es .es-faixas { display: grid; gap: .75rem; }
.es .es-faixas div { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: .1rem 1.5rem; padding: 1.1rem 1.6rem; border-radius: 99px; background: var(--d-bg-elev); color: var(--d-text); }
.es .es-faixas div:nth-child(even) { background: var(--d-accent-2); }
.es .es-faixas dt { font-family: var(--d-display); font-size: 1.4rem; line-height: 1.2; }
.es .es-faixas dd { font-weight: 700; }
.es .es-fatores { display: grid; gap: 1.25rem 2rem; margin-top: 2rem; }
.es .es-fatores h3 { font-size: 1.35rem; }
.es .es-fatores .es-item-texto { margin-top: .25rem; }

/* Cuidados: frases empilhadas, sem caixa. */
.es .es-credenciais-lista li { display: grid; gap: .25rem 2rem; padding-block: 1.1rem; border-top: 3px solid var(--d-accent); }
.es .es-credenciais .es-item-sub { display: none; }
.es .es-credenciais h3 { font-size: clamp(1.5rem, 1.2rem + 1.4vw, 2.3rem); }
.es .es-credenciais .es-item-texto { color: var(--d-muted); }

/* Atendimento: números de pincel. */
.es .es-protocolo { background: var(--d-bg-alt); }
.es .es-protocolo-corpo { display: grid; gap: 2rem; }
.es .es-protocolo .es-quadro { aspect-ratio: 16 / 9; border-radius: 99rem; background: var(--d-bg-elev); }
.es .es-protocolo .es-quadro img { padding: 8% 14%; }
.es .es-etapas { display: grid; gap: 1.5rem 2.5rem; }
.es .es-etapas li { display: grid; grid-template-columns: 3.75rem minmax(0, 1fr); }
.es .es-etapa-numero { font-family: var(--d-display); font-size: 4rem; line-height: .85; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-etapas h3 { font-size: 1.45rem; }
.es .es-etapas .es-item-texto { margin-top: .3rem; color: var(--d-muted); }

/* Quem atende: duas pontas lado a lado. */
.es .es-equipe-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; text-align: center; }
.es .es-equipe .es-quadro { aspect-ratio: 4 / 5; --arco: 34%; ${PONTA} background: var(--d-accent-2); }
.es .es-equipe li:nth-child(even) .es-quadro { background: var(--c7); }
.es .es-equipe .es-quadro img { padding: 22% 16% 8%; }
.es .es-equipe h3 { margin-top: .9rem; font-size: clamp(1.4rem, 1rem + 2vw, 2.4rem); color: var(--d-accent-texto, var(--d-accent)); }
.es .es-equipe .es-item-sub { margin-top: .9rem; font-weight: 700; }
.es .es-equipe .es-item-sub + h3 { margin-top: .1rem; }
.es .es-equipe .es-item-texto { max-width: 34ch; margin: .3rem auto 0; color: var(--d-muted); }

/* Dúvidas: etiquetas que abrem. */
.es .es-duvidas { background: var(--d-bg-elev); }
.es .es-duvidas-lista { display: grid; gap: .6rem; }
.es .es-duvidas details { border-radius: 1.6rem; background: var(--d-bg-alt); }
.es .es-duvidas details[open] { background: var(--d-bg); }
.es .es-duvidas summary { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3.5rem; padding: .7rem 1.25rem; }
.es .es-duvidas h3 { font-family: var(--d-corpo); font-size: 1.05rem; font-weight: 700; line-height: 1.25; }
.es .es-duvida-sinal { flex: none; width: .7rem; height: .7rem; border-radius: 50%; background: var(--d-accent); }
.es details[open] .es-duvida-sinal { background: var(--d-text); }
.es .es-duvidas details > p { max-width: 62ch; padding: 0 1.25rem 1.2rem; }

/* Contato: fundo vinho, nome assinado embaixo. */
.es .es-contato { padding-bottom: 0; background: var(--d-text); color: var(--d-bg-elev); }
.es .es-contato .es-titulo { color: var(--d-bg); }
.es .es-contato .es-lide { color: var(--d-bg-alt); }
.es .es-contato-grade { display: grid; gap: 2.5rem; padding-bottom: var(--d-sec-y); }
.es .es-contato .es-botao { border-color: var(--d-bg); background: var(--d-bg); color: var(--d-text); }
.es .es-contato a:focus-visible { outline-color: var(--d-bg); }
.es .es-dados { display: grid; gap: 1.1rem; align-content: start; }
.es .es-dados dt { font-weight: 700; color: var(--d-bg); }
.es .es-dados dd { font-size: 1.15rem; line-height: 1.4; }
.es .es-rodape { padding-block: 1.75rem 2rem; border-top: 1px solid color-mix(in srgb, var(--d-bg) 35%, transparent); font-size: .9rem; }
.es .es-rodape-nome { font-family: var(--d-display); font-size: clamp(1.6rem, 6vw, 3.5rem); line-height: 1; color: var(--d-bg); }
.es .es-rodape p + p { margin-top: .75rem; }

@media (min-width: 40rem) {
  .es .es-servico { flex-basis: 17.5rem; }
  .es .es-fatores { grid-template-columns: repeat(3, 1fr); }
  .es .es-etapas { grid-template-columns: 1fr 1fr; }
  .es .es-equipe-lista { grid-template-columns: repeat(2, minmax(0, 20rem)); gap: 3rem; }
  .es .es-materiais { grid-template-columns: repeat(2, minmax(0, 26rem)); justify-content: center; }
}
@media (min-width: 64rem) {
  .es .es-cabeca { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); align-items: end; }
  .es .es-hero-grade { position: relative; min-height: min(calc(100svh - 4rem), 52rem); padding-bottom: 0; }
  .es .es-hero-nome { max-width: 80rem; font-size: calc(min(clamp(6rem, 13vw, 12.5rem) * var(--porte), min(100vw - 6rem, 80rem) / (var(--es-palavra) * .64)) * var(--d-hero-escala)); }
  .es .es-hero-nome[data-es-porte="curto"] { --porte: 1.2; }
  .es .es-hero-nome[data-es-porte="longo"] { --porte: .56; }
  .es .es-hero-texto { position: relative; z-index: 1; padding-bottom: 4rem; }
  .es :is(.es-hero-rotulo, .es-hero-slogan, .es-hero-apoio, .es-hero-p, .es-hero-acao) { max-width: min(27rem, 33vw); }
  .es .es-hero-figura { --h: min(28rem, 29vw); position: absolute; right: 2%; bottom: 0; width: calc(var(--h) * 1.9); height: calc(var(--h) * 1.2); margin: 0; }
  .es .es-galeria-lista { grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 1.25rem; }
  .es .es-credenciais-lista li { grid-template-columns: 3fr 2fr; align-items: baseline; padding-block: 1.4rem; }
  .es .es-faixas { grid-template-columns: 1fr 1fr; }
  .es .es-faixas div { padding: 1.6rem 2.25rem; }
  .es .es-protocolo-corpo { grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); align-items: center; gap: 4rem; }
  .es .es-equipe .es-caixa { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); align-items: center; gap: 4rem; }
  .es :is(.es-equipe, .es-duvidas, .es-contato) .es-cabeca { grid-template-columns: 1fr; margin-bottom: 0; }
  .es .es-duvidas-grade { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 4rem; align-items: start; }
  .es .es-contato .es-cabeca { margin-bottom: 1.75rem; }
  .es .es-contato-grade { grid-template-columns: minmax(0, 3fr) minmax(0, 2fr); gap: 5rem; }
}
@media (min-width: 80rem) {
  .es .es-servicos-lista { display: grid; grid-template-columns: repeat(auto-fit, minmax(13.75rem, 1fr)); overflow: visible; margin-inline: 0; padding-inline: 0; }
  .es .es-servico { padding-inline: 1.15rem; }
}
`;
