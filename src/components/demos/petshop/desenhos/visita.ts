/**
 * `visita`: a página conta a visita. Abre com a foto do banho em cima e a da tosa
 * embaixo, com o nome no meio; no como funciona, cada etapa é uma foto
 * de tela inteira que cobre a anterior ao rolar. Branco e verde-escuro.
 */
/* O destaque só pinta fundo de botão, sempre com a tinta dele: o resto é do bloco,
   para continuar legível com qualquer cor escolhida no editor. */
export const VISITA_CSS = `
.pf { --av: .68; }
.pf .pf-secao { padding-block: var(--d-sec-y); }
.pf .pf-titulo { font-size: clamp(2.3rem, 10vw, 4.6rem); font-weight: 700; line-height: 1; letter-spacing: -.035em; }
.pf h3 { font-size: 1.3rem; font-weight: 700; line-height: 1.15; letter-spacing: -.015em; }
.pf .pf-lide { margin-top: .7rem; font-size: 1.1rem; color: var(--d-muted); }

/* Abertura: foto, bloco verde com o nome, foto. */
.pf .pf-hero { display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(8.5rem, 22svh) auto auto auto minmax(15rem, 1fr); min-height: 100svh; background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-chega, .pf .pf-sai { position: relative; display: grid; min-height: 0; }
.pf .pf-hero figure { margin: 0; }
.pf .pf-hero figcaption { position: absolute; left: 0; bottom: 0; padding: .4rem .9rem .4rem var(--goteira); background: var(--d-bloco); color: var(--d-bloco-ink); font-weight: 700; }
.pf .pf-chega figcaption { padding-block: .5rem 0; }
.pf .pf-chega [data-pf-padrao] img { object-position: 80% 28%; }
.pf .pf-topo { grid-row: 1; }
.pf .pf-chega { grid-row: 2; }
.pf .pf-hero .pf-nome-caixa { grid-row: 3; }
.pf .pf-hero-texto { grid-row: 4; }
.pf .pf-hero > .pf-acoes { grid-row: 5; }
.pf .pf-sai { grid-row: 6; }
.pf .pf-hero > :is(.pf-nome-caixa, .pf-hero-texto, .pf-acoes) { margin-inline: var(--goteira); }
.pf .pf-sai figcaption { inset: 0 auto auto 0; padding-block: 0 .5rem; }
.pf .pf-sai [data-pf-padrao] img { object-position: 60% 12%; }
.pf .pf-hero .pf-nome-caixa { padding-top: .8rem; }
.pf .pf-nome { --base: min(15.5vw, 8.5rem); font-weight: 800; line-height: .94; letter-spacing: calc(-.045em + var(--d-hero-espaco)); }
.pf .pf-hero-texto { margin-top: .7rem; }
.pf .pf-slogan { font-size: 1.15rem; line-height: 1.3; }
.pf .pf-hero .pf-acoes { margin-block: .9rem 1.1rem; }
.pf .pf-hero .pf-botao { background: var(--d-bg-elev); color: var(--d-bloco); }
@keyframes pf-abre { from { transform: scale(1.12); } to { transform: none; } }
@media (prefers-reduced-motion: no-preference) {
  .pf:not([data-d-anim="nenhuma"]) .pf-sai img { animation: pf-abre 1.4s cubic-bezier(.2, .8, .2, 1) both; }
}

.pf .pf-faixa { padding-block: 1.6rem; border-bottom: 1px solid var(--d-border); }
.pf .pf-faixa-lista { width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; display: grid; gap: .25rem; font-weight: 600; font-size: 1.15rem; }

/* Etapas: cada uma gruda no alto e a seguinte passa por cima. */
.pf .pf-comoFunciona { padding-bottom: 0; }
.pf .pf-etapas { margin: 1.5rem calc(50% - 50vw) 0; }
.pf .pf-etapas li { position: sticky; top: 0; display: grid; grid-template-rows: 1fr auto; height: min(49svh, 30rem); background: var(--d-bg); }
.pf .pf-etapas [data-pf-slot="equipe-2"][data-pf-padrao] img { object-position: 45% 8%; }
.pf .pf-etapa-texto { display: grid; grid-template-columns: auto 1fr; gap: 1rem; min-height: 7.4rem; padding: 1.1rem var(--goteira) 1.3rem; background: var(--d-bg); }
.pf .pf-etapas li:nth-child(even) .pf-etapa-texto { background: var(--d-bg-alt); }
.pf .pf-etapas li:last-child .pf-etapa-texto { background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-etapas li:last-child .pf-item-texto { color: inherit; }
.pf .pf-passo { font-family: var(--d-display); font-size: 3.4rem; font-weight: 800; line-height: .8; letter-spacing: -.05em; }
.pf .pf-etapa-texto h3 { font-size: 1.5rem; }
.pf .pf-item-texto { margin-top: .25rem; color: var(--d-muted); }
.pf .pf-item-sub { font-weight: 600; }

.pf .pf-servicos .pf-caixa { display: flex; flex-direction: column; }
.pf .pf-par { display: grid; grid-template-columns: 1.25fr 1fr; gap: .5rem; height: 11.5rem; margin-top: 1.3rem; }
/* Sem miniatura: o nome grande, o preço e o botão na mesma linha de leitura. */
.pf .pf-servicos-lista { margin-top: .6rem; }
.pf .pf-servicos-lista li { display: grid; grid-template-columns: 1fr auto; column-gap: 1rem; row-gap: .35rem; align-items: center; padding-block: 1rem 1.05rem; }
.pf .pf-servicos-lista li + li { border-top: 1px solid var(--d-border); }
.pf .pf-servico-texto { grid-column: 1 / -1; }
.pf .pf-servico-texto h3 { font-size: 1.6rem; }
.pf .pf-servico-texto p { margin-top: .15rem; line-height: 1.35; color: var(--d-muted); }
.pf .pf-preco b { font-size: 1.35rem; }
.pf .pf-marcar { background: var(--d-accent); color: var(--d-accent-ink); }
.pf .pf-servicos .pf-acoes { display: none; }

/* A ficha: papel branco com fio verde sobre o fundo claro. */
.pf .pf-pedido { background: var(--d-bg-alt); }
.pf .pf-ficha { margin-top: 1.4rem; border: 2px solid var(--d-bloco); border-radius: var(--d-radius); background: var(--d-bg-elev); overflow: hidden; }
.pf .pf-grupo { padding: .9rem 1rem .55rem; border-bottom: 1px solid var(--d-border); }
.pf .pf-grupo legend { float: left; width: 100%; margin-bottom: .1rem; color: var(--d-muted); }
.pf .pf-grupo > div { clear: both; display: grid; grid-template-columns: 1fr 1fr; column-gap: .6rem; }
.pf .pf-grupo-porte > div { grid-template-columns: repeat(3, auto); }
/* Quadradinho de ficha, preenchido quando marcado. */
.pf .pf-opcao-nome { display: flex; align-items: center; gap: .55rem; min-height: 2.9rem; font-weight: 600; line-height: 1.2; }
.pf .pf-opcao-nome::before { content: ""; flex: none; box-sizing: border-box; width: 1.3rem; height: 1.3rem; border: 2px solid var(--d-bloco); }
.pf .pf-opcao :checked + label .pf-opcao-nome { color: var(--d-bloco); font-weight: 700; }
.pf .pf-opcao :checked + label .pf-opcao-nome::before { background: var(--d-bloco); box-shadow: inset 0 0 0 3px var(--d-bg-elev); }
.pf .pf-envio { padding: 1.1rem 1rem 1rem; background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-mensagem { margin-top: .3rem; font-size: 1.25rem; font-weight: 600; line-height: 1.35; }
.pf .pf-envio .pf-botao { width: 100%; margin-top: 1rem; background: var(--d-bg-elev); color: var(--d-bloco); }

.pf .pf-equipe-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.4rem .9rem; margin-top: 1.4rem; }
.pf .pf-equipe-lista .pf-quadro { aspect-ratio: 5 / 4; }
.pf .pf-equipe-texto { padding-top: .7rem; }
.pf .pf-equipe-texto h3 { font-size: 1.15rem; }
.pf .pf-equipe-texto .pf-item-texto { font-size: 1rem; line-height: 1.35; }

/* Uma grande e o resto numa tira que passa para o lado. */
.pf .pf-galeria-lista { display: flex; gap: .5rem; margin: 1.4rem calc(50% - 50vw) 0; padding-inline: var(--goteira); overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: var(--goteira); scrollbar-width: none; }
.pf .pf-galeria-lista::-webkit-scrollbar { display: none; }
.pf .pf-galeria-lista li { flex: 0 0 56vw; max-width: 24rem; scroll-snap-align: start; }
.pf .pf-galeria-lista li:first-child { flex-basis: 78vw; max-width: 34rem; }
.pf .pf-galeria-lista .pf-quadro { height: 21rem; }
.pf .pf-legenda { padding-top: .5rem; }

.pf .pf-diferenciais { background: var(--d-bg-alt); }
.pf .pf-saber { margin-top: 1rem; }
.pf .pf-saber li { padding-block: .9rem; }
.pf .pf-saber li + li { border-top: 1px solid var(--d-border); }

.pf .pf-numeros-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; }
.pf .pf-numeros-lista li { display: grid; }
.pf .pf-numeros-lista b { font-family: var(--d-display); font-size: 2.8rem; font-weight: 800; line-height: 1.05; letter-spacing: -.04em; color: var(--d-bloco); }
.pf .pf-falas { display: grid; gap: 1.5rem; margin-top: 1.4rem; }
.pf .pf-falas li { padding-left: 1.1rem; border-left: 4px solid var(--d-bloco); }
.pf .pf-falas blockquote { font-size: 1.25rem; line-height: 1.4; }
.pf .pf-fala-autor { display: grid; margin-top: .6rem; color: var(--d-muted); }

.pf .pf-ctaFinal .pf-titulo { font-size: clamp(2.8rem, 13vw, 6.4rem); font-weight: 800; }
.pf .pf-ctaFinal .pf-botao { width: 100%; margin-top: 1.4rem; }

.pf .pf-contato { background: var(--d-bloco); color: var(--d-bloco-ink); padding-bottom: 1.6rem; }
.pf .pf-dados { margin-top: 1.2rem; }
.pf .pf-dados > div { display: grid; grid-template-columns: 6.2rem 1fr; gap: 1rem; padding-block: .8rem; border-top: 1px solid rgb(255 255 255 / .35); }
.pf .pf-contato .pf-acoes { margin-top: 1.4rem; }
.pf .pf-contato .pf-botao { background: var(--d-bg-elev); color: var(--d-bloco); }
.pf .pf-rodape { margin-top: 2.2rem; }

@media (min-width: 480px) { .pf .pf-equipe-lista .pf-quadro { aspect-ratio: 16 / 9; } }
@media (min-width: 1000px) {
  .pf .pf-hero { grid-template-columns: 1fr 1.15fr 1fr; grid-template-rows: auto 1fr auto auto 1fr; min-height: min(100svh, 56rem); }
  .pf .pf-topo { grid-column: 1 / -1; }
  .pf .pf-chega { grid-area: 2 / 1 / 6 / 2; }
  .pf .pf-sai { grid-area: 2 / 3 / 6 / 4; }
  .pf .pf-hero > :is(.pf-nome-caixa, .pf-hero-texto, .pf-acoes) { grid-column: 2; margin-inline: 2.5rem; }
  .pf .pf-hero .pf-nome-caixa { grid-row: 2; align-self: end; }
  .pf .pf-hero-texto { grid-row: 3; }
  .pf .pf-hero > .pf-acoes { grid-row: 4; }
  .pf .pf-nome { --base: 6.2vw; }
  .pf .pf-slogan { font-size: 1.35rem; }
  .pf .pf-faixa-lista { grid-auto-flow: column; justify-content: space-between; }
  .pf .pf-etapas li { grid-template: 1fr / 1.35fr 1fr; height: min(80svh, 44rem); }
  .pf .pf-etapa-texto { align-content: center; padding: 3rem 4rem; gap: 2rem; }
  .pf .pf-passo { font-size: 8rem; }
  .pf .pf-etapa-texto h3 { font-size: 2.4rem; }
  .pf .pf-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; column-gap: 3rem; }
  .pf .pf-servicos-lista li:nth-child(2) { border-top: 0; }
  .pf .pf-par { height: 24rem; gap: 1rem; }
  .pf .pf-ficha { display: grid; grid-template-columns: 1.3fr 1fr; }
  .pf .pf-escolhas .pf-grupo:last-child { border-bottom: 0; }
  .pf .pf-envio { display: flex; flex-direction: column; justify-content: flex-end; padding: 2rem; }
  .pf .pf-mensagem { font-size: 1.7rem; }
  .pf .pf-equipe-lista { grid-template-columns: repeat(4, 1fr); gap: 1.5rem; }
  .pf .pf-equipe-lista .pf-quadro { aspect-ratio: 5 / 4; }
  .pf .pf-galeria-lista { padding-inline: max(var(--goteira), calc(50vw - 38rem)); }
  .pf .pf-galeria-lista .pf-quadro { height: 30rem; }
  .pf .pf-diferenciais .pf-caixa { display: grid; grid-template-columns: 1fr 1.4fr; gap: 4rem; }
  .pf .pf-saber { margin: 0; }
  .pf .pf-numeros-lista, .pf .pf-falas { grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 2.5rem; }
  .pf .pf-ctaFinal .pf-caixa { display: flex; align-items: end; justify-content: space-between; gap: 3rem; }
  .pf .pf-ctaFinal .pf-botao { flex: none; width: auto; padding-inline: 3rem; }
  .pf .pf-dados { display: grid; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 0 2.5rem; }
  .pf .pf-dados > div { grid-template-columns: 1fr; gap: .2rem; align-content: start; }
}
`;
