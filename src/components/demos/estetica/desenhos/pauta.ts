/**
 * `pauta` (variante `dia`): a conversão fiel do material bruto. Papel
 * pautado, fio âmbar no meio de cada figura, rótulo técnico em mono e as
 * faixas de fundo âmbar nas credenciais e no contato.
 *
 * O movimento é o canvas do hero (interactive/CanvasPauta.tsx).
 */
export const PAUTA_CSS = `
.es { --t-1: clamp(.75rem, .868rem - .12vw, .833rem); --t1: clamp(1.1rem, 1.05rem + .25vw, 1.333rem); --t2: clamp(1.35rem, 1.25rem + .5vw, 1.777rem); --t3: clamp(1.728rem, 1.545rem + .916vw, 2.369rem); --t5: clamp(2.35rem, 1.9rem + 2.4vw, 4.209rem); --sombra: 0 1.25rem 3.5rem rgb(54 47 34 / .12); }
.es :is(h1, h2, h3, h4) { font-weight: 590; letter-spacing: -.02em; line-height: 1.08; }
.es :is(.es-rotulo, .es-hero-rotulo, .es-item-sub, .es-servico-numero, .es-etapa-numero, .es-dados dt, .es-hero-cidade) { font-family: var(--d-mono); font-size: var(--t-1); line-height: 1.5; letter-spacing: .08em; text-transform: uppercase; color: var(--d-accent-3); }
.es .es-secao { border-bottom: 1px solid var(--d-border); }
.es .es-titulo { max-width: 13ch; margin-top: .75rem; font-size: var(--t5); font-weight: 610; font-variation-settings: "wdth" 90; letter-spacing: -.03em; line-height: .98; }
.es .es-cabeca { display: grid; gap: 1.25rem 2rem; align-items: end; margin-bottom: clamp(1.75rem, 5vw, 4rem); }
.es .es-lide { max-width: 50ch; font-size: var(--t1); line-height: 1.55; color: var(--d-muted); }
.es :is(.es-item-texto, .es-descricao) { color: var(--d-muted); text-wrap: pretty; }

.es .es-nav { border-bottom: 1px solid var(--d-border); background: color-mix(in srgb, var(--d-bg) 96%, transparent); }
.es .es-nav-nome { font-family: var(--d-mono); font-size: var(--t-1); font-weight: 500; letter-spacing: .12em; text-transform: uppercase; }
.es .es-nav-links a { color: var(--d-muted); }

.es .es-botao { border-radius: .125rem; }
.es .es-botao:hover { background: var(--d-text); border-color: var(--d-text); color: var(--d-bg-elev); }
.es .es-botao-linha { border-color: var(--d-border); background: var(--d-bg-elev); color: var(--d-text); }

.es .es-hero { border-bottom: 1px solid var(--d-border); }
.es .es-hero-grade { display: grid; gap: 2.5rem; padding-block: clamp(2.25rem, 6vw, 5.5rem) clamp(2.5rem, 7vw, 7rem); }
.es .es-hero-texto { display: grid; align-content: center; justify-items: start; min-width: 0; }
.es .es-hero-rotulo { order: -1; }
.es .es-hero-nome { margin-top: 1rem; font-size: calc(min(clamp(3.6rem, 17vw, 7.5rem) * var(--porte), (100vw - 2.5rem) / (var(--es-palavra) * .53)) * var(--d-hero-escala)); font-variation-settings: "wdth" 88; font-weight: 640; line-height: .94; letter-spacing: calc(-.04em + var(--d-hero-espaco)); }
.es :is(.es-hero-slogan, .es-hero-apoio) { max-width: 22ch; margin-top: 1.25rem; text-wrap: balance; font-family: var(--d-display); font-size: var(--t2); font-weight: 560; letter-spacing: -.02em; line-height: 1.12; }
.es .es-hero-p { max-width: 42ch; margin-top: 1rem; font-size: var(--t1); color: var(--d-muted); text-wrap: pretty; }
.es .es-hero-acao { margin-top: 1.75rem; }
.es .es-hero-cidade { margin-top: 1.75rem; }

.es .es-quadro { background-color: var(--d-bg-alt); background-image: repeating-linear-gradient(to bottom, transparent 0 1.95rem, color-mix(in srgb, var(--d-border) 56%, transparent) 1.95rem 2rem); }
.es .es-quadro:not([data-es-foto])::after { position: absolute; inset: 50% 1.5rem auto; border-top: 1px solid var(--d-accent); content: ""; pointer-events: none; }
.es .es-hero .es-quadro { height: 100%; aspect-ratio: 6 / 5; border: 1px solid var(--d-border); border-radius: var(--d-radius); box-shadow: var(--sombra); background-image: none; }
.es .es-hero .es-quadro::after { content: none; }
.es .es-hero .es-quadro img { position: absolute; inset: 0; padding: clamp(1.25rem, 3vw, 3rem); }
.es .es-hero .es-quadro[data-es-foto] img { padding: 0; }
.es .es-hero .es-quadro[data-es-foto] canvas { opacity: .5; }
.es .es-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }

.es .es-credenciais { padding-block: 2rem; border-color: transparent; background: var(--d-accent); color: var(--d-accent-ink); --fio: color-mix(in srgb, var(--d-accent-ink) 24%, transparent); }
.es .es-credenciais :is(.es-rotulo, .es-item-sub, .es-item-texto, .es-lide) { color: inherit; }
.es .es-credenciais .es-caixa { display: grid; gap: 1.5rem; }
.es .es-credenciais .es-cabeca { margin: 0; align-items: start; align-content: start; }
.es .es-credenciais .es-titulo { margin-top: .5rem; font-size: var(--t3); line-height: 1; }
.es .es-credenciais-lista { display: grid; border-top: 1px solid var(--fio); border-left: 1px solid var(--fio); }
.es .es-credenciais-lista li { padding: .75rem; border-right: 1px solid var(--fio); border-bottom: 1px solid var(--fio); }
.es .es-credenciais-lista h3 { margin-block: .35rem; font-size: 1.15rem; }

.es :is(.es-servicos, .es-protocolo, .es-equipe, .es-precos) { background: var(--d-bg-alt); }
.es .es-familia + .es-familia { margin-top: clamp(2.5rem, 5vw, 4rem); }
.es .es-familia-nome { margin-bottom: 1rem; font-size: var(--t2); }
.es .es-servico-topo h4, .es .es-servico-topo h3 { margin-top: .35rem; font-size: var(--t2); text-wrap: balance; }
.es .es-preco { margin-top: .75rem; font-family: var(--d-mono); font-size: 1.05rem; font-weight: 500; font-variant-numeric: tabular-nums; }
.es .es-descricao { display: grid; gap: .35rem; font-size: .95rem; line-height: 1.45; }
.es .es-cuidado strong { color: var(--d-text); font-weight: 600; }
.es .es-chips { gap: .3rem; margin-top: .65rem; }
.es .es-chips li { padding: .05rem .5rem; border: 1px solid var(--d-border); border-radius: 99px; font-size: var(--t-1); color: var(--d-muted); }
.es [data-es-familia="0"] .es-servicos-lista { display: grid; gap: 1rem; }
.es [data-es-familia="0"] .es-servico { padding: 1.1rem 1.15rem; border: 1px solid var(--d-border); border-radius: var(--d-radius); background: var(--d-bg-elev); box-shadow: var(--sombra); }
.es [data-es-familia="0"] .es-preco { padding-block: .6rem; border-block: 1px solid var(--d-border); }
.es [data-es-familia="0"] .es-servico-corpo { margin-top: .75rem; }
.es [data-es-familia="1"] .es-servicos-lista { border-bottom: 1px solid var(--d-border); }
.es [data-es-familia="1"] .es-servico { display: grid; gap: .6rem 2rem; padding-block: 1.25rem; border-top: 1px solid var(--d-border); }
.es .es-servicos .es-botao { margin-top: 2rem; }

.es .es-materiais { display: grid; grid-template-columns: 1fr 1fr; gap: 1px; padding: 1px; background: var(--d-border); }
.es .es-materiais li { min-width: 0; background: var(--d-bg-elev); }
.es .es-materiais .es-quadro { aspect-ratio: 1; }
.es .es-materiais img { padding: clamp(.75rem, 4vw, 3.5rem); }
.es .es-materiais li > div:last-child { padding: clamp(.9rem, 2vw, 1.5rem); border-top: 1px solid var(--d-border); }
.es .es-materiais h3 { font-size: var(--t2); }
.es .es-materiais .es-item-texto { margin-top: .5rem; max-width: 36ch; }
.es .es-fatos { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 1.5rem; border-block: 1px solid var(--d-border); }
.es .es-fatos li { min-width: 0; padding: .75rem; border-right: 1px solid var(--d-border); }
.es .es-fatos li:first-child { padding-left: 0; }
.es .es-fatos li:last-child { border-right: 0; }
.es .es-fatos h3 { font-family: var(--d-mono); font-size: var(--t-1); font-weight: 400; letter-spacing: .02em; text-transform: uppercase; color: var(--d-accent-3); }
.es .es-fatos .es-item-texto { margin-top: .25rem; font-family: var(--d-mono); font-size: .95rem; line-height: 1.35; color: var(--d-text); }

.es .es-protocolo-corpo { display: grid; gap: 1.75rem; }
.es .es-protocolo .es-quadro { aspect-ratio: 16 / 9; border: 1px solid var(--d-border); border-radius: var(--d-radius); background-color: var(--d-bg-elev); }
.es .es-protocolo .es-quadro img { padding: 1.5rem 2rem; }
.es .es-etapas { border-top: 1px solid var(--d-border); }
.es .es-etapas li { display: grid; grid-template-columns: 2rem minmax(0, 1fr); gap: .75rem; padding-block: 1rem; border-bottom: 1px solid var(--d-border); }
.es .es-etapa-numero { padding-top: .3rem; color: var(--d-accent-texto, var(--d-accent)); }
.es .es-etapas h3 { font-size: var(--t2); }
.es .es-etapas .es-item-texto { max-width: 50ch; margin-top: .4rem; }

.es .es-galeria-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem .75rem; }
.es .es-galeria-lista li { min-width: 0; border-top: 1px solid var(--d-border); }
.es .es-galeria .es-quadro { aspect-ratio: 8 / 7; }
.es .es-galeria .es-quadro img { padding: clamp(.9rem, 4vw, 3.5rem); }
.es .es-galeria h3 { margin-top: .75rem; font-size: 1.15rem; }
.es .es-galeria .es-item-texto { font-size: .95rem; }

.es .es-equipe-lista { border-bottom: 1px solid var(--d-border); }
.es .es-equipe-lista li { display: grid; grid-template-columns: 7.5rem minmax(0, 1fr); gap: 1.25rem; align-items: center; padding-block: 1.5rem; border-top: 1px solid var(--d-border); }
.es .es-equipe .es-quadro { aspect-ratio: 4 / 5; border-radius: var(--d-radius); background-color: var(--d-bg-elev); }
.es .es-equipe .es-quadro img { padding: 12%; }
.es .es-equipe .es-quadro::after { content: none !important; }
.es .es-equipe h3 { margin-block: .4rem .5rem; font-size: var(--t3); letter-spacing: -.03em; }

.es .es-faixas { border-top: 2px solid var(--d-text); }
.es .es-faixas div { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: baseline; gap: .25rem 1.5rem; padding-block: 1rem; border-bottom: 1px solid var(--d-border); }
.es .es-faixas dt { font-family: var(--d-display); font-size: var(--t2); font-weight: 590; letter-spacing: -.02em; }
.es .es-faixas dd { font-family: var(--d-mono); font-size: 1.05rem; font-variant-numeric: tabular-nums; }
.es .es-fatores { display: grid; gap: 1.1rem 2rem; margin-top: 1.75rem; }
.es .es-fatores h3 { font-size: 1.15rem; }
.es .es-fatores .es-item-texto { margin-top: .25rem; }

.es .es-duvidas-lista { border-bottom: 1px solid var(--d-border); }
.es .es-duvidas details { border-top: 1px solid var(--d-border); }
.es .es-duvidas summary { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 3.5rem; padding-block: .75rem; }
.es .es-duvidas h3 { font-size: 1.15rem; line-height: 1.2; }
.es .es-duvida-sinal { flex: none; width: .8rem; height: .8rem; background: linear-gradient(var(--d-accent), var(--d-accent)) center / 100% 1px no-repeat, linear-gradient(var(--d-accent), var(--d-accent)) center / 1px 100% no-repeat; }
.es details[open] .es-duvida-sinal { background-size: 100% 1px, 0 0; }
.es .es-duvidas details > p { max-width: 60ch; padding-bottom: 1.25rem; color: var(--d-muted); }

.es .es-contato { padding-bottom: 0; border: 0; background: var(--d-accent); color: var(--d-accent-ink); }
.es .es-contato :is(.es-rotulo, .es-lide, .es-dados dt) { color: inherit; }
.es .es-contato-grade { display: grid; gap: 2.5rem; padding-bottom: var(--d-sec-y); }
.es .es-contato .es-cabeca { margin-bottom: 1.75rem; }
.es .es-contato .es-titulo { max-width: 16ch; }
.es .es-contato .es-botao { border-color: var(--d-accent-ink); background: var(--d-accent-ink); color: var(--d-accent); }
.es .es-contato .es-botao:hover { background: transparent; color: var(--d-accent-ink); }
.es .es-contato a:focus-visible { outline-color: var(--d-accent-ink); }
.es .es-dados { display: grid; align-content: start; border-bottom: 1px solid color-mix(in srgb, var(--d-accent-ink) 30%, transparent); }
.es .es-dados > div { padding-block: .85rem; border-top: 1px solid color-mix(in srgb, var(--d-accent-ink) 30%, transparent); }
.es .es-rodape { padding-block: 2rem; background: var(--d-bg-elev); color: var(--d-muted); font-size: .9rem; }
.es .es-rodape-nome { max-width: 14ch; margin-bottom: .5rem !important; font-family: var(--d-display); font-size: var(--t2); font-weight: 610; letter-spacing: -.02em; line-height: 1; color: var(--d-text); }

@media (min-width: 40rem) {
  .es .es-hero .es-quadro { aspect-ratio: 16 / 10; }
  .es .es-credenciais-lista { grid-template-columns: 1fr 1fr; }
  .es [data-es-familia="0"] .es-servicos-lista { grid-template-columns: 1fr 1fr; }
  .es .es-fatores { grid-template-columns: repeat(3, 1fr); }
  .es .es-galeria-lista { grid-template-columns: repeat(3, 1fr); }
  .es .es-equipe-lista li { grid-template-columns: 12rem minmax(0, 1fr); gap: 2.5rem; }
}
@media (min-width: 64rem) {
  .es .es-cabeca { grid-template-columns: 1fr 1fr; }
  .es .es-hero-grade { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3.5rem; min-height: min(calc(100svh - 4rem), 56rem); }
  .es .es-hero-nome { font-size: calc(min(clamp(5rem, 9vw, 8.5rem) * var(--porte), (min(100vw - 6rem, 80rem) / 2 - 1.75rem) / (var(--es-palavra) * .53)) * var(--d-hero-escala)); }
  .es .es-hero .es-quadro { aspect-ratio: auto; min-height: 30rem; }
  .es .es-credenciais .es-caixa { grid-template-columns: minmax(12rem, 3fr) minmax(0, 9fr); }
  .es .es-credenciais .es-cabeca { grid-template-columns: 1fr; }
  .es .es-credenciais-lista { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .es [data-es-familia="0"] .es-servicos-lista { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .es [data-es-familia="1"] .es-servico { grid-template-columns: minmax(0, 5fr) minmax(0, 7fr); }
  .es .es-materiais .es-quadro { aspect-ratio: 4 / 3; }
  .es .es-protocolo-corpo { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 5rem; }
  .es .es-protocolo .es-quadro { aspect-ratio: auto; }
  .es .es-galeria-lista { grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 2rem 1rem; }
  .es .es-galeria-lista li { grid-column: span 4; }
  .es .es-galeria-lista li:nth-child(-n + 2) { grid-column: span 3; }
  .es .es-galeria-lista li:nth-child(3) { grid-column: span 6; }
  .es .es-galeria-lista li:nth-child(3) .es-quadro { aspect-ratio: 2 / 1; }
  .es .es-equipe-lista li { grid-template-columns: 4fr 1fr 7fr; gap: 0; }
  .es .es-equipe .es-quadro { width: 18rem; }
  .es .es-equipe-lista li > div:last-child { grid-column: 3; max-width: 34rem; }
  .es .es-equipe-lista li:nth-child(even) { grid-template-columns: 7fr 1fr 4fr; }
  .es .es-equipe-lista li:nth-child(even) .es-quadro { grid-column: 3; justify-self: end; }
  .es .es-equipe-lista li:nth-child(even) > div:last-child { grid-column: 1; grid-row: 1; justify-self: end; }
  .es .es-duvidas-grade { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); gap: 5rem; align-items: start; }
  .es .es-duvidas .es-cabeca { grid-template-columns: 1fr; margin: 0; }
  .es .es-contato-grade { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 5rem; }
  .es .es-contato .es-cabeca { grid-template-columns: 1fr; }
}
`;
