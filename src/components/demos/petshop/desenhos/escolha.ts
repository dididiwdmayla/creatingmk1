/**
 * `escolha`: as fotos são os botões. Na abertura, cachorro ou gato em duas
 * fotos lado a lado; nos serviços, cada linha é uma caixa de marcar com foto;
 * no pedido, o porte são três fotos em altura crescente. O que foi escolhido
 * inverte de cor, sempre do mesmo jeito.
 */
export const ESCOLHA_CSS = `
.pf { --av: .52; --r: var(--d-radius); }
.pf :is(.pf-titulo, h3, .pf-opcao-nome) { font-family: var(--d-display); }
.pf .pf-titulo { font-size: clamp(2.5rem, 11.5vw, 5rem); font-weight: 900; line-height: .95; letter-spacing: -.03em; }
.pf h3 { font-size: 1.35rem; font-weight: 800; line-height: 1.1; letter-spacing: -.01em; }
.pf .pf-lide { margin-top: .7rem; font-size: 1.1rem; }
.pf .pf-secao { padding-block: var(--d-sec-y); }

.pf .pf-hero { display: flex; flex-direction: column; min-height: 100svh; padding-bottom: 5.4rem; }
.pf .pf-hero > :not(.pf-topo) { margin-inline: var(--goteira); }
.pf .pf-nome { --base: min(19vw, 9.5rem); font-weight: 900; line-height: .88; letter-spacing: calc(-.04em + var(--d-hero-espaco)); }
.pf .pf-nome-caixa { margin-top: .2rem; }
.pf .pf-hero-texto { margin-top: .85rem; }
.pf .pf-slogan { font-size: 1.2rem; font-weight: 700; line-height: 1.25; }
.pf .pf-apoio { font-weight: 600; }
.pf .pf-fatos { display: flex; flex-wrap: wrap; gap: .2rem 1rem; margin-top: .4rem; }

/* As duas fotos: o rótulo fica embaixo, em bloco próprio. */
.pf .pf-bichos { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem; flex: 1 1 auto; min-height: 15rem; margin-top: .9rem; }
.pf .pf-bichos .pf-opcao label { grid-template-rows: 1fr auto; border-radius: var(--r); overflow: hidden; background: var(--d-bg-elev); transition: transform .35s cubic-bezier(.2, .9, .3, 1), background .2s, color .2s; }
.pf .pf-bichos .pf-quadro img { transition: transform .5s cubic-bezier(.2, .9, .3, 1); }
.pf .pf-bichos .pf-opcao-nome { display: flex; align-items: center; justify-content: space-between; gap: .5rem; min-height: 3.4rem; padding: .3rem .9rem; font-size: 1.3rem; font-weight: 800; }
.pf .pf-bichos .pf-opcao-nome::after, .pf .pf-visto { content: ""; flex: none; box-sizing: border-box; width: 1.5rem; height: 1.5rem; border: 2.5px solid currentColor; border-radius: 50%; }
.pf .pf-bichos :checked + label { background: var(--d-accent); color: var(--d-accent-ink); }
.pf .pf-bichos :checked + label .pf-opcao-nome::after { border-width: .5rem; }
/* O movimento só dela: a escolhida cresce e a outra recua. */
.pf:not([data-d-anim="nenhuma"]) .pf-bichos :checked + label { transform: scale(1.02); }
.pf:not([data-d-anim="nenhuma"]) .pf-bichos:has(:checked) :not(:checked) + label { transform: scale(.95); }
.pf:not([data-d-anim="nenhuma"]) .pf-bichos :checked + label img { transform: scale(1.09); }
.pf .pf-bichos .pf-quadro[data-pf-slot="hero"][data-pf-padrao] img { object-position: 64% 0; }
.pf .pf-bichos .pf-quadro[data-pf-slot="galeria-5"][data-pf-padrao] img { object-position: 64% 0; }
.pf .pf-hero .pf-acoes { margin-top: .8rem; justify-content: center; gap: .1rem 1.5rem; }
.pf .pf-hero .pf-botao { width: 100%; font-size: 1.2rem; }

.pf .pf-servicos { background: var(--d-bg-elev); }
.pf .pf-para-quem { margin-top: .5rem; font-family: var(--d-display); font-size: 1.35rem; font-weight: 700; }
.pf .pf-servicos-lista { margin: 1.3rem calc(-1 * var(--goteira)) 0; }
.pf .pf-servicos-lista li { display: grid; grid-template-columns: 5.5rem 1fr auto; column-gap: .9rem; align-items: center; padding: .7rem var(--goteira); border-top: 1px solid var(--d-border); transition: background .18s; }
.pf .pf-servicos-lista li:last-child { border-bottom: 1px solid var(--d-border); }
.pf .pf-servicos-lista .pf-quadro { grid-row: 1 / 3; width: 5.5rem; height: 5.5rem; border-radius: var(--r); }
.pf .pf-servicos-lista li:not(:has(.pf-quadro)) { grid-template-columns: 0 1fr auto; column-gap: 0; }
.pf .pf-servico-texto { grid-area: 1 / 2; align-self: end; }
.pf .pf-servico-texto p { margin-top: .15rem; line-height: 1.3; color: var(--d-muted); }
.pf .pf-preco { grid-area: 2 / 2; align-self: start; margin-top: .15rem; }
.pf .pf-preco b { font-family: var(--d-display); font-size: 1.25rem; font-weight: 800; }
.pf .pf-visto { grid-area: 1 / 3 / 3 / 4; border-radius: .45rem; width: 1.75rem; height: 1.75rem; }
.pf .pf-servicos-lista li:has(:checked) { background: var(--d-bg); }
.pf .pf-servicos-lista li:has(:checked) .pf-servico-texto p { color: var(--d-text); }
.pf .pf-servicos-lista li:has(:checked) .pf-visto { background: currentColor; box-shadow: inset 0 0 0 .22rem var(--d-bg); }
.pf .pf-servicos .pf-acoes { margin-top: 1.4rem; }
.pf .pf-servicos .pf-botao { width: 100%; }

.pf .pf-pedido { background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-escolhas { display: grid; gap: 1.4rem; margin-top: 1.4rem; }
.pf .pf-grupo legend { margin-bottom: .6rem; font-weight: 700; }
.pf .pf-grupo > div { display: flex; flex-wrap: wrap; gap: .5rem; }
.pf .pf-grupo-bicho > div > * { flex: 1; }
.pf .pf-grupo .pf-opcao-nome { display: grid; place-items: center; min-height: 3rem; padding: .3rem 1rem; border: 2px solid currentColor; border-radius: var(--r); font-size: 1.1rem; font-weight: 700; transition: background .18s, color .18s; }
.pf .pf-grupo :checked + label .pf-opcao-nome { background: var(--d-bg); border-color: var(--d-bg); color: var(--d-text); }
/* O porte é a altura da foto: as três ficam em pé na mesma linha. */
.pf .pf-grupo-porte > div { display: grid; grid-template-columns: 1fr 1.15fr 1.3fr; align-items: end; gap: .5rem; }
.pf .pf-grupo-porte label { grid-template-rows: auto auto; gap: .4rem; }
.pf .pf-grupo-porte .pf-quadro { height: 7rem; border-radius: var(--r); }
.pf .pf-grupo-porte [data-pf-valor="medio"] .pf-quadro { height: 10rem; }
.pf .pf-grupo-porte [data-pf-valor="grande"] .pf-quadro { height: 13rem; }
.pf .pf-grupo-porte [data-pf-slot="galeria-6"][data-pf-padrao] img { object-position: 44% 100%; transform: scale(1.45); transform-origin: 44% 72%; }
.pf .pf-grupo-porte [data-pf-slot="galeria-2"][data-pf-padrao] img { object-position: 82% 40%; }
.pf .pf-grupo-porte [data-pf-slot="galeria-4"][data-pf-padrao] img { object-position: 8% 0; transform: scale(1.12); transform-origin: 30% 10%; }
.pf .pf-grupo-porte .pf-opcao-nome { padding-inline: .2rem; }
.pf .pf-grupo-porte .pf-quadro { outline: 0 solid var(--d-bg); transition: outline-width .15s; }
.pf .pf-grupo-porte :checked + label .pf-quadro { outline-width: 4px; }
.pf .pf-envio { margin-top: 1.6rem; }
.pf .pf-envio-rotulo { font-weight: 700; }
.pf .pf-mensagem { margin-top: .5rem; padding: 1.1rem 1.2rem; border-radius: var(--r) var(--r) var(--r) 0; background: var(--d-bg-elev); color: var(--d-text); font-size: 1.2rem; font-weight: 600; line-height: 1.35; }
.pf .pf-envio .pf-botao { width: 100%; margin-top: .8rem; background: var(--d-bg); color: var(--d-text); }

.pf .pf-faixa { padding-block: calc(var(--d-sec-y) * .9); }
.pf .pf-faixa-lista { width: min(100% - 2 * var(--goteira), 76rem); margin-inline: auto; font-family: var(--d-display); font-size: clamp(2.1rem, 9.6vw, 5.2rem); font-weight: 900; line-height: 1; letter-spacing: -.03em; }
.pf .pf-faixa-lista li + li { margin-top: .3em; padding-top: .3em; border-top: 3px solid var(--d-text); }

.pf .pf-comoFunciona { background: var(--d-bg-alt); }
.pf .pf-etapas { margin-top: 1.4rem; display: grid; gap: 1.1rem; }
.pf .pf-etapa-texto { display: grid; grid-template-columns: 2.9rem 1fr; gap: 1rem; }
.pf .pf-passo { display: grid; place-items: center; width: 2.9rem; height: 2.9rem; border-radius: var(--r); background: var(--d-accent); color: var(--d-accent-ink); font-family: var(--d-display); font-size: 1.4rem; font-weight: 900; }
.pf .pf-item-texto { margin-top: .2rem; color: var(--d-muted); }
.pf .pf-item-sub { font-weight: 700; }

.pf .pf-equipe { background: var(--d-bg-elev); }
.pf .pf-equipe-lista { display: flex; gap: .7rem; margin: 1.4rem calc(50% - 50vw) 0; padding-inline: max(var(--goteira), calc(50vw - 38rem)); overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: max(var(--goteira), calc(50vw - 38rem)); scrollbar-width: none; }
.pf .pf-equipe-lista::-webkit-scrollbar { display: none; }
.pf .pf-equipe-lista li { flex: 0 0 min(62vw, 17rem); scroll-snap-align: start; }
.pf .pf-equipe-lista .pf-quadro { aspect-ratio: 1; border-radius: var(--r); }
.pf .pf-equipe-texto { padding: .8rem .2rem 0; }

/* Duas colunas desencontradas, encostadas na borda da tela. */
.pf .pf-galeria { background: var(--d-bg-elev); padding-top: 0; }
.pf .pf-galeria-lista { columns: 2; column-gap: .5rem; margin: 1.4rem calc(.5rem - var(--goteira)) 0; }
.pf .pf-galeria-lista li { break-inside: avoid; margin-bottom: .5rem; }
.pf .pf-galeria-lista .pf-quadro { aspect-ratio: 1; border-radius: var(--r); }
.pf .pf-galeria-lista li:is(:nth-child(1), :nth-child(5)) .pf-quadro { aspect-ratio: 4 / 5; }
.pf .pf-galeria-lista li:nth-child(3) .pf-quadro { aspect-ratio: 5 / 4; }
.pf .pf-galeria-lista li:nth-child(4) .pf-quadro { aspect-ratio: 6 / 5; }
.pf .pf-legenda { padding: .5rem .3rem .3rem; }

.pf .pf-saber { margin-top: 1.4rem; }
.pf .pf-saber li { padding-block: 1rem; border-top: 3px solid var(--d-text); }
.pf .pf-saber .pf-item-texto { color: var(--d-text); }

.pf .pf-numeros-lista { display: flex; flex-wrap: wrap; gap: 1.2rem 2.5rem; }
.pf .pf-numeros-lista li { display: grid; }
.pf .pf-numeros-lista b { font-family: var(--d-display); font-size: 3.2rem; font-weight: 900; line-height: 1; letter-spacing: -.03em; }
.pf .pf-depoimentos { background: var(--d-bg-alt); }
.pf .pf-falas { display: grid; gap: .8rem; margin-top: 1.4rem; }
.pf .pf-falas li { padding: 1.3rem; border-radius: var(--r); background: var(--d-bg-elev); }
.pf .pf-falas blockquote { font-size: 1.2rem; line-height: 1.35; }
.pf .pf-fala-autor { display: grid; margin-top: .8rem; }

.pf .pf-ctaFinal { padding-top: calc(var(--d-sec-y) * .4); }
.pf .pf-diferenciais + *, .pf .pf-ctaFinal { background: var(--d-bg); }
.pf .pf-ctaFinal .pf-titulo { font-size: clamp(3.2rem, 15vw, 7rem); }
.pf .pf-ctaFinal .pf-botao { width: 100%; margin-top: 1.4rem; font-size: 1.2rem; min-height: 4rem; }

.pf .pf-contato { background: var(--d-bloco); color: var(--d-bloco-ink); padding-bottom: 1.6rem; }
.pf .pf-dados { margin-top: 1.3rem; display: grid; gap: 1rem; }
.pf .pf-dados dd { font-size: 1.25rem; }
.pf .pf-contato .pf-acoes { margin-top: 1.6rem; }
.pf .pf-contato .pf-botao { background: var(--d-bg); color: var(--d-text); }
.pf .pf-rodape { margin-top: 2.5rem; }

@media (min-width: 1000px) {
  .pf .pf-hero { display: grid; grid-template-columns: 1fr 1.05fr; grid-template-rows: auto 1fr auto auto 1fr; column-gap: 4rem; min-height: min(100svh, 58rem); padding: 0 var(--goteira) 5.4rem; }
  .pf .pf-hero > :not(.pf-topo) { margin-inline: 0; }
  .pf .pf-topo { grid-area: 1 / 1 / 2 / 3; padding: 0; }
  .pf .pf-nome-caixa { grid-area: 2 / 1; align-self: end; }
  .pf .pf-nome { --base: 8.6vw; }
  .pf .pf-hero-texto { grid-area: 3 / 1; }
  .pf .pf-slogan { font-size: 1.6rem; }
  .pf .pf-hero-p { font-size: 1.2rem; }
  .pf .pf-hero .pf-acoes { grid-area: 4 / 1; justify-content: flex-start; margin-top: 1.6rem; }
  .pf .pf-hero .pf-botao { width: auto; padding-inline: 2.4rem; }
  .pf .pf-bichos { grid-area: 2 / 2 / 6 / 3; gap: 1rem; margin-top: .5rem; }
  .pf .pf-bichos .pf-opcao-nome { min-height: 4.5rem; padding-inline: 1.4rem; font-size: 1.8rem; }
  .pf .pf-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; column-gap: 2rem; margin-inline: 0; }
  .pf .pf-servicos-lista li { padding: 1rem; grid-template-columns: 8rem 1fr auto; column-gap: 1.4rem; }
  .pf .pf-servicos-lista .pf-quadro { width: 8rem; height: 8rem; }
  .pf .pf-servicos-lista li:nth-last-child(2):nth-child(odd) { border-bottom: 1px solid var(--d-border); }
  .pf .pf-servicos .pf-botao { width: auto; }
  .pf .pf-ficha { display: grid; grid-template-columns: 1.4fr 1fr; gap: 4rem; align-items: end; }
  .pf .pf-grupo-porte .pf-quadro { height: 11rem; }
  .pf .pf-grupo-porte [data-pf-valor="medio"] .pf-quadro { height: 16rem; }
  .pf .pf-grupo-porte [data-pf-valor="grande"] .pf-quadro { height: 21rem; }
  .pf .pf-mensagem { font-size: 1.6rem; padding: 1.6rem; }
  .pf .pf-etapas { grid-template-columns: repeat(4, 1fr); gap: 2rem; }
  .pf .pf-etapa-texto { grid-template-columns: 1fr; }
  .pf .pf-equipe-lista li { flex: 1 1 0; }
  .pf .pf-galeria-lista { columns: auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; margin-inline: 0; }
  .pf .pf-galeria-lista li:nth-child(n) { margin: 0; }
  .pf .pf-galeria-lista li:nth-child(n) .pf-quadro { aspect-ratio: 1; }
  .pf .pf-diferenciais .pf-caixa { display: grid; grid-template-columns: 1fr 1.4fr; gap: 4rem; }
  .pf .pf-saber { margin: 0; }
  .pf .pf-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); }
  .pf .pf-ctaFinal .pf-caixa { display: flex; align-items: end; justify-content: space-between; gap: 3rem; }
  .pf .pf-ctaFinal .pf-botao { flex: none; width: auto; padding-inline: 3rem; }
  .pf .pf-dados { grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 2rem; }
}
`;
