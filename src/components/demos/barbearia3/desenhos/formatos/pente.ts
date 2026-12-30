import { dentes, mascara } from "../pente";
import { TOPO_NA_FOTO, abertura, formato, formatos } from "./formato";

/**
 * Os formatos do `pente`: a espinha de osso com o nome e os dentes que saem
 * dela. O pente vira para cima, fica de lado, toma a página ou se reduz à
 * borda cortada da foto. Dente é sempre recorte de foto, linha ou marcador.
 */
const ESPINHA = "linear-gradient(#fffaec, var(--osso) 22%, #e9dec2)";
const PLACA = "linear-gradient(#fffaec, var(--osso) 30%, #dccfac)";

/** Máscara com os dentes na lateral: bloco cheio de um lado, pontas redondas do outro. */
function deLado(lado: "esquerda" | "direita", passo: number, dente: number, comprido: number): string {
  const r = dente / 2;
  const [x, cheio] = lado === "esquerda" ? ["0", "100%"] : ["100%", "0"];
  const haste = lado === "esquerda" ? `${r}rem 0` : `calc(100% - ${r}rem) 0`;
  return `radial-gradient(circle at 50% ${r}rem, #000 ${r - 0.02}rem, transparent ${r}rem) ${x} 0 / ${dente}rem ${passo}rem repeat-y, linear-gradient(#000 ${dente}rem, transparent ${dente}rem) ${haste} / ${comprido}rem ${passo}rem repeat-y, linear-gradient(#000 0 0) ${cheio} 0 / calc(100% - ${comprido}rem) 100% no-repeat`;
}
/** A mesma máscara dos dentes, com eles para cima. */
function paraCima(passo: number, dente: number, altura: number): string {
  const r = dente / 2;
  return `linear-gradient(#000 0 0) 0 100% / 100% calc(100% - ${altura}rem) no-repeat, radial-gradient(circle at ${r}rem ${r}rem, #000 ${r - 0.02}rem, transparent ${r}rem) 0 0 / ${passo}rem ${dente}rem repeat-x, linear-gradient(90deg, #000 ${dente}rem, transparent ${dente}rem) 0 ${r}rem / ${passo}rem calc(100% - ${r}rem) repeat-x`;
}
const mask = (valor: string) => `-webkit-mask: ${valor}; mask: ${valor};`;

const NOVAS = ["foto-inteira", "foto-antes", "retrato", "metade", "cheio", "rodape", "virado"] as const;
/** O nome fora do osso: letra creme na parede azul. */
const NOME_SOLTO = `
& .bb-peca { --largura: 100cqi; display: block; grid-area: auto; margin: 0 var(--goteira); filter: none; }
& .bb-peca::before, & .bb-peca::after { display: none; }
& .bb-nome { padding: 0; border-radius: 0; background: none; color: inherit; text-shadow: none; }`;

export const PENTE_FORMATOS_CSS = [
  abertura(NOVAS),
  `.bb[data-cp] { --foto-r: 0px; --foto-m: 0px; --osso-r: 3rem; }`,
  formatos("hero", NOVAS, `
& { grid-template: none; grid-template-columns: minmax(0, 1fr); height: auto; min-height: max(40rem, min(100svh, 58rem)); padding: 0 0 var(--pe); }
& > .bb-quadro { grid-area: auto; min-height: 0; margin: 0; border-radius: var(--foto-r); }
& > .bb-quadro img { position: absolute; inset: 0; }
& .bb-hero-texto { grid-row: auto; align-content: start; padding: 1rem var(--goteira) 0; }
& .bb-slogan { font-size: clamp(2rem, 9.6vw, 4rem); line-height: .88; }`),

  /* O pente curto no alto, e a foto inteira descendo por trás dos dentes. */
  formato("hero", "foto-inteira", `
& { grid-template-rows: auto minmax(16rem, 1fr) auto; }
& > .bb-quadro { grid-area: 1 / 1 / 3 / 2; margin: 0 var(--foto-m); }
& .bb-topo { inset-inline: 0; }
& .bb-topo :is(.bb-topo-cidade, .bb-menu > summary) { padding-inline: 1.1rem; background: var(--d-bg); }
& .bb-topo .bb-topo-cidade { display: flex; align-items: center; min-height: 2.75rem; }
& .bb-peca { grid-area: 1 / 1; grid-template: auto 2.6rem / 53% 1fr; margin: 4.6rem 0 0 1rem; }
& .bb-nome { --base: min(8rem, 19svh / var(--linhas)); border-radius: var(--osso-r) 0 0 0; }
& .bb-hero-texto { grid-row: 3; }
@media (min-width: 64rem) {
  & { grid-template: auto minmax(0, 1fr) / minmax(0, 1fr) 62%; padding: 0; }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; }
  & .bb-peca { grid-area: 1 / 1 / 2 / 3; grid-template-rows: auto 3.6rem; margin: 6rem 0 0 var(--goteira); width: 74%; }
  & .bb-nome { --base: min(11rem, 34svh / var(--linhas)); border-radius: var(--osso-r); }
  & .bb-hero-texto { grid-area: 2 / 1; grid-template-columns: minmax(0, 1fr); align-content: end; gap: 1.1rem; padding: 1rem 3rem 3rem var(--goteira); }
}`),
  /* O pente é só a borda de baixo da foto. */
  formato("hero", "foto-antes", `
${TOPO_NA_FOTO}${NOME_SOLTO}
& { grid-template-rows: minmax(13rem, 1fr) auto auto; }
& > .bb-quadro { grid-row: 1; margin: 0 var(--foto-m); border-radius: 0; ${mask(mascara(1.95, 1.3, 4.6))} }
& .bb-peca { grid-row: 2; margin-top: 1rem; }
& .bb-nome { --base: min(8.4rem, 18svh / var(--linhas)); }
& .bb-hero-texto { grid-row: 3; padding-top: .7rem; }
@media (min-width: 64rem) {
  & { grid-template: minmax(20rem, 1fr) auto / 1.4fr 1fr; }
  & > .bb-quadro { grid-area: 1 / 1 / 2 / 3; ${mask(mascara(3.2, 2.1, 8))} }
  & .bb-peca { grid-area: 2 / 1; align-self: center; margin-top: 1.6rem; }
  & .bb-nome { --base: min(12rem, 30svh / var(--linhas)); }
  & .bb-hero-texto { grid-area: 2 / 2; grid-template-columns: minmax(0, 1fr); gap: .8rem; padding: 1.6rem var(--goteira) 0 1rem; }
}`),
  /* Nome de fora a fora; a foto em pé entra pela direita, com a beira cortada em dentes. */
  formato("hero", "retrato", `
${NOME_SOLTO}
& { grid-template: auto minmax(24rem, 1fr) / minmax(0, 1fr) 52%; padding: 4.6rem 0 0; }
& .bb-peca { grid-area: 1 / 1 / 2 / 3; margin-bottom: 1rem; }
& .bb-nome { --base: min(8.4rem, 19svh / var(--linhas)); }
& > .bb-quadro { grid-area: 2 / 2; margin: 0 0 var(--foto-m); border-radius: 0; ${mask(deLado("esquerda", 1.7, 1.1, 3.4))} }
& .bb-hero-texto { grid-area: 2 / 1; padding: 0 .8rem 1.5rem var(--goteira); gap: .8rem; }
& .bb-slogan { font-size: clamp(1.7rem, 7.8vw, 4rem); }
@media (max-width: 63.99rem) { & .bb-acoes, & .bb-acoes > * { width: 100%; max-width: none; } & .bb-acoes .bb-botao { padding-inline: .5rem; } & .bb-hero-p { font-size: .95rem; line-height: 1.4; } }
@media (min-width: 64rem) {
  & .bb-menu > summary { padding-inline: 1.1rem; background: var(--d-bg); }
  & { grid-template: auto minmax(0, 1fr) / minmax(0, 1fr) 46%; padding: 0; }
  & .bb-peca { grid-area: 1 / 1; align-self: end; margin: 6.5rem 2rem 1.4rem var(--goteira); }
  & .bb-nome { --base: min(13rem, 40svh / var(--linhas)); }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; ${mask(deLado("esquerda", 3, 1.9, 7))} }
  & .bb-hero-texto { grid-template-columns: minmax(0, 1fr); gap: 1.1rem; max-width: 40rem; padding: 0 2rem 3rem var(--goteira); }
}`),
  /* A foto toma a metade esquerda, de cima a baixo; os dentes apontam para o nome. */
  formato("hero", "metade", `
${NOME_SOLTO}
& { grid-template: auto 1fr / 47% minmax(0, 1fr); padding: 0; }
& > .bb-quadro { grid-area: 1 / 1 / 3 / 2; border-radius: 0; ${mask(deLado("direita", 1.7, 1.1, 2.6))} }
& > .bb-quadro img { position: absolute; inset: 0; }
& .bb-topo-cidade { display: none; }
& .bb-peca { grid-area: 1 / 2; margin: 5.4rem var(--goteira) 0 .8rem; }
& .bb-nome { --base: min(8rem, 24svh / var(--linhas)); }
& .bb-hero-texto { grid-area: 2 / 2; padding: 1rem var(--goteira) var(--pe) .8rem; gap: .8rem; }
& .bb-slogan { font-size: clamp(1.7rem, 7.6vw, 4rem); }
@media (max-width: 63.99rem) { & .bb-acoes, & .bb-acoes > * { width: 100%; max-width: none; } & .bb-acoes .bb-botao { padding-inline: .5rem; } & .bb-hero-p { font-size: .95rem; line-height: 1.4; } }
@media (min-width: 64rem) {
  & { grid-template-rows: 1fr auto; }
  & > .bb-quadro { ${mask(deLado("direita", 3, 1.9, 7))} }
  & .bb-peca { align-self: end; margin: 6rem var(--goteira) 0 3rem; }
  & .bb-nome { --base: min(14rem, 46svh / var(--linhas)); }
  & .bb-hero-texto { grid-template-columns: minmax(0, 1fr); gap: 1.1rem; max-width: 40rem; padding: 1.6rem var(--goteira) 4rem 3rem; }
}`),
  /* A página inteira de osso, com o nome gravado. */
  formato("hero", "cheio", `
${NOME_SOLTO}
& { grid-template-rows: auto minmax(9rem, 1fr) auto; padding-top: 4.8rem; background: ${ESPINHA}; color: var(--tinta); }
& .bb-topo { color: var(--tinta); }
& .bb-menu nav { color: var(--d-text); }
& .bb-nome { --base: min(13rem, 34svh / var(--linhas)); text-shadow: 0 .02em 0 #fff; }
& > .bb-quadro { grid-row: 2; margin: 1rem 0 0 var(--goteira); border-radius: var(--osso-r) 0 0 var(--osso-r); }
& .bb-hero-texto { grid-row: 3; }
& .bb-hero-p { color: inherit; }
.bb[data-cp]:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .bb-hero[data-bb-f="cheio"] .bb-botao { background: var(--tinta); color: var(--osso); }
@media (min-width: 64rem) {
  & { grid-template: minmax(0, 1fr) auto / minmax(0, 1.5fr) 1fr; column-gap: 3rem; padding-top: 6rem; }
  & .bb-peca { grid-area: 1 / 1; align-self: center; }
  & .bb-nome { --base: min(17rem, 56svh / var(--linhas)); }
  & > .bb-quadro { grid-area: 1 / 2 / 3 / 3; margin: 0; }
  & .bb-hero-texto { grid-area: 2 / 1; grid-template-columns: minmax(0, 1fr); gap: 1rem; max-width: 42rem; }
}`),
  /* Nome e texto no azul; no pé, a foto larga com os dentes para cima. */
  formato("hero", "rodape", `
${NOME_SOLTO}
& { grid-template-rows: auto auto minmax(14rem, 1fr); padding: 4.8rem 0 0; }
& .bb-nome { --base: min(10rem, 25svh / var(--linhas)); }
& .bb-peca { grid-row: 1; }
& .bb-hero-texto { grid-row: 2; padding-bottom: 1.4rem; }
& > .bb-quadro { grid-row: 3; margin: 0 var(--foto-m) var(--foto-m); border-radius: 0; ${mask(paraCima(1.95, 1.3, 4.6))} }
@media (min-width: 64rem) {
  & { grid-template: auto minmax(18rem, 1fr) / 1.5fr 1fr; padding-top: 6rem; }
  & .bb-peca { grid-area: 1 / 1; margin-bottom: 2rem; }
  & .bb-nome { --base: min(14rem, 40svh / var(--linhas)); }
  & .bb-hero-texto { grid-area: 1 / 2; grid-template-columns: minmax(0, 1fr); align-content: end; gap: 1rem; padding: 0 var(--goteira) 2.4rem 1rem; }
  & > .bb-quadro { grid-area: 2 / 1 / 3 / 3; ${mask(paraCima(3.2, 2.1, 8))} }
}`),
  /* O pente virado: a espinha com o nome embaixo, os dentes subindo na foto. */
  formato("hero", "virado", `
${TOPO_NA_FOTO}
& { grid-template-rows: minmax(12rem, 1fr) auto auto; }
& > .bb-quadro { grid-area: 1 / 1; margin: 0 var(--foto-m); }
& .bb-peca { --largura: calc(100cqi - 2.6rem); grid-area: 1 / 1 / 3 / 2; grid-template: 1fr auto / 53% 1fr; margin: 6.5rem 0 0; filter: drop-shadow(0 -.3rem .6rem rgb(6 16 56 / .4)); }
& .bb-nome { --base: min(7.6rem, 18svh / var(--linhas)); grid-row: 2; padding: .9rem 1.3rem .6rem; border-radius: 0 0 var(--osso-r) 0; }
& .bb-peca::before, & .bb-peca::after { grid-row: 1; margin: 0 0 -1px; padding: 0; align-self: end; height: 72%; }
& .bb-peca::before { background: ${dentes(1.55, 0.62, "cima")}; }
& .bb-peca::after { height: 60%; background: ${dentes(0.72, 0.28, "cima")}; }
& .bb-hero-texto { grid-row: 3; }
@media (min-width: 64rem) {
  & { grid-template-rows: minmax(22rem, 1fr) auto auto; }
  & .bb-peca { --largura: calc(100cqi - 8rem); }
  & .bb-nome { --base: min(12rem, 32svh / var(--linhas)); padding: 1.4rem var(--goteira) .8rem; }
  & .bb-peca::before, & .bb-peca::after { height: 52%; }
}
@media (prefers-reduced-motion: no-preference) { & .bb-peca::before, & .bb-peca::after { animation: none !important; } }`),

  formato("agendamentoRapido", "direto", `
& { padding-top: var(--d-sec-y); background: none; color: inherit; }
& .bb-quadro { display: none; }
& .bb-titulo { margin-top: 0; }
& .bb-opcao input:checked + span { border-color: var(--osso); background: var(--osso); color: var(--tinta); }
@media (min-width: 64rem) { & .bb-caixa { grid-template-columns: minmax(0, 46rem); } }`),
  formato("agendamentoRapido", "ao-lado", `
& { padding-block: var(--d-sec-y); background: none; color: inherit; }
& .bb-caixa { display: grid; grid-template-columns: 42% minmax(0, 1fr); gap: .8rem; }
& .bb-quadro { height: 100%; min-height: 25rem; margin: 0 0 0 calc(-1 * var(--goteira)); ${mask(deLado("direita", 1.7, 1.1, 2.4))} }
& .bb-titulo { margin-top: 0; font-size: clamp(2.3rem, 10.4vw, 5.4rem); }
& .bb-opcao { flex-basis: 100%; }
& .bb-opcao input:checked + span { border-color: var(--osso); background: var(--osso); color: var(--tinta); }
& .bb-botao { width: 100%; padding-inline: .6rem; }
@media (min-width: 64rem) { & .bb-caixa { gap: 4rem; } & .bb-quadro { min-height: 34rem; margin-left: 0; } & .bb-rapido-texto { align-self: center; } }`),
  formato("agendamentoRapido", "sobre-foto", `
& { background: none; color: var(--tinta); }
& .bb-caixa { width: 100%; max-width: none; }
& .bb-quadro { height: clamp(26rem, 116vw, 40rem); margin: 0; -webkit-mask: none; mask: none; }
& .bb-rapido-texto { position: relative; z-index: 2; margin: -9rem 0 0 1rem; padding: 2rem var(--goteira) 1.8rem 1.6rem; border-radius: var(--osso-r) 0 0 var(--osso-r); background: ${ESPINHA}; }
& .bb-titulo { margin-top: 0; }
@media (min-width: 64rem) { & .bb-caixa { display: block; } & .bb-quadro { height: 40rem; } & .bb-rapido-texto { width: 36rem; margin: -33rem 0 3rem max(var(--goteira), calc((100% - 76rem) / 2)); padding: 3rem; border-radius: var(--osso-r); } }`),

  formato("filosofia", "blocos", `
& .bb-filosofia-lista, & .bb-filosofia-lista.bb-filosofia-lista { grid-template-columns: 1fr 1fr; gap: 1.8rem 1.1rem; }
& .bb-filosofia-lista li:nth-child(n)::before { height: .7rem; margin: 0 0 .8rem; border-radius: 2rem; }
& h3 { font-size: clamp(1.8rem, 8.2vw, 3rem); }
& .bb-item-texto { font-size: 1rem; line-height: 1.4; }
@media (min-width: 64rem) { & .bb-filosofia-lista, & .bb-filosofia-lista.bb-filosofia-lista { grid-template-columns: repeat(4, 1fr); align-items: start; } }`),
  formato("filosofia", "gigante", `
& { background: ${ESPINHA}; color: var(--tinta); }
& .bb-filosofia-lista { gap: 1.6rem; }
& .bb-filosofia-lista li:nth-child(n)::before { display: none; }
& .bb-filosofia-lista li + li { padding-top: 1.6rem; border-top: .3rem solid currentColor; }
& h3 { font-size: clamp(4rem, 20vw, 10rem); line-height: .8; }
& .bb-item-texto { color: inherit; }
@media (min-width: 64rem) { & .bb-filosofia-lista, & .bb-filosofia-lista.bb-filosofia-lista { grid-template-columns: minmax(0, 1fr); } }`),
  formato("filosofia", "linhas", `
& .bb-filosofia-lista, & .bb-filosofia-lista.bb-filosofia-lista { grid-template-columns: minmax(0, 1fr); gap: 0; }
& .bb-filosofia-lista li { display: grid; grid-template-columns: 8.4rem minmax(0, 1fr); gap: 1rem; align-items: baseline; padding: 1.1rem 0; border-top: 2px solid var(--osso); }
& .bb-filosofia-lista li:nth-child(n)::before { display: none; }
& h3 { font-size: 2rem; }
& .bb-item-texto { margin: 0; }
@media (min-width: 64rem) { & .bb-filosofia-lista li { grid-template-columns: 24rem minmax(0, 1fr); padding: 1.6rem 0; } & h3 { font-size: 3.4rem; } }`),
  formato("filosofia", "degraus", `
& .bb-filosofia-lista { gap: 1.1rem; }
& .bb-filosofia-lista li { margin-left: calc(var(--i) * 9%); margin-right: calc(-1 * var(--goteira)); padding: 1.1rem var(--goteira) 1rem 1.6rem; border-radius: 4rem 0 0 4rem; background: ${PLACA}; color: var(--tinta); }
& .bb-filosofia-lista li:nth-child(n)::before { display: none; }
& h3 { font-size: clamp(2.1rem, 9.4vw, 3.6rem); }
& .bb-item-texto { color: inherit; font-size: 1rem; line-height: 1.35; }
@media (min-width: 64rem) { & .bb-filosofia-lista, & .bb-filosofia-lista.bb-filosofia-lista { grid-template-columns: minmax(0, 1fr); } & .bb-filosofia-lista li { padding: 1.8rem var(--goteira) 1.6rem 3.4rem; } }`),

  formatos("servicos", ["blocos", "tabela", "cartaz"], `
& { background: none; }
& .bb-servicos-lista { margin: 1.4rem 0 0; padding: 0; }
& .bb-servicos-lista::before { display: none; }
& .bb-servico-linha, & .bb-servicos-lista li:nth-child(even) .bb-servico-linha { min-height: 0; margin: 0; padding: 0; border-radius: 0; background: none; color: inherit; }
& .bb-servico-texto, & .bb-servicos-lista li:nth-child(even) .bb-servico-texto { margin: .3rem 0 0; }`),
  formato("servicos", "blocos", `
& .bb-servicos-lista { grid-template-columns: 1fr 1fr; gap: .7rem; margin-inline: -.5rem; }
& .bb-servicos-lista li { display: grid; align-content: start; padding: 1.3rem 1.1rem 2.2rem; border-radius: 0 0 5rem 5rem; background: ${PLACA}; color: var(--tinta); }
& .bb-servicos-lista li .bb-servico-linha, & .bb-servicos-lista li:nth-child(even) .bb-servico-linha { display: grid; justify-content: stretch; gap: .5rem; }
& h3 { font-size: clamp(1.75rem, 7.8vw, 2.8rem); overflow-wrap: anywhere; }
& .bb-servico-texto, & .bb-servicos-lista li:nth-child(even) .bb-servico-texto { color: inherit; font-size: .95rem; line-height: 1.35; }
@media (min-width: 64rem) { & .bb-servicos-lista { grid-template-columns: repeat(3, 1fr); gap: 1.2rem; margin: 3rem 0 0; } & .bb-servicos-lista li { padding: 1.8rem 1.8rem 3.4rem; } }`),
  formato("servicos", "tabela", `
& .bb-servicos-lista { gap: 0; }
& .bb-servicos-lista li { padding: 1.7rem 0 .9rem; background: ${dentes(0.56, 0.3)}; background-size: .56rem .15rem, .56rem .55rem; background-position: 0 .54rem, 0 0; background-repeat: repeat-x; }
& h3 { font-size: 2rem; line-height: .9; }
& .bb-preco { font-size: 1.25rem; }
& .bb-servico-texto { max-width: 34ch; }
@media (min-width: 64rem) { & .bb-servicos-lista { margin-top: 3rem; column-gap: 4rem; } }`),
  formato("servicos", "cartaz", `
& { background: ${ESPINHA}; color: var(--tinta); }
& .bb-servicos-lista { gap: 0; }
& .bb-servicos-lista li { padding: 1rem 0 1.1rem; }
& .bb-servicos-lista li + li { border-top: .3rem solid currentColor; }
& .bb-servicos-lista li .bb-servico-linha, & .bb-servicos-lista li:nth-child(even) .bb-servico-linha { flex-wrap: wrap; align-items: flex-end; gap: .2rem 1rem; }
& h3 { font-size: clamp(3.4rem, 16.5vw, 7rem); line-height: .8; }
& .bb-preco { font-size: 1.4rem; }
& .bb-servico-texto, & .bb-servicos-lista li:nth-child(even) .bb-servico-texto { color: inherit; }
& .bb-botao { background: var(--tinta); color: var(--osso); }
@media (min-width: 64rem) { & .bb-servicos-lista { grid-template-columns: minmax(0, 1fr); margin-top: 3rem; } }`),

  formato("equipe", "uma-grande", `
& .bb-equipe-lista { grid-template-columns: 1fr 1fr; gap: 1.6rem .75rem; padding-top: 0; }
& .bb-equipe-lista li:first-child { grid-column: 1 / -1; margin-inline: -.75rem; }
& .bb-equipe-lista li:first-child .bb-quadro { height: clamp(20rem, 96vw, 38rem); margin-top: 1.1rem; }
& .bb-equipe-lista li:first-child .bb-equipe-texto { padding-inline: var(--goteira); font-size: 1.0625rem; }
& .bb-equipe-lista li:nth-child(n + 2) .bb-quadro { height: clamp(15rem, 68vw, 28rem); margin-top: 0; }
& .bb-equipe-lista li:first-child h3 { font-size: clamp(3rem, 13vw, 5rem); }
@media (min-width: 64rem) { & .bb-equipe-lista { grid-template-columns: 1.6fr 1fr 1fr; gap: 2.5rem; } & .bb-equipe-lista li:first-child { grid-column: auto; margin: 0; } & .bb-equipe-lista li:first-child .bb-quadro { height: 36rem; } & .bb-equipe-lista li:nth-child(n + 2) .bb-quadro { height: 26rem; margin-top: 1.1rem; } & .bb-equipe-lista li:first-child .bb-equipe-texto { padding: 0; } }`),
  formato("equipe", "alternado", `
& .bb-equipe-lista { grid-template-columns: minmax(0, 1fr); gap: 1rem; padding: 0; background: none; }
& .bb-equipe-lista li { display: grid; grid-template-columns: 58% minmax(0, 1fr); align-items: center; gap: 1rem; }
& .bb-equipe-lista li:nth-child(even) { grid-template-columns: minmax(0, 1fr) 58%; }
& .bb-equipe-lista li:nth-child(n) .bb-quadro { height: clamp(15rem, 68vw, 28rem); margin: 0; border-radius: 0 9rem 9rem 0; }
& .bb-equipe-lista li:nth-child(even) .bb-quadro { order: 1; border-radius: 9rem 0 0 9rem; }
& .bb-equipe-texto { margin: 0; padding-right: var(--goteira); font-size: 1rem; }
& .bb-equipe-lista li:nth-child(even) .bb-equipe-texto { padding: 0 0 0 var(--goteira); }
@media (min-width: 64rem) { & .bb-equipe-lista { margin: 2.5rem 0 0; gap: 2rem; } & h3 { font-size: 5rem; } }`),
  formato("equipe", "largas", `
& .bb-equipe-lista { grid-template-columns: minmax(0, 1fr); gap: 1.6rem; padding: 0; background: none; }
& .bb-equipe-lista li:nth-child(n) .bb-quadro { height: clamp(13rem, 58vw, 28rem); margin: 0; border-radius: 0; ${mask(mascara(1.95, 1.3, 2.6))} }
& .bb-equipe-texto { padding-inline: var(--goteira); font-size: 1.0625rem; }
& h3 { font-size: clamp(3rem, 14vw, 6rem); line-height: .84; }
@media (min-width: 64rem) { & .bb-equipe-lista { margin-inline: 0; } & .bb-equipe-texto { padding: 0; } }`),
  formato("equipe", "lista", `
& .bb-equipe-lista { grid-template-columns: minmax(0, 1fr); gap: 1.1rem; margin-inline: 0; padding: 0; background: none; }
& .bb-equipe-lista li { display: grid; grid-template-columns: 9rem minmax(0, 1fr); align-items: center; gap: 1.1rem; }
& .bb-equipe-lista li:nth-child(n) .bb-quadro { height: 6rem; margin: 0 0 0 calc(-1 * var(--goteira)); border-radius: 0 6rem 6rem 0; }
& .bb-equipe-texto { margin: 0; font-size: 1rem; }
& h3 { font-size: 2.2rem; }
@media (min-width: 64rem) { & .bb-equipe-lista { margin-top: 2.5rem; } & .bb-equipe-lista li { grid-template-columns: 18rem minmax(0, 1fr); gap: 3rem; } & .bb-equipe-lista li:nth-child(n) .bb-quadro { height: 9rem; margin: 0; border-radius: 6rem; } }`),

  formato("ritual", "bloco", `
& { padding-block: var(--d-sec-y); background: ${ESPINHA}; color: var(--tinta); }
& .bb-ritual-frase { font-size: clamp(3.4rem, 16vw, 9rem); line-height: .84; }`),
  formato("ritual", "discreto", `
& { padding-block: var(--d-sec-y); }
& .bb-caixa { max-width: 44rem; }
& .bb-ritual-frase { padding-left: 1.3rem; border-left: .5rem solid var(--osso); font-size: clamp(2.3rem, 10vw, 4rem); line-height: .92; }
& .bb-ritual-sub { padding-left: 1.8rem; font-size: 1.0625rem; }`),

  formato("depoimentos", "cartoes", `
& .bb-depoimentos-lista { gap: 1rem; }
& .bb-depoimentos-lista li { padding: 1.5rem 1.4rem 1.6rem; border-radius: 0 2.4rem 2.4rem 0; margin-left: calc(-1 * var(--goteira)); padding-left: var(--goteira); background: ${PLACA}; color: var(--tinta); }
& blockquote { font-size: 1.15rem; }
@media (min-width: 64rem) { & .bb-depoimentos-lista { grid-template-columns: 1fr 1fr; } & .bb-depoimentos-lista li { margin: 0; padding: 2rem; border-radius: 2.4rem; } }`),
  formato("depoimentos", "um-grande", `
& li:first-child blockquote { font-family: var(--d-display); font-size: clamp(2.7rem, 12vw, 5.5rem); font-weight: 400; line-height: .88; text-transform: uppercase; }
& li + li { padding-top: 1.4rem; border-top: 2px solid var(--osso); }
& li + li blockquote { font-size: 1.1rem; }`),
  formato("depoimentos", "bloco", `
& { background: ${ESPINHA}; color: var(--tinta); }
& li + li { padding-top: 1.6rem; border-top: .3rem solid currentColor; }`),

  formato("agendamento", "horarios-antes", `
& { background: none; }
& .bb-caixa { display: flex; flex-direction: column; }
& .bb-passos-lista { order: 3; display: grid; gap: 1rem; margin: 2.2rem 0 0; }
& .bb-passos-lista li { grid-template-columns: 2.6rem minmax(0, 1fr); align-items: start; padding: 0; background: none; }
& .bb-passo-numero { font-size: 3rem; line-height: .86; }
& h3 { font-size: 1.9rem; }
& .bb-botao { align-self: flex-start; }
& .agv { margin-top: 1.2rem; }
& .bb-titulo + .bb-passos-lista + .bb-botao { margin-top: 1.4rem; }`),
  formato("agendamento", "cartoes", `
& { background: none; }
& .bb-passos-lista { display: grid; gap: .8rem; margin-inline: calc(-1 * var(--goteira)) 0; }
& .bb-passos-lista li { grid-template-columns: 4.6rem minmax(0, 1fr); padding: 1rem 1.6rem 1rem var(--goteira); border-radius: 0 4rem 4rem 0; background: ${PLACA}; color: var(--tinta); }
& .bb-passo-numero { font-size: 5rem; line-height: .8; }
& h3 { font-size: 2.1rem; }
& .bb-item-texto { color: inherit; font-size: 1rem; line-height: 1.35; }
@media (min-width: 64rem) { & .bb-passos-lista { margin-inline: 0; } & .bb-passos-lista li { padding: 1.6rem 2rem; border-radius: 4rem; } }`),
  formato("agendamento", "bloco", `
& { background: ${ESPINHA}; color: var(--tinta); }
& .bb-passos-lista { display: grid; gap: 0; }
& .bb-passos-lista li { padding: 1.2rem 0; border-top: .3rem solid currentColor; background: none; }
& .bb-passo-numero { font-size: 5.6rem; }
& .bb-item-texto { color: inherit; }
& .bb-botao { background: var(--tinta); color: var(--osso); }
@media (min-width: 64rem) { & .bb-passos-lista { gap: 2.5rem; } }`),

  formatos("contato", ["foto-antes", "linhas"], `
& { padding-top: 0; background: none; color: inherit; }
&::before, &::after { display: none; }
& .bb-caixa { padding-top: var(--d-sec-y); }`),
  formato("contato", "foto-antes", `
& .bb-caixa { display: flex; flex-direction: column; padding-top: 0; }
& .bb-quadro { order: -1; height: clamp(17rem, 78vw, 34rem); margin: 0 calc(-1 * var(--goteira)) 1.8rem; border-radius: 0; ${mask(mascara(1.95, 1.3, 4))} }
@media (min-width: 64rem) { & .bb-quadro { margin-inline: 0; } & .bb-contato-corpo { max-width: 52rem; } }`),
  formato("contato", "linhas", `
& .bb-dados { gap: 0; }
& .bb-dados > div { display: grid; grid-template-columns: 6.4rem minmax(0, 1fr); gap: 1rem; align-items: baseline; padding: .9rem 0; border-top: 2px solid var(--osso); }
& .bb-quadro { height: 6.4rem; }
@media (min-width: 64rem) { & .bb-dados { grid-template-columns: minmax(0, 1fr); } & .bb-dados > div { grid-template-columns: 14rem minmax(0, 1fr); } & .bb-quadro { height: 100%; } }`),
].join("\n");
