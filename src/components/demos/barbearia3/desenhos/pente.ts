/**
 * `pente`: o pente de osso, dente largo de um lado e fino do outro. O nome é
 * gravado na espinha e a barbearia aparece entre os dentes. A mesma peça vira
 * a lista de serviços (um dente por serviço) e, virada, o fecho.
 *
 * Os dentes são fundo repetido (haste + ponta redonda), sem marcação extra.
 * `dentes(passo, dente, cor, ponta)` devolve as duas camadas em rem.
 */
export const OSSO = "#f2ead6";
export function dentes(passo: number, dente: number, ponta: "baixo" | "cima" = "baixo", caixa = ""): string {
  const r = dente / 2;
  const [borda, haste, centro] = ponta === "baixo" ? ["100%", "0", "0"] : ["0", "100%", "100%"];
  return `radial-gradient(circle at ${r}rem ${centro}, #eee4ca ${r - 0.02}rem, transparent ${r}rem) 0 ${borda} / ${passo}rem ${r}rem repeat-x ${caixa}, linear-gradient(90deg, #fffaec, ${OSSO} 28%, #d5c69f ${dente}rem, transparent ${dente}rem) 0 ${haste} / ${passo}rem calc(100% - ${r}rem + 1px) repeat-x ${caixa}`;
}
/** Máscara: bloco cheio em cima e dentes na altura `altura` embaixo. */
export function mascara(passo: number, dente: number, altura: number): string {
  const r = dente / 2;
  return `linear-gradient(#000 0 0) 0 0 / 100% calc(100% - ${altura}rem) no-repeat, radial-gradient(circle at ${r}rem ${r}rem, #000 ${r - 0.02}rem, transparent ${r}rem) 0 100% / ${passo}rem ${dente}rem repeat-x, linear-gradient(90deg, #000 ${dente}rem, transparent ${dente}rem) 0 0 / ${passo}rem calc(100% - ${r}rem) repeat-x`;
}

export const PENTE_CSS = `
.bb { --osso: var(--d-accent-2); --tinta: var(--d-accent-3); }
.bb :is(.bb-titulo, h3, .bb-slogan, .bb-ritual-frase) { font-family: var(--d-display); text-transform: uppercase; letter-spacing: -.005em; }
.bb .bb-titulo { font-size: clamp(3.3rem, 15vw, 7.5rem); line-height: .82; }

/* Fonte trocada pelo operador: a do desenho é condensada, qualquer outra é mais larga. */
.bb[data-bb-fonte] .bb-titulo { font-size: clamp(2.2rem, 10vw, 5.5rem); }
.bb[data-bb-fonte] .bb-ritual-frase.bb-ritual-frase { font-size: clamp(2.8rem, 13vw, 9rem); line-height: .95; }
.bb[data-bb-fonte] .bb-slogan.bb-slogan { font-size: clamp(1.8rem, 8vw, 3.6rem); }
.bb[data-bb-fonte] .bb-servicos h3 { font-size: clamp(1.4rem, 6vw, 2.2rem); }
.bb[data-bb-fonte] .bb-equipe h3 { font-size: clamp(1.05rem, 4.6vw, 2.2rem); }

/* Abertura: o pente sai pela direita; a barbearia aparece entre os dentes. */
.bb .bb-hero { display: grid; grid-template: auto 1fr auto / 1fr; height: max(41rem, min(100svh, 58rem)); padding: 4.5rem 0 1.6rem; overflow: hidden; }
.bb .bb-peca { --largura: calc(100cqi - 2.1rem); position: relative; z-index: 1; grid-area: 1 / 1 / 3 / 2; display: grid; grid-template: auto 1fr / 53% 1fr; margin-left: 1rem; filter: drop-shadow(0 .5rem .6rem rgb(6 16 56 / .45)); }
.bb .bb-nome { --base: 13rem; --av: .335; grid-column: 1 / 3; padding: 1.25rem .8rem .7rem 1.3rem; border-radius: 3rem 0 0 0; background: linear-gradient(#fffaec, var(--osso) 22%, #e9dec2); color: var(--tinta); text-transform: uppercase; line-height: .83; text-shadow: 0 .02em 0 #fff; }
.bb .bb-peca::before, .bb .bb-peca::after { content: ""; grid-row: 2; margin-top: -1px; }
.bb .bb-peca::before { padding-left: 2.4rem; background: radial-gradient(circle at 50% 0, #eee4ca .9rem, transparent .925rem) 0 100% / 1.85rem .93rem no-repeat border-box, linear-gradient(90deg, #fffaec, var(--osso) 30%, #d5c69f) 0 0 / 1.85rem calc(100% - .93rem + 1px) no-repeat border-box, ${dentes(1.55, 0.62, "baixo", "content-box")}; }
.bb .bb-peca::after { background: ${dentes(0.72, 0.28)}; }
.bb .bb-hero > .bb-quadro { grid-area: 1 / 1 / 3 / 2; margin: 5rem 0 1.4rem; }
.bb .bb-hero > .bb-quadro img { object-position: 62% 40%; }
.bb .bb-hero-texto { grid-row: 3; display: grid; gap: .55rem; padding: 1rem var(--goteira) 0; }
.bb .bb-slogan { font-size: clamp(2.2rem, 10.6vw, 5rem); line-height: .86; }
.bb .bb-hero-texto > p { text-wrap: balance; }
.bb .bb-hero-p { color: var(--d-muted); }
.bb .bb-hero .bb-acoes { margin-top: .3rem; }
/* O botão flutuante mora embaixo, à direita: os dois botões terminam antes, e quem cede é o comprimento dos dentes. */
@media (max-width: 63.99rem) { .bb:not([data-bb-sem-zap]) .bb-hero { padding-bottom: 4.9rem; } }

/* Serviços: o pente em pé. A espinha à esquerda, um dente por serviço. */
.bb .bb-servicos { background: var(--d-bg-alt); }
.bb .bb-servicos .bb-quadro { height: 6.2rem; margin: 1.6rem 0 0 calc(-1 * var(--goteira)); border-radius: 0 9rem 9rem 0; }
.bb .bb-servicos .bb-quadro img { object-position: 50% 45%; }
.bb .bb-servicos-lista { position: relative; display: grid; gap: .9rem; margin: 0 calc(-1 * var(--goteira)); padding: 1.1rem 0 1.3rem; }
.bb .bb-servicos-lista::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 2.4rem; border-radius: 0 2.4rem 1.6rem 0; background: linear-gradient(90deg, #fffaec, var(--osso) 40%, #dccfac); }
.bb .bb-servicos-lista li { position: relative; }
.bb .bb-servico-linha { display: flex; align-items: center; justify-content: space-between; gap: .8rem; min-height: 4.1rem; margin-right: 1rem; padding: .55rem 1.6rem .4rem 1.25rem; border-radius: 0 4rem 4rem 0; background: linear-gradient(#fffaec, var(--osso) 30%, #dccfac); color: var(--tinta); }
.bb .bb-servicos h3 { min-width: 0; font-size: clamp(2.05rem, 9.2vw, 3rem); line-height: .86; }
.bb .bb-preco { flex: none; font-size: 1.15rem; font-weight: 800; white-space: nowrap; }
.bb .bb-servico-texto { margin: .5rem var(--goteira) .2rem 3.6rem; color: var(--d-muted); }
.bb .bb-servicos .bb-link { margin-top: 1.4rem; }

/* Osso de parede a parede; a foto é cortada em dentes. */
.bb .bb-rapido { padding-top: 0; background: var(--osso); color: var(--tinta); }
.bb .bb-rapido .bb-quadro { height: 23rem; margin-inline: calc(-1 * var(--goteira)); -webkit-mask: ${mascara(1.95, 1.3, 9)}; mask: ${mascara(1.95, 1.3, 9)}; }
.bb .bb-rapido .bb-quadro img { object-position: 50% 45%; }
.bb .bb-opcao input:checked + span { border-color: var(--tinta); background: var(--tinta); color: var(--osso); }
.bb .bb-opcao b { white-space: nowrap; }
.bb .bb-rapido .bb-titulo { margin-top: 1.8rem; font-size: clamp(3rem, 13.4vw, 6.5rem); }
.bb .bb-lide { max-width: 32ch; margin: .9rem 0 1.2rem; font-size: 1.12rem; }

/* As ferramentas: três dentes de foto, lado a lado. */
.bb .bb-equipe-lista { display: grid; grid-template-columns: repeat(3, 1fr); gap: .75rem; margin: 1.6rem calc(-1 * var(--goteira)) 0; padding-inline: .75rem; background: linear-gradient(#fffaec, var(--osso) 40%, #dccfac) 0 0 / 100% 1.9rem no-repeat; }
.bb .bb-equipe .bb-quadro { height: 21rem; margin-top: 1.1rem; border-radius: 0 0 9rem 9rem; }
.bb .bb-equipe li:nth-child(2) .bb-quadro { height: 19rem; }
.bb .bb-equipe li:nth-child(3) .bb-quadro { height: 17rem; }
.bb .bb-equipe-texto { margin-top: .9rem; font-size: .95rem; line-height: 1.35; overflow-wrap: break-word; }
.bb .bb-equipe h3 { font-size: clamp(1.75rem, 8vw, 3rem); line-height: .9; }
.bb .bb-equipe .bb-item-sub { font-weight: 700; }
.bb .bb-equipe .bb-item-texto { color: var(--d-muted); }
.bb .bb-equipe .bb-link { margin-top: 1rem; }

.bb .bb-depoimentos-lista { display: grid; gap: 1.8rem; margin-top: 1.4rem; }
.bb .bb-depoimentos blockquote { font-size: 1.35rem; font-weight: 600; line-height: 1.35; }

/* Passos: a régua de dentes separa um do outro. */
.bb .bb-passos { background: var(--d-bg-alt); }
.bb .bb-passos-lista { margin: 1.6rem 0 1.4rem; }
.bb .bb-passos-lista li { display: grid; grid-template-columns: 4.6rem 1fr; gap: 1rem; align-items: center; padding: 2.1rem 0 1.1rem; background: ${dentes(0.56, 0.3)}; background-size: .56rem .15rem, .56rem .95rem; background-position: 0 .94rem, 0 0; background-repeat: repeat-x; }
.bb .bb-passo-numero { font-family: var(--d-display); font-size: 7rem; line-height: .74; }
.bb .bb-passos h3 { font-size: 2.5rem; line-height: .9; }
.bb .bb-passos .bb-item-texto { color: var(--d-muted); }

/* Do grosso ao fino: a barra afina a cada item. */
.bb .bb-filosofia-lista { display: grid; gap: 1.8rem; margin-top: 1.8rem; }
.bb .bb-filosofia-lista li::before { content: ""; display: block; height: 2.6rem; margin: 0 calc(-1 * var(--goteira)) 1rem 0; border-radius: 2rem 0 0 2rem; background: linear-gradient(#fffaec, var(--osso) 40%, #d5c69f); }
.bb .bb-filosofia-lista li:nth-child(2)::before { height: 1.1rem; }
.bb .bb-filosofia-lista li:nth-child(3)::before { height: .5rem; }
.bb .bb-filosofia-lista li:nth-child(n + 4)::before { height: .2rem; }
.bb .bb-filosofia h3 { font-size: clamp(2.7rem, 12vw, 4.2rem); line-height: .86; }
.bb .bb-filosofia .bb-item-texto { max-width: 32ch; margin-top: .4rem; color: var(--d-muted); }
.bb .bb-filosofia[data-bb-centro] .bb-item-texto { margin-inline: auto; }

.bb .bb-ritual { padding-top: 0; }
.bb .bb-ritual-frase { font-size: clamp(5rem, 24vw, 13rem); line-height: .78; }
.bb .bb-ritual-sub { margin-top: 1.2rem; font-size: 1.15rem; }

/* Fecho: o pente virado para cima, os dados na espinha. */
.bb .bb-contato { margin-top: 0; padding: 9rem 0 0; background: linear-gradient(var(--osso), var(--osso)) 0 9rem / 100% 100% no-repeat, var(--d-bg); color: var(--tinta); }
.bb .bb-contato::before, .bb .bb-contato::after { content: ""; position: absolute; top: 0; height: 9.05rem; }
.bb .bb-contato::before { left: 0; right: 47%; background: ${dentes(1.2, 0.65, "cima")}; }
.bb .bb-contato::after { left: 53%; right: 0; background: ${dentes(0.56, 0.3, "cima")}; }
.bb .bb-contato .bb-caixa { padding-top: 2.4rem; }
.bb .bb-contato .bb-dados { margin: 1.6rem 0; }
.bb .bb-contato .bb-dados dd { font-weight: 700; }
.bb .bb-contato .bb-quadro { height: 7rem; margin: 2rem calc(-1 * var(--goteira)) 0 0; border-radius: 9rem 0 0 9rem; }
.bb .bb-rodape { padding: 2.2rem 0 2.4rem; }
.bb .bb-rodape-nome { font-family: var(--d-display); font-size: 2.2rem; line-height: 1; text-transform: uppercase; }

@media (min-width: 64rem) {
  .bb .bb-hero { grid-template: auto 1fr auto / 1fr; height: max(46rem, min(100svh, 64rem)); padding: 5rem 0 2.5rem; }
  .bb .bb-peca { --largura: calc(100cqi - 7rem); margin-left: var(--goteira); }
  .bb .bb-nome { --base: min(17rem, calc(42svh / var(--linhas))); padding: 1.6rem 3rem 1rem 3rem; border-radius: 6rem 0 0 0; }
  .bb .bb-hero > .bb-quadro { margin-top: 8rem; }
  .bb .bb-hero-texto { grid-template-columns: minmax(0, 1.5fr) minmax(17rem, 1fr) auto; align-items: center; gap: 2.5rem; padding-top: 1.4rem; }
  .bb .bb-hero-p { max-width: 38ch; font-size: 1.15rem; }
  .bb .bb-servicos .bb-caixa { display: grid; grid-template-columns: 1fr 1fr; column-gap: 4rem; align-items: end; }
  .bb .bb-servicos .bb-quadro { height: 13rem; margin: 0 calc(-1 * var(--goteira)) 0 0; border-radius: 9rem 0 0 9rem; }
  .bb .bb-servicos-lista { grid-column: 1 / 3; grid-template-columns: 1fr 1fr; gap: 1.6rem 0; margin: 3rem 0 0; }
  .bb .bb-servicos-lista::before { border-radius: 2.4rem; }
  .bb .bb-servicos-lista li:nth-child(even) .bb-servico-linha { border-radius: 4rem; padding-left: 2rem; }
  .bb .bb-servicos-lista li:nth-child(even) .bb-servico-texto { margin-left: 2rem; }
  .bb .bb-rapido .bb-caixa { display: grid; grid-template-columns: 1fr 1fr; gap: 4rem; }
  .bb .bb-rapido .bb-quadro { height: 38rem; margin-right: 0; }
  .bb .bb-rapido-texto { align-self: end; }
  .bb .bb-equipe-lista { gap: 2.5rem; margin-inline: 0; padding-inline: 2.5rem; }
  .bb .bb-equipe .bb-quadro { height: 30rem; }
  .bb .bb-equipe li:nth-child(2) .bb-quadro { height: 27rem; }
  .bb .bb-equipe li:nth-child(3) .bb-quadro { height: 24rem; }
  .bb .bb-equipe-texto { font-size: 1.05rem; }
  .bb .bb-passos-lista, .bb .bb-filosofia-lista { grid-template-columns: repeat(3, 1fr); gap: 2.5rem; }
  .bb .bb-filosofia-lista.bb-filosofia-lista { grid-template-columns: repeat(4, 1fr); }
  .bb .bb-passos-lista { display: grid; }
  .bb .bb-filosofia-lista { align-items: end; }
  .bb .bb-filosofia-lista li::before { margin-right: 0; border-radius: 2rem; }
  .bb .bb-contato .bb-caixa { display: grid; grid-template-columns: 1.4fr 1fr; gap: 4rem; padding-top: 4rem; }
  .bb .bb-contato .bb-dados { grid-template-columns: 1fr 1fr; gap: 1.4rem 2.5rem; }
  .bb .bb-contato .bb-quadro { height: 100%; min-height: 18rem; margin-top: 0; }
}

/* Movimento: os dentes descem, um depois do outro, do largo ao fino. */
@media (prefers-reduced-motion: no-preference) {
  @keyframes bb-dentes { from { clip-path: polygon(0 0, 100% 0, 100% 0, 0 0); } 55% { clip-path: polygon(0 0, 100% 0, 100% 25%, 0 100%); } to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); } }
  .bb:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bb-peca::before { animation: bb-dentes .7s .1s cubic-bezier(.3, 0, .2, 1) backwards; }
  .bb:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bb-peca::after { animation: bb-dentes .7s .45s cubic-bezier(.3, 0, .2, 1) backwards; }
}
`;
