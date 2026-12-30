import { formato } from "./formato";

/**
 * Os formatos da `lateral`: a tela continua dividida em coluna larga e coluna
 * estreita (`--lado`), com um fio entre as seções. Muda quem mora em cada uma.
 *
 * O botão fixo de WhatsApp cai no canto de baixo, à direita. Nenhum formato
 * põe preço ali: onde a lista toma a largura toda, o preço vai para a esquerda.
 */
export const LATERAL_FORMATOS_CSS = [
  /* Em tela baixa o botão centrado no andar de baixo encostava no do WhatsApp. */
  formato("hero", "coluna", `
@media (max-width: 719px) { & .bs-acoes { align-content: start; } }`),
  formato("hero", "faixa", `
& { grid-template: auto minmax(8rem, 1fr) auto auto auto / repeat(3, minmax(0, 1fr)); gap: 0 4px; }
& .bs-topo { grid-area: 1 / 1 / 2 / 4; }
& :is(.bs-foto-b, .bs-foto-c) { display: block; }
& .bs-foto-hero { grid-area: 2 / 1; }
& .bs-foto-b { grid-area: 2 / 2; }
& .bs-foto-c { grid-area: 2 / 3; }
& > .bs-nome-caixa { grid-area: 3 / 1 / 4 / 4; margin-block: 1.5rem 1rem; }
& .bs-hero-texto { grid-area: 4 / 1 / 5 / 4; max-width: none; padding-block: 0 1rem; border: 0; }
& .bs-acoes { grid-area: 5 / 1 / 6 / 4; padding-bottom: 1.6rem; border: 0; }
@media (max-width: 719px) {
  & > .bs-nome-caixa { margin-block: 1rem .7rem; }
  & .bs-nome { --base: min(24vw, 13svh / var(--linhas) * 1.7); }
  & .bs-acoes { gap: 0; padding-block: 0 4.6rem; }
}
@media (min-width: 720px) {
  & > .bs-nome-caixa { margin-block: 2.4rem 1rem; }
  & .bs-nome { --base: min(13vw, 24svh / var(--linhas) * 1.6); }
  & .bs-hero-texto { grid-area: 4 / 1 / 5 / 3; padding-bottom: 3rem; }
  & .bs-acoes { grid-area: 4 / 3; align-self: start; justify-content: start; padding-top: .4rem; }
}`),
  formato("hero", "uma-coluna", `
@media (max-width: 719px) {
  & :is(.bs-foto-b, .bs-foto-c) { display: none; }
  & .bs-foto-hero { grid-area: 1 / 2 / 4 / 3; }
  & { grid-template-rows: 1fr auto auto; }
  & > .bs-nome-caixa { margin-bottom: 1.6rem; }
  & :is(.bs-hero-texto, .bs-acoes) { border: 0; }
  & .bs-hero-texto { padding-block: 0 .6rem; }
}
@media (min-width: 720px) { & { --lado: 50vw; } & .bs-foto-hero[data-bs-padrao] img { object-position: 60% 50%; } }`),
  formato("hero", "espelho", `
& { grid-template-columns: var(--lado) minmax(0, 1fr); }
& .bs-topo, & > .bs-nome-caixa { grid-column: 2; }
& :is(.bs-foto-hero, .bs-foto-b, .bs-foto-c) { grid-column: 1; }
& .bs-hero-texto { grid-area: 2 / 2; }
& .bs-acoes { grid-area: 3 / 2; align-content: start; }
/* Com a tira à esquerda, os botões ficam na coluna do WhatsApp: o andar deles sobe em tela baixa. */
@media (max-width: 719px) { & { grid-template-rows: minmax(auto, .8fr) auto minmax(auto, 1fr); } }
@media (min-width: 720px) {
  & > .bs-nome-caixa { grid-row: 2; }
  & .bs-hero-texto { grid-area: 3 / 2; }
  & .bs-acoes { grid-area: 4 / 2; }
}`),
  /* A abertura inteira na cor: a foto entra pela direita e o nome passa por baixo dela, de fora a fora. */
  formato("hero", "noite", `
& { grid-template: auto minmax(9rem, 1fr) auto auto auto / minmax(0, 1fr) 64vw; background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-topo { grid-area: 1 / 1 / 2 / 3; }
& :is(.bs-topo, .bs-topo-cidade, .bs-hero-p) { color: inherit; }
& :is(.bs-foto-b, .bs-foto-c) { display: none; }
& .bs-foto-hero { grid-area: 2 / 2; }
& > .bs-nome-caixa { grid-area: 3 / 1 / 4 / 3; margin-block: 1.1rem .6rem; }
& .bs-nome { --base: min(26vw, 15svh / var(--linhas) * 1.7); }
& .bs-hero-texto { grid-area: 4 / 1 / 5 / 3; max-width: none; padding-block: 0 .8rem; border: 0; }
& .bs-acoes { grid-area: 5 / 1 / 6 / 3; padding-block: 0 4.6rem; border: 0; gap: 0; }
& .bs-link { text-decoration-color: currentColor; }
& .bs-quadro::after { border-color: var(--d-accent-3); }
.bs[data-cp]:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .bs-hero[data-bs-f="noite"] .bs-botao { background: var(--d-bg); color: var(--d-text); }
.bs.bs[data-cp][data-cp-botao="sublinhado"] .bs-hero[data-bs-f="noite"] .bs-botao { border-color: currentColor; }
@media (min-width: 720px) {
  & { grid-template: auto minmax(0, 1fr) auto auto / minmax(0, 1fr) 46vw; }
  & .bs-foto-hero { grid-area: 2 / 2 / 5 / 3; }
  & > .bs-nome-caixa { grid-area: 2 / 1; align-self: end; margin-block: 1rem 1.4rem; }
  & .bs-nome { --base: min(12vw, 24svh / var(--linhas) * 1.6); }
  & .bs-hero-texto { grid-area: 3 / 1; }
  & .bs-acoes { grid-area: 4 / 1; gap: 1.8rem; padding-bottom: 3rem; }
}`),
  /* O nome toma a largura toda no alto; embaixo dele a tela se divide. */
  formato("hero", "tira", `
& { grid-template: auto auto minmax(auto, 1fr) auto / minmax(0, 1fr) 46vw; }
& .bs-topo { grid-area: 1 / 1 / 2 / 3; }
& :is(.bs-foto-b, .bs-foto-c) { display: none; }
& > .bs-nome-caixa { grid-area: 2 / 1 / 3 / 3; margin-block: .6rem 1.4rem; }
& .bs-nome { --base: min(27vw, 17svh / var(--linhas) * 1.7); }
& .bs-foto-hero { grid-area: 3 / 2 / 5 / 3; }
& .bs-hero-texto { grid-area: 3 / 1; border: 0; padding-block: 0 1rem; }
& .bs-acoes { grid-area: 4 / 1; align-self: end; border: 0; padding-block: 0 1.6rem; }
@media (max-width: 719px) { & .bs-botao { padding-inline: .6rem; } }
@media (min-width: 720px) {
  & { grid-template-columns: minmax(0, 1fr) 34vw; }
  & > .bs-nome-caixa { margin-block: 1rem 2rem; }
  & .bs-nome { --base: min(14vw, 19svh / var(--linhas) * 1.6); }
  & .bs-hero-texto { grid-area: 3 / 1; align-self: end; }
  & .bs-acoes { grid-area: 4 / 1; padding-bottom: 3rem; }
}`),
  /* O texto no alto e a foto larga no pé, embaixo do botão fixo de WhatsApp. */
  formato("hero", "rodape", `
& { grid-template: auto auto auto auto minmax(9rem, 1fr) / 100%; }
& .bs-topo { grid-area: 1 / 1; }
& :is(.bs-foto-b, .bs-foto-c) { display: none; }
& > .bs-nome-caixa { grid-area: 2 / 1; margin-block: 1rem .8rem; }
& .bs-nome { --base: min(27vw, 17svh / var(--linhas) * 1.7); }
& .bs-hero-texto { grid-area: 3 / 1; max-width: none; border: 0; padding-block: 0 1rem; }
& .bs-acoes { grid-area: 4 / 1; border: 0; padding-block: 0 1rem; }
& .bs-foto-hero { grid-area: 5 / 1; }
& .bs-foto-hero[data-bs-padrao] img { object-position: 50% 34%; }
@media (min-width: 720px) {
  & { grid-template: auto auto auto minmax(16rem, 1fr) / minmax(0, 1fr) minmax(0, 1fr); }
  & .bs-topo { grid-area: 1 / 1 / 2 / 3; }
  & > .bs-nome-caixa { grid-area: 2 / 1 / 3 / 3; margin-block: 1.4rem 1rem; }
  & .bs-nome { --base: min(16vw, 28svh / var(--linhas) * 1.6); }
  & .bs-hero-texto { grid-area: 3 / 1; padding-bottom: 2rem; }
  & .bs-acoes { grid-area: 3 / 2; align-self: start; justify-content: end; padding-bottom: 2rem; }
  & .bs-foto-hero { grid-area: 4 / 1 / 5 / 3; }
}`),
  /*
   * A divisória muda o rosto da abertura: com o traço, um bloco de cor abre a
   * coluna; com a faixa, o andar do meio ganha fundo; com o fio, as linhas
   * entre os andares engrossam; sem nenhuma, tudo encosta.
   */
  `
.bs[data-cp] .bs-hero:is([data-bs-f="coluna"], [data-bs-f="espelho"], [data-bs-f="uma-coluna"]) .bs-nome { --base: min(18.5vw, 11rem); }
.bs[data-cp][data-cp-divisoria="traco"] .bs-hero:is([data-bs-f="coluna"], [data-bs-f="espelho"], [data-bs-f="uma-coluna"])::before { content: ""; grid-area: 1 / 2; align-self: start; height: 5.2rem; background: var(--d-accent-2); }
.bs[data-cp][data-cp-divisoria="traco"] .bs-hero[data-bs-f="espelho"]::before { grid-area: 1 / 1; }
.bs[data-cp][data-cp-divisoria="traco"] .bs-hero:is([data-bs-f="coluna"], [data-bs-f="espelho"], [data-bs-f="uma-coluna"]) .bs-foto-hero { margin-top: 5.2rem; }
.bs[data-cp][data-cp-divisoria="traco"] .bs-hero[data-bs-f="tira"] > .bs-nome-caixa { padding-bottom: 1.3rem; border-bottom: 12px solid var(--d-accent-2); }
.bs[data-cp][data-cp-divisoria="traco"] .bs-hero[data-bs-f="faixa"] .bs-quadro { border-bottom: 12px solid var(--d-accent-2); }
.bs[data-cp][data-cp-divisoria="traco"] .bs-hero[data-bs-f="rodape"] .bs-foto-hero { border-top: 12px solid var(--d-accent-2); }
.bs[data-cp][data-cp-divisoria="faixa"] .bs-hero:is([data-bs-f="coluna"], [data-bs-f="espelho"]) .bs-hero-texto { border: 0; background: var(--d-bg-alt); }
.bs[data-cp][data-cp-divisoria="faixa"] .bs-hero:is([data-bs-f="uma-coluna"], [data-bs-f="tira"], [data-bs-f="rodape"]) { background: var(--d-bg-alt); }
.bs[data-cp][data-cp-divisoria="fio"] .bs-hero:is([data-bs-f="coluna"], [data-bs-f="espelho"]) :is(.bs-hero-texto, .bs-acoes) { border-top: 3px solid var(--d-text); }
.bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero { row-gap: 0; column-gap: 0; }
.bs[data-cp][data-cp-divisoria="nenhuma"] .bs-hero :is(.bs-hero-texto, .bs-acoes) { border-top: 0; }
@media (min-width: 720px) {
  .bs[data-cp][data-cp-divisoria="faixa"] .bs-hero:is([data-bs-f="coluna"], [data-bs-f="espelho"]) .bs-hero-texto { background: none; }
  .bs[data-cp][data-cp-divisoria="faixa"] .bs-hero:is([data-bs-f="coluna"], [data-bs-f="espelho"]) { background: var(--d-bg-alt); }
}
`,

  formato("manifesto", "dividido", `
& { background: none; color: inherit; }
& .bs-caixa { display: grid; grid-template-columns: minmax(0, 1fr); padding: 0; }
& .bs-caixa:has(.bs-lide) { grid-template-columns: minmax(0, 1fr) var(--lado); }
& .bs-titulo { align-self: center; padding: calc(var(--d-sec-y) * 1.1) var(--ar); font-size: clamp(2.3rem, 9.6vw, 5.4rem); line-height: 1.04; }
& .bs-lide { display: grid; align-content: end; max-width: none; margin: 0; padding: 2rem clamp(.9rem, 3vw, 3rem); background: var(--d-accent-2); color: var(--d-accent-3); font-size: clamp(1.0625rem, 2vw, 1.4rem); }`),
  formato("manifesto", "recado", `
& { background: none; color: inherit; }
& .bs-titulo { max-width: 20ch; padding-left: 1.4rem; border-left: 6px solid var(--d-accent-2); font-size: clamp(2.1rem, 8.8vw, 4rem); line-height: 1.1; }
& .bs-lide { padding-left: calc(1.4rem + 6px); color: var(--d-muted); }`),

  formato("servicos", "preco-antes", `
& .bs-servicos-lista { gap: 1.5rem; }
& .bs-servicos-lista li { gap: 0; padding-top: 1.2rem; border-top: 1px solid var(--d-border); }
& .bs-servicos-lista .bs-preco { order: -1; font-family: var(--d-display); font-size: clamp(2.1rem, 9vw, 3.4rem); font-weight: 400; line-height: 1.05; }
& .bs-servicos-lista .bs-preco span { padding: 0; margin: 0; background: none; color: var(--d-text); }
& .bs-servicos-lista h3 { font-size: clamp(1.25rem, 5vw, 1.6rem); }
@media (min-width: 720px) {
  & .bs-servicos-lista li { grid-template-columns: 14rem minmax(0, 1fr); }
  & .bs-servicos-lista .bs-preco { grid-row: 1 / 3; font-size: 2.3rem; }
  & .bs-servicos-lista :is(h3, .bs-servico-texto) { grid-column: 2; }
}`),
  formato("servicos", "faixa", `
& { padding-right: 0; }
& .bs-caixa { display: flex; flex-direction: column; padding-top: 0; }
& .bs-lado { position: relative; inset: auto; order: -1; width: calc(100% + 2 * var(--ar)); height: clamp(9.5rem, 40vw, 24rem); margin: 0 calc(-1 * var(--ar)) 2.4rem; }
& .bs-tira { position: static; height: 100%; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); grid-auto-rows: auto; }
& .bs-servicos-lista { gap: 0; }
& .bs-servicos-lista li { grid-template-columns: 7rem minmax(0, 1fr); column-gap: 1rem; align-items: baseline; padding-block: 1.1rem; border-top: 1px solid var(--d-border); }
& .bs-servicos-lista .bs-preco { grid-area: 1 / 1; order: 0; font-size: 1.2rem; }
& .bs-servicos-lista :is(h3, .bs-servico-texto) { grid-column: 2; }
& .bs-servicos-lista li:not(:has(.bs-preco)) :is(h3, .bs-servico-texto) { grid-column: 1 / -1; }
@media (min-width: 1000px) { & .bs-servicos-lista { grid-template-columns: 1fr 1fr; column-gap: 4rem; } & .bs-servicos-lista li { grid-template-columns: 9rem minmax(0, 1fr); } }`),

  formato("ritual", "numerao", `
& .bs-caixa { padding-inline: 0; }
& :is(.bs-titulo, .bs-lide) { margin-inline: var(--ar); }
& .bs-ritual-lista { gap: 0; }
& .bs-ritual-lista li { grid-template-columns: minmax(0, 1fr) var(--lado); min-height: 10rem; border-top: 1px solid var(--d-border); }
& .bs-ritual-lista li > div { align-self: center; padding: 1.4rem var(--ar); }
& .bs-passo { order: 2; display: grid; place-items: center; background: var(--d-bg-alt); font-size: 6.5rem; }
& .bs-ritual-lista li:nth-child(even) .bs-passo { background: var(--d-bg-elev); }
@media (min-width: 720px) { & .bs-caixa { padding-bottom: 0; } & .bs-ritual-lista { grid-template-columns: minmax(0, 1fr); } & .bs-ritual-lista li { min-height: 14rem; } & .bs-passo { font-size: 10rem; } }`),
  formato("ritual", "cartoes", `
& .bs-caixa { padding-inline: clamp(.75rem, 3vw, 4.5rem); }
& :is(.bs-titulo, .bs-lide) { margin-inline: calc(var(--ar) - clamp(.75rem, 3vw, 4.5rem)); }
& .bs-ritual-lista { gap: 4px; }
& .bs-ritual-lista li { grid-template-columns: minmax(0, 1fr); gap: .7rem; padding: 1.3rem clamp(1rem, 4vw, 2rem) 1.6rem; background: var(--d-bg-elev); }
& .bs-passo { display: grid; place-items: center; width: 2.9rem; height: 2.9rem; background: var(--d-accent-2); color: var(--d-accent-3); font-size: 1.7rem; }`),

  formato("galeria", "pares", `
& .bs-galeria-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; }
& .bs-galeria-lista li { grid-template: auto 1fr / minmax(0, 1fr); border: 0; }
& .bs-galeria-lista .bs-quadro { aspect-ratio: 4 / 5; }
& .bs-corte { align-content: start; }
& .bs-galeria-lista li:last-child:nth-child(odd) { grid-column: 1 / -1; grid-template: auto / minmax(0, 1fr) var(--lado); }
& .bs-galeria-lista li:last-child:nth-child(odd) .bs-quadro { aspect-ratio: 1; }
& .bs-galeria-lista li:last-child:nth-child(odd) .bs-corte { align-content: center; }
@media (min-width: 720px) {
  & .bs-galeria-lista { grid-template-columns: repeat(4, 1fr); }
  & .bs-galeria-lista li:last-child:nth-child(odd) { grid-template: auto / minmax(0, 1fr) var(--lado); }
  & .bs-galeria-lista li:last-child:nth-child(odd) .bs-quadro { aspect-ratio: 9 / 5; }
  & .bs-corte { padding: 1.2rem; }
  & .bs-corte h3 { font-size: 1.8rem; }
}`),
  formato("galeria", "xadrez", `
& .bs-galeria-lista li:nth-child(even) { grid-template-columns: var(--lado) minmax(0, 1fr); }
& .bs-galeria-lista li:nth-child(even) .bs-quadro { order: 2; }
& .bs-galeria-lista li:nth-child(odd) .bs-corte { background: var(--d-bg-alt); }`),

  formato("barbeiros", "alternado", `
& { padding-right: 0; }
& .bs-barbeiros-lista li { grid-template-columns: minmax(0, 1fr) 50%; align-content: stretch; padding: 0; }
& .bs-barbeiros-lista li:nth-child(even) { grid-template-columns: 50% minmax(0, 1fr); }
& .bs-barbeiros-lista .bs-quadro { position: relative; inset: auto; order: 2; width: auto; }
& .bs-barbeiros-lista li:nth-child(even) .bs-quadro { order: 0; }
& .bs-barbeiro-texto { align-self: center; order: 1; padding: 1.4rem var(--ar); }`),
  formato("barbeiros", "pares", `
& { padding-right: 0; }
& .bs-barbeiros-lista { grid-template-columns: 1fr 1fr; display: grid; gap: 4px; }
& .bs-barbeiros-lista li { grid-template-rows: auto 1fr; align-content: start; min-height: 0; padding: 0; border: 0; background: var(--d-bg-elev); }
& .bs-barbeiros-lista .bs-quadro { position: relative; inset: auto; width: auto; aspect-ratio: 3 / 4; }
& .bs-barbeiro-texto { padding: 1.1rem clamp(.8rem, 3vw, 2.5rem) 1.6rem; }
& .bs-barbeiro-texto h3 { font-size: clamp(1.45rem, 6vw, 2.8rem); }
@media (min-width: 720px) { & .bs-barbeiros-lista .bs-quadro { aspect-ratio: 1; } }`),

  formato("agendamento", "cor", `
& { background: var(--d-accent-2); color: var(--d-accent-3); }
& .bs-titulo { font-size: clamp(3.2rem, 15vw, 8rem); line-height: 1; }
& .bs-lide { color: inherit; }
& .bs-botao { background: var(--d-accent-3); color: var(--d-accent-2); }`),
  formato("agendamento", "centro", `
& { background: none; text-align: center; }
& .bs-titulo { font-size: clamp(2.2rem, 9vw, 4.2rem); }
& .bs-lide { max-width: 30rem; margin-inline: auto; }
& .bs-botao { width: auto; }`),

  formato("contato", "foto-depois", `
& { padding-right: 0; }
& .bs-caixa { display: flex; flex-direction: column; padding-top: var(--d-sec-y); }
& .bs-lado { position: relative; inset: auto; order: 2; width: calc(100% + 2 * var(--ar)); aspect-ratio: 5 / 4; margin: 2.5rem calc(-1 * var(--ar)) calc(-1 * var(--d-sec-y)); }
& .bs-lado > img { position: absolute; height: 100%; }
& .bs-rodape { padding-top: 1.6rem; }
@media (min-width: 720px) { & .bs-lado { aspect-ratio: 5 / 2; } & .bs-dados { grid-template-columns: 1fr 1fr; } }`),
  formato("contato", "coluna", `
@media (max-width: 719px) {
  & { padding-right: var(--lado); }
  & .bs-caixa { padding-top: var(--d-sec-y); }
  & .bs-lado { position: absolute; inset: 0 0 0 auto; width: var(--lado); margin: 0; aspect-ratio: auto; }
  & .bs-lado > img { position: sticky; height: 100svh; }
  & .bs-lado[data-bs-padrao] img { object-position: 68% 50%; }
  & .bs-dados dd { font-size: 1.1rem; }
  & .bs-rodape { padding-right: var(--ar); }
}
@media (min-width: 720px) {
  & { padding: 0 0 0 var(--lado); }
  & .bs-lado { inset: 0 auto 0 0; }
}`),
].join("\n");
