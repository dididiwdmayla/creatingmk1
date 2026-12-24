/**
 * `pedido`: a página é um pedido de horário aberto. Os serviços se marcam já
 * na abertura, a lista é uma folha branca em que cada linha é uma caixa de
 * marcar, e a barra de baixo soma. O estado mora em ../interactive/Pedido.tsx;
 * aqui a marca é desenhada só pelo `:checked`, que funciona sem script.
 */
export const PEDIDO_CSS = `
.bs { --av: .61; --r: min(var(--d-radius), 2.25rem); --goteira: clamp(1rem, 4.5vw, 4rem); }
.bs .bs-secao { padding-block: calc(var(--d-sec-y) * .8); }
.bs :is(.bs-titulo, h3) { font-weight: 900; letter-spacing: -.035em; }
.bs h3 { font-weight: 800; letter-spacing: -.02em; }
.bs .bs-titulo { font-size: clamp(2.3rem, 9.8vw, 4.5rem); line-height: 1.02; }
.bs .bs-lide { margin-top: .8rem; font-size: 1.12rem; }
.bs .bs-botao { border-radius: var(--r); }
/* Faixa de foto de borda a borda: a barbearia aparece no meio do pedido. */
.bs .bs-faixa { height: clamp(13rem, 58vw, 27rem); }
.bs :is(.bs-servicos, .bs-manifesto) { padding-top: 0; }
.bs .bs-faixa + .bs-caixa { padding-top: 2.4rem; }

.bs .bs-hero { display: flex; flex-direction: column; min-height: 100svh; padding-bottom: 5.5rem; }
.bs .bs-hero > :not(.bs-foto-hero) { margin-inline: var(--goteira); }
.bs .bs-topo { order: 0; padding: 0; }
.bs .bs-foto-hero { order: 1; flex: 1 1 9rem; min-height: 9rem; max-height: 24rem; }
.bs .bs-foto-hero[data-bs-padrao] img { object-position: 50% 28%; }
.bs .bs-hero > .bs-nome-caixa { order: 2; margin-top: 1rem; }
.bs .bs-hero > .bs-hero-texto { order: 3; }
.bs .bs-hero > .bs-atalhos { order: 4; }
.bs .bs-hero > .bs-acoes { order: 5; }
.bs .bs-nome { --base: min(14.5vw, 7rem); font-weight: 900; line-height: .98; letter-spacing: calc(-.045em + var(--d-hero-espaco)); }
.bs .bs-hero-texto { margin-top: .55rem; }
.bs .bs-slogan { font-weight: 600; line-height: 1.3; text-wrap: balance; }
.bs .bs-apoio { font-weight: 600; }
.bs .bs-hero-p { display: none; }

.bs .bs-caixa-servico { position: absolute; inset: 0; z-index: 2; width: 100%; height: 100%; margin: 0; opacity: 0; cursor: pointer; }
.bs .bs-atalhos { display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: .5rem; margin-top: .8rem; }
.bs .bs-atalhos li { position: relative; }
.bs .bs-atalhos label { position: relative; display: grid; align-content: center; height: 100%; min-height: 3.6rem; padding: .45rem 2.15rem .45rem .8rem; border-radius: min(var(--r), 1.1rem); background: var(--d-bg-elev); line-height: 1.2; font-size: 1rem; letter-spacing: -.01em; }
.bs .bs-atalhos b { font-weight: 800; }
/* Caixa de marcar de verdade: quadrado vazio, e cheio com o visto. */
.bs .bs-atalhos label::after, .bs .bs-servicos-lista h3::before { content: ""; box-sizing: border-box; border: 2px solid var(--d-text); border-radius: .35rem; }
.bs .bs-atalhos label::after { position: absolute; right: .65rem; top: 50%; width: 1.3rem; height: 1.3rem; margin-top: -.65rem; }
.bs .bs-atalhos :checked + label { background: var(--d-accent); color: var(--d-accent-ink); }
.bs .bs-atalhos :checked + label::after, .bs .bs-servicos-lista li:has(:checked) h3::before { border: 0; border-radius: 0; background: currentColor; clip-path: polygon(8% 52%, 20% 40%, 39% 59%, 80% 16%, 92% 28%, 39% 83%); }
.bs .bs-caixa-servico:focus-visible + label { outline: 3px solid var(--d-text); outline-offset: 2px; }
.bs .bs-hero .bs-acoes { margin-top: .8rem; display: grid; gap: .1rem; justify-items: center; }
.bs .bs-hero .bs-botao { width: 100%; font-size: 1.15rem; }

/* A folha do pedido: linhas de marcar, com a escolhida pintada. */
.bs .bs-servicos-lista { margin-top: 1.4rem; padding: .5rem; border-radius: var(--r); background: var(--d-bg-elev); }
.bs .bs-servicos-lista li { display: grid; grid-template-columns: 1fr auto; gap: .1rem .8rem; align-items: center; min-height: 4.75rem; padding: .8rem 1rem .8rem 3.4rem; border-radius: var(--r); transition: background .18s, color .18s; }
.bs .bs-servicos-lista h3 { position: static; font-size: 1.25rem; line-height: 1.15; }
.bs .bs-servicos-lista h3::before { position: absolute; left: 1.1rem; top: 50%; width: 1.4rem; height: 1.4rem; margin-top: -.7rem; }
.bs .bs-preco { font-size: 1.15rem; font-weight: 800; white-space: nowrap; }
.bs .bs-servico-texto { grid-column: 1 / -1; line-height: 1.35; color: var(--d-muted); }
.bs .bs-servicos-lista li:has(:checked) { background: var(--d-accent); color: var(--d-accent-ink); }
.bs .bs-servicos-lista li:has(:checked) .bs-servico-texto { color: inherit; }
.bs .bs-servicos-lista li + li::before { content: ""; position: absolute; left: 1rem; right: 1rem; top: -1px; height: 1px; background: var(--d-border); }
.bs .bs-servicos-lista li:has(:checked)::before, .bs .bs-servicos-lista li:has(:checked) + li::before { opacity: 0; }
.bs .bs-servicos-lista li:has(:focus-visible) { outline: 3px solid var(--d-text); outline-offset: -3px; }

.bs .bs-barra { position: fixed; z-index: 80; left: 14px; right: calc(14px + 52px + 10px); bottom: calc(14px + env(safe-area-inset-bottom)); display: flex; align-items: center; justify-content: space-between; gap: .75rem; min-height: 52px; padding: .3rem .35rem .3rem 1.1rem; border-radius: calc(var(--r) + .3rem); background: var(--d-text); color: var(--d-bg-elev); box-shadow: 0 .4rem 1.4rem rgb(0 0 0 / .3); }
.bs .bs-barra-itens { display: grid; min-width: 0; line-height: 1.2; }
.bs .bs-barra-itens span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: .95rem; }
.bs .bs-barra-itens strong { font-size: 1.1rem; }
.bs .bs-barra-cta { flex: none; display: grid; place-items: center; max-width: 9rem; min-height: 42px; padding: .2rem .95rem; border-radius: var(--r); background: var(--d-bg); color: var(--d-text); font-weight: 700; font-size: .95rem; line-height: 1.1; text-align: center; }
/* Com a barra no ar, o botão fixo de WhatsApp fica só com o ícone (no alto da
   página ele é largo e cairia sobre a barra) e o rodapé ganha a altura dela. */
body:has(.bs-barra) .d-zap b { max-width: 0; padding-inline: 0; opacity: 0; animation: none; }
.bs:has(.bs-barra) .bs-contato { padding-bottom: 6rem; }
@keyframes bs-sobe { from { transform: translateY(150%); } }
@media (prefers-reduced-motion: no-preference) { .bs:not([data-d-anim="nenhuma"]) .bs-barra { animation: bs-sobe .35s cubic-bezier(.2, .9, .3, 1); } }

.bs .bs-ritual-lista { margin-top: 1.4rem; display: grid; }
.bs .bs-ritual-lista li { position: relative; display: grid; grid-template-columns: 3rem 1fr; gap: 1rem; padding-bottom: 1.6rem; }
.bs .bs-ritual-lista li:not(:last-child)::before { content: ""; position: absolute; left: calc(1.5rem - 2px); top: 3rem; bottom: 0; width: 4px; background: var(--d-accent); }
.bs .bs-passo { display: grid; place-items: center; width: 3rem; height: 3rem; border-radius: var(--r); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 900; font-size: 1.3rem; }
.bs .bs-ritual-lista h3 { font-size: 1.35rem; padding-top: .35rem; }

/* Fotos altas que passam para o lado; a borda da seguinte sempre aparece. */
.bs .bs-galeria { background: var(--d-bg-alt); }
.bs .bs-galeria-lista { display: flex; gap: .75rem; margin: 1.4rem calc(50% - 50vw) 0; padding-inline: max(var(--goteira), calc(50vw - 38rem)); overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: max(var(--goteira), calc(50vw - 38rem)); scrollbar-width: none; }
.bs .bs-galeria-lista::-webkit-scrollbar { display: none; }
.bs .bs-galeria-lista li { flex: 0 0 min(72vw, 21rem); scroll-snap-align: start; }
.bs .bs-galeria-lista .bs-quadro { aspect-ratio: 3 / 4; border-radius: var(--r); }
.bs .bs-galeria-lista li { position: relative; }
.bs .bs-corte { display: grid; padding: .8rem .3rem 0; }
.bs .bs-corte h3 { font-size: 1.35rem; }
.bs .bs-corte-selo { position: absolute; top: .75rem; left: .75rem; padding: .2rem .7rem; border-radius: var(--r); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 700; }
.bs .bs-corte-servico { display: flex; justify-content: space-between; gap: 1rem; }
.bs .bs-corte-servico b { font-weight: 800; white-space: nowrap; }

.bs .bs-barbeiros-lista { margin-top: 1.4rem; display: grid; gap: .75rem; }
.bs .bs-barbeiros-lista li { display: grid; grid-template-columns: 40% 1fr; align-items: center; min-height: 12rem; border-radius: var(--r); background: var(--d-bg-elev); overflow: hidden; }
.bs .bs-barbeiros-lista .bs-quadro { height: 100%; }
.bs .bs-barbeiro-texto { padding: 1.1rem; }
.bs .bs-barbeiro-texto h3 { font-size: 1.35rem; line-height: 1.12; }
.bs :is(.bs-item-sub, .bs-item-detalhe) { margin-top: .3rem; font-weight: 700; }
.bs .bs-item-texto { margin-top: .3rem; color: var(--d-muted); }

.bs .bs-agendamento { padding-bottom: 0; }
.bs .bs-agendamento .bs-caixa { padding: 2.2rem 1.4rem 1.4rem; border-radius: var(--r); background: var(--d-accent); color: var(--d-accent-ink); }
.bs .bs-agendamento .bs-botao { width: 100%; margin-top: 1.6rem; min-height: 4rem; background: var(--d-bg); color: var(--d-text); font-size: 1.2rem; }

/* O recado e o contato são um bloco só: sem faixa vazia entre os dois. */
.bs .bs-manifesto { background: var(--d-bg-alt); }
.bs .bs-manifesto .bs-titulo { font-size: clamp(2.7rem, 12vw, 6rem); }

.bs .bs-contato { background: var(--d-bg-alt); padding-bottom: 1.5rem; }
.bs .bs-contato .bs-quadro { aspect-ratio: 4 / 3; border-radius: var(--r); }
.bs .bs-contato-corpo { margin-top: 1.5rem; }
.bs .bs-dados { margin-top: 1.2rem; padding: .5rem 1.2rem; border-radius: var(--r); background: var(--d-bg-elev); }
.bs .bs-dados > div { padding-block: .85rem; }
.bs .bs-dados > div + div { border-top: 2px solid var(--d-bg-alt); }
.bs .bs-dados dt { color: var(--d-muted); }
.bs .bs-dados dd { font-size: 1.15rem; font-weight: 700; }
.bs .bs-contato .bs-acoes { margin-top: 1.2rem; }
.bs .bs-rodape { margin-top: 2rem; }

@media (min-width: 1000px) {
  .bs .bs-hero { display: grid; grid-template-columns: 1.1fr 1fr; grid-template-rows: auto 1fr auto auto auto 1fr; column-gap: 3.5rem; min-height: min(100svh, 60rem); padding: 0 var(--goteira) 0 0; }
  .bs .bs-topo { padding-left: var(--goteira); }
  .bs .bs-hero > :not(.bs-foto-hero) { margin-inline: 0; }
  .bs .bs-topo { grid-area: 1 / 1 / 2 / 3; }
  .bs .bs-foto-hero { grid-area: 2 / 1 / 7 / 2; max-height: none; border-radius: 0; }
  .bs .bs-hero > .bs-nome-caixa { grid-area: 2 / 2; align-self: end; }
  .bs .bs-nome { --base: 6.2vw; }
  .bs .bs-hero > .bs-hero-texto { grid-area: 3 / 2; }
  .bs .bs-hero > .bs-atalhos { grid-area: 4 / 2; margin-top: 1.4rem; }
  .bs .bs-hero > .bs-acoes { grid-area: 5 / 2; display: flex; gap: 1.6rem; margin-top: 1.2rem; }
  .bs .bs-hero .bs-botao { width: auto; padding-inline: 2.4rem; }
  .bs .bs-atalhos label { min-height: 4.6rem; padding-left: 1.3rem; }
  .bs .bs-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 0 1.5rem; }
  .bs .bs-servicos-lista li:nth-child(2)::before { display: none; }
  .bs .bs-ritual-lista { grid-template-columns: repeat(3, 1fr); }
  .bs .bs-ritual-lista li { grid-template-columns: 1fr; align-content: start; padding-right: 2rem; }
  .bs .bs-ritual-lista li:not(:last-child)::before { left: 3rem; right: 0; top: calc(1.5rem - 2px); bottom: auto; width: auto; height: 4px; }
  .bs .bs-barbeiros-lista { grid-template-columns: 1fr 1fr; }
  .bs .bs-barbeiros-lista li { min-height: 22rem; }
  .bs .bs-barbeiro-texto { padding: 2rem; }
  .bs .bs-barbeiro-texto h3 { font-size: 2rem; }
  .bs .bs-agendamento .bs-caixa { padding: 4rem; }
  .bs .bs-agendamento .bs-botao { width: auto; padding-inline: 3rem; }
  .bs .bs-barra { left: auto; width: 32rem; }
  .bs .bs-contato .bs-caixa { display: grid; grid-template-columns: 1fr 1fr; gap: 3rem; }
  .bs .bs-contato .bs-quadro { aspect-ratio: auto; }
  .bs .bs-contato-corpo { margin: 0; }
}
`;
