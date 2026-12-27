/**
 * `parede`: a página é uma parede de fotos encostadas, sem margem lateral, e
 * cada foto abre um serviço com preço. Tudo é peça da mesma parede: o nome, o
 * botão, os serviços e o contato são blocos com a mesma junta (`--junta`)
 * entre eles. Nada flutua, nada tem canto arredondado nem sombra.
 */
export const PAREDE_CSS = `
.bs { --junta: 5px; --peca: clamp(1rem, 4.2vw, 2rem); --av: .5; background: var(--d-bg); }
.bs .bs-secao { padding-bottom: var(--junta); }
.bs .bs-caixa { width: 100%; display: grid; gap: var(--junta); }
.bs .bs-titulo { font-size: clamp(2.6rem, 11.5vw, 5.5rem); line-height: 1.08; }
.bs h3 { line-height: 1.14; }
.bs .bs-link { text-decoration: none; }

.bs .bs-hero { display: grid; gap: var(--junta); min-height: 100svh; padding-bottom: var(--junta); grid-template-columns: repeat(10, 1fr); grid-template-rows: auto minmax(9rem, 1.15fr) auto auto auto minmax(7rem, 1fr); }
.bs .bs-topo { grid-column: 1 / -1; padding-inline: var(--peca); margin-bottom: calc(-1 * var(--junta)); }
.bs .bs-foto-hero { grid-area: 2 / 5 / 3 / 11; }
.bs .bs-foto-b { grid-area: 2 / 1 / 3 / 5; }
.bs .bs-hero .bs-nome-caixa { grid-area: 3 / 1 / 4 / 11; padding: calc(var(--peca) * .8) var(--peca); background: var(--d-accent); color: var(--d-accent-ink); }
.bs .bs-nome { --base: min(26vw, 9rem); line-height: 1.08; }
.bs .bs-hero-texto { grid-area: 4 / 1 / 5 / 11; padding: var(--peca); background: var(--d-bg-elev); }
.bs .bs-slogan { font-weight: 700; font-size: 1.2rem; line-height: 1.25; }
.bs .bs-apoio { margin-top: .3rem; font-weight: 600; }
.bs .bs-hero-p { margin-top: .35rem; color: var(--d-muted); }
.bs .bs-hero .bs-acoes { grid-area: 5 / 1 / 6 / 11; display: grid; grid-template-columns: 2fr 1fr; gap: var(--junta); }
.bs .bs-hero .bs-acoes > :only-child { grid-column: 1 / -1; }
.bs .bs-hero .bs-botao { min-height: 4rem; padding-inline: var(--peca); justify-content: flex-start; background: var(--d-accent-2); color: var(--d-accent-3); font-family: var(--d-display); font-size: 1.7rem; font-weight: 400; }
.bs .bs-hero .bs-link { min-height: 100%; justify-content: center; padding-inline: .5rem; background: var(--d-bg-alt); text-align: center; line-height: 1.2; }
.bs .bs-foto-c { grid-area: 6 / 1 / 7 / 11; }
.bs .bs-foto-c[data-bs-padrao] img { object-position: 50% 76%; }
@keyframes bs-assenta { from { transform: scale(1.06); } }
@media (prefers-reduced-motion: no-preference) {
  .bs:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bs-hero .bs-quadro img { animation: bs-assenta .9s cubic-bezier(.2, .8, .2, 1) backwards; }
  .bs:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bs-hero .bs-foto-b img { animation-delay: .12s; }
  .bs:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .bs-hero .bs-foto-c img { animation-delay: .24s; }
}

/* A parede de cortes: o da semana ocupa a largura toda, os outros vão aos pares. */
.bs .bs-galeria-titulo { padding: calc(var(--peca) * 1.6) var(--peca) var(--peca); }
.bs .bs-galeria-lista { display: grid; grid-template-columns: 1fr 1fr; gap: var(--junta); }
.bs .bs-galeria-lista li { display: grid; grid-template-rows: auto 1fr; min-width: 0; }
.bs .bs-galeria-lista li:first-child { grid-column: 1 / -1; }
.bs .bs-galeria-lista .bs-quadro { aspect-ratio: 4 / 5; }
.bs .bs-galeria-lista li:first-child .bs-quadro { aspect-ratio: 1; }
.bs .bs-corte { padding: .85rem var(--peca) 1rem; background: var(--d-bg-elev); }
.bs .bs-corte h3 { font-size: 1.45rem; }
.bs .bs-corte-servico { display: grid; margin-top: .15rem; }
.bs .bs-galeria-lista li:first-child .bs-corte-servico { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 1rem; }
.bs .bs-corte-servico b { font-weight: 700; white-space: nowrap; }
.bs .bs-galeria-lista li:first-child .bs-corte { background: var(--d-accent); color: var(--d-accent-ink); }
.bs .bs-galeria-lista li:first-child h3 { font-size: clamp(2.2rem, 10vw, 3.4rem); }
.bs .bs-corte-selo { font-weight: 700; }

/* Serviços: blocos cheios, com o preço do tamanho do nome. */
.bs .bs-servicos .bs-titulo, .bs .bs-barbeiros .bs-titulo, .bs .bs-ritual .bs-titulo { padding: calc(var(--peca) * 1.6) var(--peca) var(--peca); }
.bs .bs-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; gap: var(--junta); }
.bs .bs-servicos-lista li { display: grid; grid-template-rows: auto 1fr auto; min-height: 13.25rem; padding: var(--peca); background: var(--d-bg-elev); transition: background .2s; }
.bs .bs-servicos-lista h3 { font-size: 1.65rem; }
.bs .bs-servicos-lista .bs-servico-texto { grid-row: 2; margin-top: .4rem; line-height: 1.35; }
.bs .bs-servicos-lista .bs-preco { grid-row: 3; margin-top: 1.2rem; font-family: var(--d-display); font-size: clamp(1.75rem, 7.6vw, 2.5rem); line-height: 1; }
.bs .bs-servicos-lista li:nth-child(4n + 2), .bs .bs-servicos-lista li:nth-child(4n + 3) { background: var(--d-accent-2); color: var(--d-accent-3); }
.bs .bs-servicos > .bs-caixa > .bs-link { min-height: 4rem; padding-inline: var(--peca); background: var(--d-bg-alt); }
.bs .bs-lide { padding: 0 var(--peca) var(--peca); }

.bs .bs-manifesto .bs-caixa { padding: calc(var(--peca) * 2.6) var(--peca); background: var(--d-accent); color: var(--d-accent-ink); gap: 1rem; }
.bs .bs-manifesto .bs-titulo { font-size: clamp(3.2rem, 15.5vw, 9rem); line-height: 1.02; }
.bs .bs-manifesto .bs-lide { max-width: 32rem; padding: 0; font-size: 1.2rem; }

/* A junta é borda, e não vão: a lista inteira pinta de branco, e a barra do navegador acompanha. */
.bs .bs-barbeiros-lista { display: grid; grid-template-columns: 1fr 1fr; background: var(--d-bg-elev); }
.bs .bs-barbeiros-lista li:nth-child(even) { border-left: var(--junta) solid var(--d-bg); }
.bs .bs-barbeiros-lista li:nth-child(n + 3) { border-top: var(--junta) solid var(--d-bg); }
.bs .bs-barbeiros-lista li { display: grid; grid-template-rows: auto 1fr; }
.bs .bs-barbeiros-lista .bs-quadro { aspect-ratio: 3 / 4; }
.bs .bs-barbeiro-texto { padding: var(--peca); background: var(--d-bg-elev); }
.bs .bs-barbeiro-texto h3 { font-size: clamp(1.25rem, 5.7vw, 1.8rem); }
.bs .bs-item-sub, .bs .bs-item-detalhe { margin-top: .2rem; font-weight: 700; }
.bs .bs-item-texto { margin-top: .4rem; }

.bs .bs-ritual-lista { display: grid; gap: var(--junta); }
.bs .bs-ritual-lista li { display: grid; grid-template-columns: 5.5rem 1fr; background: var(--d-bg-elev); }
.bs .bs-ritual-lista li > div { padding: var(--peca); }
.bs .bs-passo { display: grid; place-items: center; background: var(--d-accent-2); color: var(--d-accent-3); font-family: var(--d-display); font-size: 3.4rem; line-height: 1; }
.bs .bs-ritual-lista h3 { font-size: 1.7rem; }

.bs .bs-agendamento .bs-caixa { padding: calc(var(--peca) * 2.2) var(--peca); background: var(--d-bg-elev); gap: 1rem; }
.bs .bs-agendamento .bs-titulo { font-size: clamp(3rem, 14vw, 7rem); line-height: 1.04; }
.bs .bs-agendamento .bs-lide { padding: 0; font-size: 1.15rem; }
.bs .bs-agendamento .bs-botao { min-height: 4.25rem; font-family: var(--d-display); font-size: 1.6rem; font-weight: 400; }

.bs .bs-contato { padding-bottom: 0; }
.bs .bs-contato .bs-quadro { aspect-ratio: 5 / 4; }
.bs .bs-contato-corpo { padding: calc(var(--peca) * 1.8) var(--peca); background: var(--d-accent-2); color: var(--d-accent-3); }
.bs .bs-dados { display: grid; gap: 1.1rem; margin-top: 1.4rem; }
.bs .bs-dados dd { font-size: 1.3rem; }
.bs .bs-contato .bs-acoes { margin-top: 1.8rem; }
.bs .bs-contato .bs-botao { background: var(--d-bloco-botao, var(--d-accent)); color: var(--d-bloco-botao-ink, var(--d-accent-ink)); }
.bs .bs-contato .bs-link { text-decoration: underline; }
.bs .bs-rodape { width: 100%; padding: var(--peca) 5rem 1.6rem var(--peca); }

@media (min-width: 720px) {
  .bs .bs-galeria-lista { grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, minmax(0, 34vw)); }
  .bs .bs-galeria-lista li { grid-template-rows: 1fr auto; }
  .bs .bs-galeria-lista li:first-child { grid-column: 1 / 3; grid-row: 1 / 3; }
  .bs .bs-galeria-lista .bs-quadro, .bs .bs-galeria-lista li:first-child .bs-quadro { aspect-ratio: auto; }
  .bs .bs-servicos-lista { grid-template-columns: repeat(4, 1fr); }
  .bs .bs-servicos-lista li { min-height: 17rem; }
  .bs .bs-servicos-lista li:nth-child(n) { background: var(--d-bg-elev); color: var(--d-text); }
  .bs .bs-servicos-lista li:nth-child(8n + 2), .bs .bs-servicos-lista li:nth-child(8n + 4), .bs .bs-servicos-lista li:nth-child(8n + 5), .bs .bs-servicos-lista li:nth-child(8n + 7) { background: var(--d-accent-2); color: var(--d-accent-3); }
  .bs .bs-servicos-lista h3 { font-size: 2.1rem; }
  .bs .bs-servicos-lista .bs-preco { font-size: clamp(2rem, 3.4vw, 3.2rem); }
  .bs .bs-ritual-lista { grid-template-columns: repeat(3, 1fr); }
}
@media (min-width: 1000px) {
  .bs .bs-hero { grid-template-columns: repeat(12, 1fr); grid-template-rows: auto minmax(0, 1fr) auto auto; min-height: min(100svh, 62rem); }
  .bs .bs-foto-hero { grid-area: 2 / 1 / 5 / 6; }
  .bs .bs-foto-b { grid-area: 2 / 6 / 3 / 9; min-height: 14rem; }
  .bs .bs-foto-c { grid-area: 2 / 9 / 3 / 13; }
  .bs .bs-hero .bs-nome-caixa { grid-area: 3 / 6 / 4 / 13; }
  .bs .bs-nome { --base: min(10.5vw, 25svh / var(--linhas) * 1.6); }
  .bs .bs-hero-texto { grid-area: 4 / 9 / 5 / 13; padding-bottom: 5.5rem; }
  .bs .bs-hero .bs-acoes { grid-area: 4 / 6 / 5 / 9; grid-template-columns: 1fr; grid-template-rows: 2fr 1fr; }
  .bs .bs-hero .bs-botao { height: 100%; }
  .bs .bs-corte h3 { font-size: 1.7rem; }
  .bs .bs-barbeiros-lista { grid-template-columns: 1fr 1fr; }
  .bs .bs-barbeiros-lista li { grid-template: 1fr / 1fr 1fr; }
  .bs .bs-barbeiros-lista .bs-quadro { aspect-ratio: 4 / 5; }
  .bs .bs-barbeiro-texto { display: grid; align-content: end; }
  .bs .bs-barbeiro-texto h3 { font-size: 2.6rem; }
  .bs .bs-contato .bs-caixa { grid-template-columns: 5fr 7fr; }
  .bs .bs-contato .bs-quadro { aspect-ratio: auto; }
  .bs .bs-contato-corpo { padding-block: 4rem; }
  .bs .bs-dados { grid-template-columns: 1fr 1fr; }
}
`;
