import { franja } from "../degrade";
import { abertura, formato, formatos } from "./formato";

/**
 * Os formatos da `degrade`: a página é o corte, do cheio ao fino. Em toda
 * abertura alguma coisa se apara — o nome em faixas, o peso da letra, a foto
 * em fatias ou a beira dela em fios —, e o número do pente da máquina desce
 * em toda seção.
 */
const FIOS = franja();
const mask = (valor: string) => `-webkit-mask: ${valor}; mask: ${valor};`;
/** Foto que termina em fios de cabelo caindo. */
const BEIRA_EM_FIOS = mask(`linear-gradient(#000 0 0) 0 0 / 100% calc(100% - 3.4rem) no-repeat, ${FIOS} 0 100% / 22.5rem 3.5rem repeat-x`);
/** Fatias cada vez mais curtas, de cima para baixo. */
const FATIAS = mask("linear-gradient(#000 0 46%, transparent 0 49%, #000 0 67%, transparent 0 70%, #000 0 81%, transparent 0 84.500%, #000 0 91%, transparent 0 95%, #000 0 98%, transparent 0)");
const TOPO_NA_FOTO = `
& .bb-topo { inset-inline: 0; }
& .bb-topo :is(.bb-topo-cidade, .bb-menu > summary) { padding-inline: 1.1rem; background: var(--n-fundo); color: var(--n-tinta); }
& .bb-topo .bb-topo-cidade { display: flex; align-items: center; min-height: 2.75rem; }`;

const NOVAS = ["foto-inteira", "foto-antes", "retrato", "metade", "rodape", "pesos", "fatias"] as const;

export const DEGRADE_FORMATOS_CSS = [
  abertura(NOVAS),
  `.bb[data-cp] { --foto-r: 0px; --foto-m: 0px; }`,
  formatos("hero", NOVAS, `
& { grid-template: none; grid-template-columns: minmax(0, 1fr); min-height: max(40rem, min(100svh, 58rem)); padding: 0 0 var(--pe); }
& > .bb-quadro { height: auto; min-height: 0; margin: 0; border-radius: var(--foto-r); }
& > .bb-quadro img { position: absolute; inset: 0; }
& .bb-peca { align-self: start; }
& .bb-hero-texto { align-content: start; gap: .7rem; padding: 1rem var(--goteira) 0; }
& .bb-slogan { font-size: clamp(1.6rem, 7.2vw, 3rem); line-height: 1; }`),

  /* As passadas do nome entram na foto, que desce até o texto. */
  formato("hero", "foto-inteira", `
& { grid-template-rows: auto minmax(16rem, 1fr) auto; padding-top: 4.6rem; }
& .bb-peca { position: relative; z-index: 1; grid-row: 1; overflow: visible; }
& :is(.bb-nome, .bb-passadas) { --base: min(7rem, 17svh / (var(--linhas) + .4)); }
& .bb-passadas { margin-bottom: -1.24em; }
& .bb-passadas > span { color: var(--n-tinta); }
& > .bb-quadro { grid-row: 2; margin: 0 var(--foto-m); }
& .bb-hero-texto { grid-row: 3; }
@media (min-width: 64rem) {
  & { grid-template: auto minmax(0, 1fr) / minmax(0, 1fr) 60%; padding: 0; }
  & .bb-peca { grid-area: 1 / 1; margin: 6rem 2rem 0 var(--goteira); }
  & :is(.bb-nome, .bb-passadas) { --base: min(12rem, 38svh / (var(--linhas) + .6)); }
  & .bb-passadas { margin: 0; }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; }
  & .bb-hero-texto { grid-area: 2 / 1; grid-template-columns: minmax(0, 1fr); align-content: end; gap: 1rem; padding: 2rem 3rem 3rem var(--goteira); }
  & .bb-hero-texto .bb-slogan { grid-row: auto; }
}`),
  /* A foto larga no alto termina em fios, e o nome começa a se apagar embaixo. */
  formato("hero", "foto-antes", `
${TOPO_NA_FOTO}
& { grid-template-rows: minmax(13rem, 1fr) auto auto; }
& > .bb-quadro { grid-row: 1; margin: 0 var(--foto-m); ${BEIRA_EM_FIOS} }
& .bb-peca { grid-row: 2; margin-top: .6rem; }
& :is(.bb-nome, .bb-passadas) { --base: min(6.4rem, 16svh / (var(--linhas) + .3)); }
& .bb-passadas > span:nth-child(n + 4) { display: none; }
& .bb-hero-texto { grid-row: 3; }
@media (min-width: 64rem) {
  & { grid-template: minmax(20rem, 1fr) auto / 1.4fr 1fr; }
  & > .bb-quadro { grid-area: 1 / 1 / 2 / 3; }
  & .bb-peca { grid-area: 2 / 1; align-self: center; margin: 1.6rem 2rem 0 var(--goteira); }
  & :is(.bb-nome, .bb-passadas) { --base: min(9rem, 28svh / (var(--linhas) + .6)); }
  & .bb-hero-texto { grid-area: 2 / 2; grid-template-columns: minmax(0, 1fr); gap: .9rem; padding: 1.6rem var(--goteira) 0 1rem; }
  & .bb-hero-texto .bb-slogan { grid-row: auto; }
}`),
  /* O nome aparado de fora a fora; embaixo, texto à esquerda e a foto em pé até o pé da tela. */
  formato("hero", "retrato", `
& { grid-template: auto minmax(23rem, 1fr) / minmax(0, 1fr) 56%; padding: 4.6rem 0 0; }
& .bb-peca { grid-area: 1 / 1 / 2 / 3; margin-bottom: 1rem; }
& :is(.bb-nome, .bb-passadas) { --base: min(6.6rem, 15svh / (var(--linhas) + .4)); }
& .bb-passadas > span:nth-child(n + 4) { display: none; }
& > .bb-quadro { grid-area: 2 / 2; margin: 0 var(--foto-m) var(--foto-m) 0; }
& .bb-hero-texto { grid-area: 2 / 1; padding: 0 1rem 1.5rem var(--goteira); }
& .bb-slogan { font-size: clamp(1.4rem, 6.2vw, 3rem); }
@media (max-width: 63.99rem) { & .bb-acoes, & .bb-acoes > * { width: 100%; max-width: none; } & .bb-acoes .bb-botao { padding-inline: .5rem; } & .bb-hero-p { font-size: .95rem; line-height: 1.4; } }
@media (min-width: 64rem) {
  & { grid-template: auto minmax(0, 1fr) / minmax(0, 1fr) 42%; padding: 0; }
  & .bb-peca { grid-area: 1 / 1; margin: 7rem 3rem 1rem var(--goteira); }
  & :is(.bb-nome, .bb-passadas) { --base: min(9rem, 34svh / (var(--linhas) + .8)); }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; }
  & .bb-hero-texto { grid-template-columns: minmax(0, 1fr); align-content: end; gap: 1rem; max-width: 40rem; padding: 0 3rem 3rem var(--goteira); }
  & .bb-hero-texto .bb-slogan { grid-row: auto; }
}`),
  /* A foto toma a metade esquerda, de cima a baixo. */
  formato("hero", "metade", `
& { grid-template: auto 1fr / 45% minmax(0, 1fr); padding: 0; }
& > .bb-quadro { grid-area: 1 / 1 / 3 / 2; margin: var(--foto-m) 0 var(--foto-m) var(--foto-m); }
& > .bb-quadro img { position: absolute; inset: 0; }
& .bb-topo-cidade { display: none; }
& .bb-peca { grid-area: 1 / 2; margin: 5.4rem var(--goteira) 0 1rem; }
& :is(.bb-nome, .bb-passadas) { --base: min(7rem, 22svh / (var(--linhas) + .4)); }
& .bb-hero-texto { grid-area: 2 / 2; padding: 1.2rem var(--goteira) var(--pe) 1rem; }
& .bb-slogan { font-size: clamp(1.35rem, 5.8vw, 3rem); }
@media (max-width: 63.99rem) { & .bb-acoes, & .bb-acoes > * { width: 100%; max-width: none; } & .bb-acoes .bb-botao { padding-inline: .5rem; } & .bb-hero-p { font-size: .95rem; line-height: 1.4; } }
@media (min-width: 64rem) {
  & .bb-peca { margin: 7rem var(--goteira) 0 4rem; }
  & :is(.bb-nome, .bb-passadas) { --base: min(10rem, 36svh / (var(--linhas) + .8)); }
  & .bb-hero-texto { grid-template-columns: minmax(0, 1fr); align-content: end; gap: 1rem; max-width: 42rem; padding: 2rem var(--goteira) 4rem 4rem; }
  & .bb-hero-texto .bb-slogan { grid-row: auto; }
}`),
  /* Nome e texto primeiro; os fios caem na foto, no pé. */
  formato("hero", "rodape", `
& { grid-template-rows: auto auto minmax(13rem, 1fr); padding: 4.6rem 0 0; }
& .bb-peca { grid-row: 1; }
& :is(.bb-nome, .bb-passadas) { --base: min(7.4rem, 18svh / (var(--linhas) + .4)); }
& .bb-hero-texto { grid-row: 2; padding-bottom: 1.4rem; }
& > .bb-quadro { grid-row: 3; margin: 0 var(--foto-m) var(--foto-m); }
& > .bb-quadro::before { content: ""; position: absolute; z-index: 1; inset: -1px 0 auto; height: 3.5rem; background: var(--n-fundo); ${mask(`${FIOS} 0 0 / 22.5rem 3.5rem repeat-x`)} }
@media (min-width: 64rem) {
  & { grid-template: auto minmax(18rem, 1fr) / 1.5fr 1fr; padding-top: 6.5rem; }
  & .bb-peca { grid-area: 1 / 1; margin: 0 2rem 2.4rem var(--goteira); }
  & :is(.bb-nome, .bb-passadas) { --base: min(10rem, 32svh / (var(--linhas) + .8)); }
  & .bb-hero-texto { grid-area: 1 / 2; grid-template-columns: minmax(0, 1fr); align-content: end; gap: 1rem; padding: 0 var(--goteira) 2.4rem 1rem; }
  & .bb-hero-texto .bb-slogan { grid-row: auto; }
  & > .bb-quadro { grid-area: 2 / 1 / 3 / 3; }
}`),
  /* O nome inteiro, repetido: a letra afina e apaga a cada linha. */
  formato("hero", "pesos", `
& { grid-template-rows: auto minmax(8rem, 1fr) auto; padding-top: 4.8rem; }
& :is(.bb-nome, .bb-passadas) { --base: min(7rem, 40svh / (var(--linhas) + 3) * 1.1); }
& .bb-passadas { padding: 0; }
& .bb-passadas > span { height: auto; margin: 0; font-weight: calc(700 - var(--i) * 150); }
& .bb-passadas > span:nth-child(n + 4) { display: none; }
& .bb-passadas .bb-linha { margin: 0; }
& > .bb-quadro { grid-row: 2; margin: 1.1rem 0 0 var(--goteira); }
& .bb-hero-texto { grid-row: 3; }
@media (min-width: 64rem) {
  & { grid-template: minmax(0, 1fr) auto / minmax(0, 1.4fr) 1fr; column-gap: 3rem; padding-top: 6rem; }
  & .bb-peca { align-self: center; margin: 0 0 0 var(--goteira); }
  & :is(.bb-nome, .bb-passadas) { --base: min(12rem, 62svh / (var(--linhas) + 3) * 1.1); }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; margin: 0; }
  & .bb-hero-texto { grid-area: 2 / 1; padding-top: 2rem; }
}`),
  /* Quem se apara é a foto: fatias cada vez mais curtas. */
  formato("hero", "fatias", `
${TOPO_NA_FOTO}
& { grid-template-rows: minmax(16rem, 1fr) auto auto; }
& > .bb-quadro { grid-row: 1; margin: 0 var(--foto-m); ${FATIAS} }
& .bb-peca { grid-row: 2; margin-top: .4rem; }
& .bb-passadas { display: none; }
& .bb-nome { --base: min(6.6rem, 17svh / var(--linhas)); }
& .bb-hero-texto { grid-row: 3; padding-top: .8rem; }
@media (min-width: 64rem) {
  & { grid-template: minmax(0, 1fr) auto / minmax(0, 1fr) 54%; padding-bottom: 0; }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; }
  & .bb-peca { grid-area: 1 / 1; align-self: end; margin: 7rem 3rem 0 var(--goteira); }
  & .bb-nome { --base: min(10rem, 40svh / var(--linhas)); }
  & .bb-hero-texto { grid-area: 2 / 1; grid-template-columns: minmax(0, 1fr); gap: 1rem; max-width: 40rem; padding: 1.6rem 3rem 4rem var(--goteira); }
  & .bb-hero-texto .bb-slogan { grid-row: auto; }
}`),

  formato("agendamentoRapido", "direto", `
& .bb-quadro { display: none; }
& .bb-opcao { flex-basis: 100%; }
& .bb-opcao > span { grid-template-columns: auto 1fr; gap: 1rem; align-items: center; text-align: left; }
& .bb-opcao small { text-align: right; }
@media (min-width: 64rem) { & .bb-caixa { grid-template-columns: minmax(0, 46rem); } }`),
  formato("agendamentoRapido", "ao-lado", `
& .bb-caixa { display: grid; grid-template-columns: 38% minmax(0, 1fr); gap: 1.2rem; }
& .bb-titulo { font-size: clamp(1.75rem, 7.4vw, 4.4rem); }
& .bb-quadro { order: 0; height: 100%; min-height: 25rem; margin: 0 0 0 calc(-1 * var(--goteira)); border-radius: 0 var(--foto-r) var(--foto-r) 0; }
& .bb-rapido-texto { padding-top: 4.6rem; }
& .bb-titulo { max-width: none; }
& .bb-opcao { flex-basis: 100%; }
& .bb-botao { padding-inline: .6rem; }
@media (min-width: 64rem) { & .bb-caixa { grid-template-columns: 1fr 1.2fr; gap: 4rem; } & .bb-quadro { min-height: 34rem; margin: 0; } }`),
  formato("agendamentoRapido", "sobre-foto", `
& { padding-top: 0; }
& .bb-caixa { width: 100%; max-width: none; flex-direction: column; }
& .bb-quadro { order: 0; height: clamp(26rem, 118vw, 40rem); margin: 0; }
& .bb-rapido-texto { position: relative; z-index: 2; margin: -9rem 1.8rem 0 0; padding: 1.8rem var(--goteira) 0; border-radius: 0 var(--foto-r) 0 0; background: var(--n-fundo); }
& .bb-titulo { max-width: none; }
& .bb-secao::after, &::after { z-index: 1; padding-block: .3rem 0; top: 4.4rem; }
@media (min-width: 64rem) { & .bb-caixa { display: block; } & .bb-quadro { height: 40rem; } & .bb-rapido-texto { width: 36rem; margin: -31rem 0 3rem max(var(--goteira), calc((100% - 76rem) / 2)); padding: 2.6rem; border-radius: var(--foto-r); } }`),

  formato("filosofia", "blocos", `
& .bb-filosofia-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.6rem 1.1rem; }
& .bb-filosofia-lista li { display: block; padding: .8rem 0 0; border-top: calc(14px - var(--i) * 4px) solid currentColor; }
& h3 { font-size: clamp(1.6rem, 6.6vw, 2.8rem); line-height: 1; }
& .bb-item-texto { font-size: 1rem; line-height: 1.4; }
@media (min-width: 64rem) { & .bb-filosofia-lista { grid-template-columns: repeat(4, 1fr); gap: 2rem; } }`),
  formato("filosofia", "linhas", `
& .bb-filosofia-lista li { display: grid; grid-template-columns: 7.6rem minmax(0, 1fr); gap: 1rem; align-items: baseline; padding: 1.1rem 0; border-top: 2px solid currentColor; }
& h3 { font-size: 1.5rem; font-weight: calc(900 - var(--i) * 130); line-height: 1.05; }
& .bb-item-texto { margin: 0; }
@media (min-width: 64rem) { & .bb-filosofia-lista li { grid-template-columns: 22rem minmax(0, 1fr); padding: 1.6rem 0; } & h3 { font-size: 2.6rem; } }`),
  formato("filosofia", "degraus", `
& .bb-filosofia-lista { display: grid; gap: 1.2rem; }
& .bb-filosofia-lista li { display: block; margin-left: calc(var(--i) * 10%); padding: .2rem 0 .3rem 1rem; border-left: max(2px, calc(18px - var(--i) * 5px)) solid currentColor; }
& h3 { font-size: calc(clamp(2.6rem, 11.5vw, 5rem) - var(--i) * .3rem); line-height: .95; }
& .bb-item-texto { font-size: 1rem; line-height: 1.4; }`),

  formato("servicos", "blocos", `
& .bb-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem 1.1rem; }
& .bb-servicos-lista li { padding: .7rem 0 0; }
& .bb-servico-linha { display: grid; justify-content: stretch; gap: .35rem; }
& h3 { font-size: clamp(1.45rem, 6vw, 2.2rem); overflow-wrap: anywhere; }
& .bb-servico-texto { font-size: .95rem; line-height: 1.4; }
& .bb-caixa > .bb-link { margin-top: 1.8rem; }
@media (min-width: 64rem) { & .bb-caixa { grid-template-columns: minmax(0, 1fr); } & .bb-quadro { grid-area: auto; height: 20rem; } & .bb-titulo { grid-column: auto; } & .bb-servicos-lista { grid-template-columns: repeat(3, 1fr); gap: 2rem; } }`),
  formato("servicos", "tabela", `
& .bb-quadro { height: 7rem; }
& .bb-servicos-lista li { margin-bottom: .55rem; padding: .35rem 0 .45rem .9rem; border-top: 0; border-left: max(2px, calc(30px - var(--i) * 4px)) solid currentColor; }
& h3 { font-size: 1.35rem; font-weight: 800; line-height: 1.1; }
& .bb-servico-texto { margin-top: .1rem; font-size: 1rem; line-height: 1.35; }
@media (min-width: 64rem) { & .bb-quadro { height: 100%; } & .bb-servicos-lista li { margin-bottom: 1rem; } }`),
  formato("servicos", "preco-antes", `
& .bb-servicos-lista li { padding: 1rem 0; border-top: 2px solid currentColor; }
& .bb-servico-linha { display: grid; grid-template-columns: minmax(0, 1fr); gap: .1rem; }
& .bb-preco { order: -1; font-size: clamp(2.7rem, 12vw, 4.4rem); font-weight: max(400, calc(900 - var(--i) * 100)); line-height: .95; letter-spacing: -.03em; white-space: normal; }
& h3 { font-size: 1.4rem; font-weight: 800; }
& .bb-servico-linha:not(:has(.bb-preco)) h3 { font-size: clamp(2rem, 9vw, 3.4rem); }
@media (min-width: 64rem) { & .bb-servicos-lista { display: grid; grid-template-columns: 1fr 1fr; column-gap: 2.5rem; } }`),

  formato("equipe", "uma-grande", `
& .bb-equipe-lista { display: grid; grid-template-columns: 1.5fr 1fr; gap: 4px; align-items: start; }
& .bb-equipe-lista li:first-child { grid-column: 1 / -1; }
& .bb-equipe-lista li:first-child .bb-quadro { height: clamp(18rem, 88vw, 36rem); }
& .bb-equipe-lista li:nth-child(2) .bb-quadro { height: clamp(15rem, 64vw, 28rem); }
& .bb-equipe-lista li:nth-child(n + 3) .bb-quadro { height: clamp(11rem, 44vw, 20rem); }
& .bb-equipe-lista li:not(:first-child) .bb-equipe-texto { grid-template-columns: minmax(0, 1fr); padding: .8rem .8rem 1.4rem var(--goteira); }
& .bb-equipe-lista li:nth-child(3) .bb-equipe-texto { padding-left: .8rem; }
& .bb-equipe-lista li:not(:first-child) :is(.bb-item-sub, .bb-item-texto) { grid-column: auto; text-align: left; }
& .bb-equipe-lista li:not(:first-child) h3 { font-size: 1.5rem; }
@media (min-width: 64rem) { & .bb-equipe-lista { grid-template-columns: 2fr 1.2fr .8fr; gap: 1.5rem; } & .bb-equipe-lista li:first-child { grid-column: auto; } & .bb-equipe-lista li:not(:first-child) .bb-equipe-texto { padding-inline: 0; } }`),
  formato("equipe", "alternado", `
& .bb-equipe-lista { display: grid; grid-template-columns: minmax(0, 1fr); gap: 4px; }
& .bb-equipe-lista li { display: grid; grid-template-columns: 62% minmax(0, 1fr); align-items: center; }
& .bb-equipe-lista li:nth-child(even) { grid-template-columns: minmax(0, 1fr) 52%; }
& .bb-equipe-lista li:nth-child(3) { grid-template-columns: 42% minmax(0, 1fr); }
& .bb-equipe-lista li:nth-child(even) .bb-quadro { order: 1; }
& .bb-equipe-lista li:nth-child(n) .bb-quadro { height: clamp(14rem, 62vw, 26rem); }
& .bb-equipe-texto { grid-template-columns: minmax(0, 1fr); padding: 1rem var(--goteira) 1rem 1rem; }
& .bb-equipe-lista li:nth-child(even) .bb-equipe-texto { padding: 1rem 1rem 1rem var(--goteira); }
& :is(.bb-item-sub, .bb-item-texto) { grid-column: auto; text-align: left; }
& h3 { font-size: clamp(1.5rem, 6vw, 3.4rem); }`),
  formato("equipe", "lista", `
& .bb-equipe-lista { display: grid; grid-template-columns: minmax(0, 1fr); gap: 1.3rem; margin-inline: var(--goteira); }
& .bb-equipe-lista li { display: grid; grid-template-columns: 8.5rem minmax(0, 1fr); gap: 1.1rem; align-items: center; }
& .bb-equipe-lista li:nth-child(n) .bb-quadro { width: calc(8.5rem - var(--i) * 1.4rem); height: calc(8.5rem - var(--i) * 1.4rem); border-radius: var(--foto-r); }
& .bb-equipe-texto { grid-template-columns: minmax(0, 1fr); padding: 0; }
& :is(.bb-item-sub, .bb-item-texto) { grid-column: auto; margin-top: .1rem; text-align: left; }
& h3 { font-size: 1.6rem; }
@media (min-width: 64rem) { & .bb-equipe-lista { margin-inline: 0; } & .bb-equipe-lista li { grid-template-columns: 14rem minmax(0, 1fr); } & .bb-equipe-lista li:nth-child(n) .bb-quadro { width: calc(14rem - var(--i) * 2rem); height: calc(14rem - var(--i) * 2rem); } }`),

  formato("ritual", "gigante", `
& .bb-ritual-frase { max-width: none; padding-top: 4.4rem; font-size: clamp(3.4rem, 16vw, 9rem); line-height: .86; }`),
  formato("ritual", "discreto", `
& .bb-caixa { max-width: 44rem; }
& .bb-ritual-frase { padding-left: 1.1rem; border-left: 8px solid currentColor; font-size: clamp(1.7rem, 7.2vw, 3rem); line-height: 1.02; }
& .bb-ritual-sub { padding-left: calc(1.1rem + 8px); font-size: 1.0625rem; }`),

  formato("depoimentos", "cartoes", `
& .bb-depoimentos-lista { gap: 1rem; }
& .bb-depoimentos-lista li { padding: 1.3rem 1.2rem; border: 3px solid currentColor; border-radius: var(--foto-r); }
& blockquote { font-size: 1.2rem; }
@media (min-width: 64rem) { & .bb-depoimentos-lista { grid-template-columns: 1fr 1fr; } }`),
  formato("depoimentos", "um-grande", `
& li:first-child blockquote { font-size: clamp(2.1rem, 9vw, 4.6rem); font-weight: 900; line-height: .98; letter-spacing: -.025em; }
& li + li { padding-top: 1.4rem; border-top: 2px solid currentColor; }
& li + li blockquote { font-size: 1.2rem; font-weight: 600; }`),

  formato("agendamento", "horarios-antes", `
& .bb-caixa { display: flex; flex-direction: column; }
& .bb-passos-lista { order: 3; gap: 1rem; margin: 2.2rem 0 0; }
& .bb-passos-lista li { grid-template-columns: 2.4rem minmax(0, 1fr); align-items: start; }
& .bb-passo-numero { font-size: 2.6rem; line-height: .85; text-align: left; }
& h3 { font-size: 1.35rem; }
& .bb-botao { align-self: flex-start; }
& .agv { margin-top: 1.4rem; }
& .bb-titulo + .bb-passos-lista + .bb-botao { margin-top: 1.4rem; }`),
  formato("agendamento", "cartoes", `
& .bb-passos-lista { gap: .8rem; }
& .bb-passos-lista li { grid-template-columns: 3.4rem minmax(0, 1fr); padding: 1.2rem 1.1rem; border: solid currentColor; border-width: calc(9px - var(--i) * 3px) 3px 3px; border-radius: var(--foto-r); }
& .bb-passo-numero { font-size: 3.6rem; }
@media (min-width: 64rem) { & .bb-passos-lista li { grid-template-columns: minmax(0, 1fr); align-content: start; padding: 1.8rem; } & .bb-passo-numero { text-align: left; } }`),

  formato("contato", "foto-antes", `
& { padding-top: 0; }
&::before { display: none; }
&::after { z-index: 1; top: 1.4rem; }
& .bb-caixa { display: flex; flex-direction: column; }
& .bb-quadro { order: -1; height: clamp(17rem, 78vw, 34rem); margin: 0 calc(-1 * var(--goteira)) 2rem; }
& .bb-titulo { max-width: none; }
@media (min-width: 64rem) { & .bb-caixa { display: flex; } & .bb-contato-corpo { max-width: 52rem; } }`),
  formato("contato", "linhas", `
& .bb-dados { gap: 0; }
& .bb-dados > div { display: grid; grid-template-columns: 6.2rem minmax(0, 1fr); gap: 1rem; align-items: baseline; padding: .9rem 0; border-top: 2px solid currentColor; }
& .bb-quadro { height: 9rem; }
@media (min-width: 64rem) { & .bb-dados > div { grid-template-columns: 14rem minmax(0, 1fr); } & .bb-caixa { grid-template-columns: 1.6fr 1fr; } }`),
].join("\n");
