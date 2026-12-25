/**
 * `olhar`: a página é uma pilha de fatias de foto, de borda a borda, e cada
 * uma mostra só os olhos e o focinho de um bicho. Na abertura elas se empilham
 * sem espaço; nos serviços, cada fatia abre uma linha com nome, preço e botão.
 *
 * A fatia da foto padrão é calculada: `--ex`/`--ey` é o ponto entre os olhos e
 * o focinho (fração da foto), `--z` quantas vezes a foto é mais larga que a
 * fatia e `--ar` altura/largura do arquivo. A foto do lead entra no recorte
 * comum, com o centro um pouco acima do meio.
 */
export const OLHAR_CSS = `
.pf { --av: .62; }
.pf .pf-secao { padding-block: var(--d-sec-y); }
.pf .pf-titulo { font-size: clamp(2.5rem, 11vw, 5.2rem); line-height: 1.02; letter-spacing: -.02em; }
.pf h3 { font-size: 1.6rem; line-height: 1.12; letter-spacing: -.01em; }
.pf .pf-lide { margin-top: .7rem; font-size: 1.1rem; color: var(--d-muted); }

.pf .pf-fatia { container-type: size; }
.pf .pf-fatia:not([data-pf-padrao]) img { object-position: 50% 32%; }
.pf .pf-fatia[data-pf-padrao] { --ar: 1; --z: 2; --w: max(calc(var(--z) * 100cqw), calc(100cqh / var(--ar))); }
.pf .pf-fatia[data-pf-padrao] img { inset: auto; width: var(--w); max-width: none; height: calc(var(--w) * var(--ar)); left: calc(50cqw - var(--ex) * var(--w)); top: calc(50cqh - var(--ey) * var(--ar) * var(--w)); }
.pf .pf-fatia[data-pf-slot="hero"] { --ex: .585; --ey: .165; --ar: 1.087; --z: 1.95; }
.pf .pf-fatia[data-pf-slot="galeria-1"] { --ex: .465; --ey: .45; --z: 2; }
.pf .pf-fatia[data-pf-slot="galeria-2"] { --ex: .685; --ey: .37; --z: 1.75; }
.pf .pf-fatia[data-pf-slot="galeria-3"] { --ex: .535; --ey: .26; --z: 1.5; }
.pf .pf-fatia[data-pf-slot="galeria-4"] { --ex: .33; --ey: .225; --z: 2.2; }
.pf .pf-fatia[data-pf-slot="galeria-5"] { --ex: .556; --ey: .25; --z: 1.45; }
.pf .pf-fatia[data-pf-slot="galeria-6"] { --ex: .465; --ey: .485; --z: 2.3; }
.pf .pf-fatia[data-pf-slot="servico-1"] { --ex: .68; --ey: .42; --ar: .667; --z: 2; }
.pf .pf-fatia[data-pf-slot="servico-2"] { --ex: .45; --ey: .4; --ar: .667; --z: 1.9; }
.pf .pf-fatia[data-pf-slot="servico-3"] { --ex: .5; --ey: .38; --ar: .667; --z: 1.35; }
.pf .pf-fatia[data-pf-slot="servico-4"] { --ex: .52; --ey: .52; --ar: .797; --z: 1.04; }
/* O movimento só dela: a fatia desliza de leve enquanto passa, como quem segue com os olhos. */
@keyframes pf-segue { from { transform: translateX(-3.2%); } to { transform: translateX(3.2%); } }
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .pf:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .pf-servicos-lista .pf-fatia[data-pf-padrao] img { animation: pf-segue linear both; animation-timeline: view(); }
    .pf:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .pf-servicos-lista li:nth-child(even) .pf-fatia[data-pf-padrao] img { animation-direction: reverse; }
  }
}

.pf .pf-hero { display: flex; flex-direction: column; min-height: 100svh; }
.pf .pf-hero > :not(.pf-topo, .pf-pilha) { margin-inline: var(--goteira); }
.pf .pf-nome { --base: min(17.5vw, 9rem); line-height: .98; letter-spacing: calc(-.03em + var(--d-hero-espaco)); }
.pf .pf-nome-caixa { margin-top: .4rem; }
.pf .pf-hero-texto { margin-top: .8rem; }
.pf .pf-slogan { font-size: 1.2rem; font-weight: 600; line-height: 1.3; text-wrap: balance; }
.pf .pf-hero-p { margin-top: .25rem; color: var(--d-muted); }
.pf .pf-fatos { margin-top: .5rem; }
.pf .pf-hero > .pf-acoes { margin-block: 1.1rem 1.4rem; }
.pf .pf-pilha { order: 9; flex: 1 1 auto; display: grid; grid-template-rows: 1.25fr 1fr 1fr; min-height: 22rem; }

.pf .pf-servicos-lista { margin: 1.5rem calc(50% - 50vw) 0; }
.pf .pf-servicos-lista li { display: grid; grid-template-columns: 1fr auto; column-gap: 1rem; row-gap: .6rem; align-items: start; padding-bottom: 1.6rem; }
.pf .pf-servicos-lista .pf-fatia { grid-column: 1 / -1; height: 31vw; max-height: 8.5rem; }
.pf .pf-servicos-lista li > :not(.pf-fatia) { margin-inline: var(--goteira); }
.pf .pf-servico-texto { grid-area: 2 / 1 / 4 / 2; margin-right: 0 !important; }
.pf .pf-servico-texto p { margin-top: .2rem; line-height: 1.35; color: var(--d-muted); }
.pf .pf-preco { grid-area: 2 / 2; display: grid; margin-left: 0 !important; padding-top: .25rem; text-align: right; }
/* Na fonte de título o zero parece um "o": o valor fica na do texto. */
.pf .pf-preco b { font-size: 1.45rem; font-weight: 700; letter-spacing: -.02em; }
.pf .pf-marcar { grid-area: 3 / 2; margin-left: 0 !important; min-height: 3rem; background: var(--d-accent); color: var(--d-accent-ink); }
.pf .pf-servicos .pf-acoes { display: none; }
.pf .pf-servicos { padding-bottom: calc(var(--d-sec-y) * .5); }

/* Três frases em branco, de borda a borda. */
.pf .pf-faixa { padding: 0; }
.pf .pf-faixa-lista { display: grid; padding: 1.3rem var(--goteira) 1.5rem; background: var(--d-bloco); color: var(--d-bloco-ink); font-family: var(--d-display); font-size: 1.45rem; line-height: 1.4; }

.pf .pf-pedido { background: var(--d-bg-alt); }
.pf .pf-escolhas { display: grid; gap: 1.3rem; margin-top: 1.5rem; }
.pf .pf-grupo legend { margin-bottom: .5rem; font-family: var(--d-display); font-size: 1.35rem; }
.pf .pf-grupo > div { display: grid; grid-template-columns: 1fr 1fr; gap: 2px; }
.pf .pf-grupo-porte > div { grid-template-columns: repeat(3, 1fr); }
.pf .pf-opcao-nome { display: grid; align-items: center; min-height: 3.4rem; padding: .4rem .9rem; background: var(--d-bg-elev); font-weight: 600; line-height: 1.2; transition: background .18s, color .18s; }
.pf .pf-grupo-bicho .pf-opcao-nome { min-height: 4.4rem; font-family: var(--d-display); font-size: 1.5rem; font-weight: 400; }
.pf .pf-opcao :checked + label .pf-opcao-nome { background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-envio { margin-top: 1.7rem; }
.pf .pf-envio-rotulo { color: var(--d-muted); }
.pf .pf-mensagem { margin-top: .3rem; font-family: var(--d-display); font-size: 1.6rem; line-height: 1.25; }
.pf .pf-envio .pf-botao { width: 100%; margin-top: 1.2rem; }

.pf .pf-galeria-lista { display: grid; grid-template-columns: 1fr 1fr; margin: 1.4rem calc(50% - 50vw) 0; }
.pf .pf-galeria-lista .pf-quadro { aspect-ratio: 1; }
.pf .pf-galeria { padding-bottom: 0; }
.pf .pf-legenda { padding: .6rem var(--goteira) 1rem; }

.pf .pf-etapas { margin-top: 1.4rem; }
.pf .pf-etapas li { padding-block: 1rem; border-top: 1px solid var(--d-border); }
.pf .pf-passo { display: none; }
.pf .pf-item-texto { margin-top: .2rem; color: var(--d-muted); }
.pf .pf-item-sub { font-weight: 600; }

/* Fatias em pé: a mão de quem cuida, com a função ao lado. */
.pf .pf-equipe { background: var(--d-bg-alt); }
.pf .pf-equipe-lista { margin: 1.5rem calc(50% - 50vw) 0; }
.pf .pf-equipe-lista li { display: grid; grid-template-columns: 44% 1fr; align-items: center; }
.pf .pf-equipe-lista li:nth-child(even) { grid-template-columns: 1fr 44%; }
.pf .pf-equipe-lista li:nth-child(even) .pf-quadro { order: 2; }
.pf .pf-equipe-lista .pf-quadro { height: 8.75rem; }
.pf .pf-equipe-texto { padding: .8rem var(--goteira); }
.pf .pf-equipe { padding-bottom: 0; }

.pf .pf-saber { margin-top: 1.4rem; display: grid; gap: 1.2rem; }
.pf .pf-saber h3 { font-size: 1.4rem; }

.pf .pf-numeros-lista { display: grid; gap: 1rem; }
.pf .pf-numeros-lista li { display: grid; }
.pf .pf-numeros-lista b { font-family: var(--d-display); font-size: 3.4rem; font-weight: 400; line-height: 1; }
.pf .pf-falas { display: grid; gap: 1.6rem; margin-top: 1.4rem; }
.pf .pf-falas blockquote { font-family: var(--d-display); font-size: 1.5rem; line-height: 1.3; }
.pf .pf-fala-autor { display: grid; margin-top: .6rem; color: var(--d-muted); }

.pf .pf-ctaFinal { background: var(--d-accent); color: var(--d-accent-ink); }
.pf .pf-ctaFinal .pf-titulo { font-size: clamp(3rem, 14vw, 7rem); line-height: 1.1; }
.pf .pf-ctaFinal .pf-lide { color: inherit; }
.pf .pf-ctaFinal .pf-botao { width: 100%; margin-top: 1.4rem; background: var(--d-accent-ink); color: var(--d-accent); }

.pf .pf-contato { padding: 0 0 1.6rem; }
.pf .pf-contato > .pf-fatia { height: 40vw; max-height: 22rem; }
.pf .pf-contato .pf-titulo { margin-top: 2rem; }
.pf .pf-dados { margin-top: 1.2rem; display: grid; gap: .9rem; }
.pf .pf-dados dt { color: var(--d-muted); }
.pf .pf-dados dd { font-size: 1.2rem; }
.pf .pf-contato .pf-acoes { margin-top: 1.5rem; }
.pf .pf-rodape { margin-top: 2.2rem; color: var(--d-muted); }

@media (min-width: 480px) { .pf .pf-galeria-lista { grid-template-columns: repeat(3, 1fr); } }
@media (min-width: 1000px) {
  .pf .pf-hero { display: grid; grid-template-columns: 1fr 1.15fr; grid-template-rows: auto 1fr auto auto 1fr; min-height: min(100svh, 58rem); }
  .pf .pf-topo { grid-area: 1 / 1; }
  .pf .pf-nome-caixa { grid-area: 2 / 1; align-self: end; }
  .pf .pf-nome { --base: 7.6vw; }
  .pf .pf-hero-texto { grid-area: 3 / 1; }
  .pf .pf-slogan { font-size: 1.5rem; }
  .pf .pf-hero > .pf-acoes { grid-area: 4 / 1; margin-top: 1.8rem; }
  .pf .pf-pilha { grid-area: 1 / 2 / 6 / 3; }
  .pf .pf-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; row-gap: 1.5rem; }
  .pf .pf-servicos-lista .pf-fatia { height: 17vw; max-height: 17rem; }
  .pf .pf-faixa-lista { grid-auto-flow: column; justify-content: space-around; font-size: 1.9rem; padding-block: 2rem; }
  .pf .pf-ficha { display: grid; grid-template-columns: 1.2fr 1fr; gap: 5rem; align-items: end; }
  .pf .pf-grupo-servicos > div { grid-template-columns: repeat(3, 1fr); }
  .pf .pf-mensagem { font-size: 2.4rem; line-height: 1.15; }
  .pf .pf-envio .pf-botao { width: auto; }
  .pf .pf-galeria-lista { grid-template-columns: repeat(3, 1fr); }
  .pf .pf-etapas { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2.5rem; }
  .pf .pf-equipe-lista { display: grid; grid-template-columns: repeat(4, 1fr); }
  .pf .pf-equipe-lista li, .pf .pf-equipe-lista li:nth-child(even) { grid-template-columns: 1fr; align-content: start; }
  .pf .pf-equipe-lista li:nth-child(even) .pf-quadro { order: 0; }
  .pf .pf-equipe-lista .pf-quadro { height: auto; aspect-ratio: 3 / 4; }
  .pf .pf-equipe-texto { padding: 1.4rem 2rem 3rem; }
  .pf .pf-diferenciais .pf-caixa { display: grid; grid-template-columns: 1fr 1.6fr; gap: 4rem; }
  .pf .pf-saber { grid-template-columns: 1fr 1fr; gap: 2.5rem; margin: 0; }
  .pf .pf-numeros-lista, .pf .pf-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); gap: 3rem; }
  .pf .pf-ctaFinal .pf-caixa { display: flex; align-items: end; justify-content: space-between; gap: 3rem; }
  .pf .pf-ctaFinal .pf-botao { flex: none; width: auto; padding-inline: 3rem; }
  .pf .pf-dados { grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 2rem; }
}
`;
