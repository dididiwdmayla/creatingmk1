import type { AutomotivaComposicao } from "@/lib/demos/types";

import { CORES_DA_FAIXA } from "./artes";

/**
 * O desenho da `automotiva-reflexo`. BASE traz o que as quatro variantes têm em
 * comum (caixa, tipografia, botão, moldura de imagem); cada bloco seguinte é
 * uma variante, preso aos knobs de `AutomotivaComposicao` como `data-ea-*`.
 *
 * Regras de casa:
 * - sai no servidor junto do HTML: ordem e coluna são layout;
 * - nenhuma imagem atrás de texto ou botão, toda arte tem célula própria;
 * - nada aqui depende de rolagem. A única animação é a do farol clareando,
 *   uma vez, por `opacity`;
 * - três origens de imagem, três seletores: ARTE (o SVG do modo "gráfico"),
 *   FOTO (a nossa, que se funde à página) e CLIENTE (moldura comum). A foto
 *   que o dono troca na apresentação entra por fora do React, e a folha a
 *   reconhece por `data-ap-foto` (ver components/simulacao/site/fotosDaPagina.ts).
 */
const CLIENTE = ":is([data-ea-foto], :has([data-ap-foto]))";
const ARTE = '[data-ea-base="arte"]:not(:has([data-ap-foto]))';
const FOTO = '[data-ea-base="foto"]:not(:has([data-ap-foto]))';

export function atributosDaComposicao(c: AutomotivaComposicao) {
  return {
    "data-ea-arte": c.arte,
    "data-ea-abertura": c.abertura,
    "data-ea-servicos": c.servicos,
    "data-ea-resultado": c.resultado,
    "data-ea-processo": c.processo,
    "data-ea-duvidas": c.duvidas,
    "data-ea-contato": c.contato,
  };
}

const BASE = `
@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }
.ea { --ea-margem: max(20px, calc((100vw - 1360px) / 2)); --ea-teto: 96px; position: relative; display: flow-root; min-height: 100vh; overflow-x: clip; background: var(--d-bg); color: var(--d-text); font-family: var(--d-corpo); font-size: 17px; line-height: 1.55; -webkit-font-smoothing: antialiased; }
.ea :is(h1, h2, h3, p, ul, ol, dl, dd, figure, blockquote) { margin: 0; padding: 0; }
.ea :is(ul, ol) { list-style: none; }
.ea :is(h1, h2, h3) { font-family: var(--d-display); font-weight: 500; overflow-wrap: break-word; text-wrap: balance; }
.ea p { text-wrap: pretty; }
.ea a { color: inherit; text-decoration: none; }
.ea :is(a, summary):focus-visible { outline: 2px solid var(--d-accent); outline-offset: 4px; }
.ea main { position: relative; }
.ea .ea-caixa { padding-inline: var(--ea-margem); }
.ea .ea-secao { position: relative; padding-block: var(--d-sec-y); }
.ea .ea-lide { color: var(--d-muted); max-width: 46ch; }
.ea .ea-cabeca { display: grid; gap: 14px; }
.ea .ea-preco { font-family: var(--d-display); font-variant-numeric: tabular-nums; white-space: nowrap; }
.ea .ea-preco small { font: 400 14px/1.3 var(--d-corpo); }

.ea .ea-botao { display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 12px 28px; border: 1px solid var(--d-accent); border-radius: var(--d-radius); background: var(--d-accent); color: var(--d-accent-ink); font-weight: 600; line-height: 1.25; text-align: center; transition: background-color .2s, color .2s, box-shadow .2s, transform .2s; }
.ea .ea-botao:hover { background: transparent; color: var(--d-accent-texto, var(--d-accent)); }
.ea[data-d-hover="lift"] .ea-botao:hover { transform: translateY(-3px); }
.ea[data-d-hover="zoom"] .ea-botao:hover { transform: scale(1.03); }
.ea[data-d-clique="pressao"]:not([data-d-anim="nenhuma"]) .ea-botao:active { transform: scale(.97); }
@keyframes ea-pulso { 40% { transform: scale(1.05); } }
.ea[data-d-clique="pulso"]:not([data-d-anim="nenhuma"]) .ea-botao:active { animation: ea-pulso 280ms ease; }

.ea .ea-moldura { position: relative; display: block; overflow: hidden; }
.ea .ea-moldura img { display: block; width: 100%; height: 100%; object-fit: cover; }
.ea .ea-luz { position: absolute; inset: 0; }

/* Topo: uma linha, sem menu escondido. A página é curta e o topo não persegue ninguém. */
.ea .ea-topo { grid-area: topo; display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 20px var(--ea-margem); font-size: 15px; }
.ea .ea-topo-lugar { display: flex; flex-wrap: wrap; gap: 0 18px; }
.ea .ea-topo-lugar span + span { color: var(--d-muted); }
.ea .ea-topo nav { display: flex; gap: 26px; }
.ea .ea-topo nav a { padding-block: 10px; }
.ea .ea-topo nav a:hover { text-decoration: underline; text-underline-offset: 6px; }
@media (max-width: 899px) { .ea .ea-topo nav a:not([href="#servicos"], [href="#contato"]) { display: none; } .ea .ea-topo nav { gap: 18px; } }

.ea .ea-hero { display: grid; }
.ea .ea-hero-nome { grid-area: nome; min-width: 0; container-type: inline-size; padding-inline: var(--ea-margem); }
.ea h1 { font-family: var(--d-hero-font); font-size: calc(min(var(--ea-teto) * var(--ea-porte), 100cqi / var(--ea-palavra) / max(1, var(--d-hero-escala))) * var(--d-hero-escala)); letter-spacing: var(--d-hero-espaco); }
.ea .ea-hero-arte { grid-area: arte; min-width: 0; }
.ea .ea-hero-fala { grid-area: fala; min-width: 0; padding-inline: var(--ea-margem); }
.ea .ea-hero-apoio { font-family: var(--d-display); font-size: 22px; line-height: 1.25; margin-bottom: 12px; }
.ea .ea-hero-texto { max-width: 40ch; font-size: clamp(17px, 1.5vw, 20px); line-height: 1.5; }
.ea .ea-hero-fala .ea-botao { margin-top: 24px; }
.ea .ea-partes { grid-area: partes; min-width: 0; padding-inline: var(--ea-margem); }
.ea .ea-partes :is(strong, span) { display: block; }
.ea .ea-partes strong { font-weight: 600; }
.ea .ea-partes span { color: var(--d-muted); font-size: 15px; line-height: 1.4; }
.ea[data-ea-alinha="centro"] .ea-hero-nome { text-align: center; }
.ea[data-ea-alinha="direita"] .ea-hero-nome { text-align: right; }

.ea .ea-fotos figcaption { display: grid; gap: 4px; padding-top: 14px; }
.ea .ea-fotos figcaption strong { font-family: var(--d-display); font-weight: 500; font-size: 21px; line-height: 1.2; }
.ea .ea-fotos figcaption span { color: var(--d-muted); font-size: 16px; line-height: 1.45; max-width: 40ch; }
@media (max-width: 899px) { .ea .ea-fotos { display: grid; grid-template-columns: 1fr 1fr; gap: 28px 12px; } .ea .ea-fotos figure:first-child { grid-column: 1 / -1; } .ea .ea-fotos figcaption span { font-size: 15px; } }

.ea .ea-provas { display: grid; gap: 28px; margin-top: 56px; padding-top: 32px; border-top: 1px solid var(--d-border); }
.ea .ea-provas blockquote { font-size: 19px; line-height: 1.45; }
.ea .ea-provas p { display: flex; flex-wrap: wrap; gap: 0 14px; margin-top: 10px; color: var(--d-muted); font-size: 15px; }
@media (min-width: 900px) { .ea .ea-provas { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); } }

.ea .ea-duvida summary { display: flex; align-items: center; justify-content: space-between; gap: 20px; min-height: 60px; cursor: pointer; list-style: none; }
.ea .ea-duvida summary::-webkit-details-marker { display: none; }
.ea .ea-duvida-sinal { position: relative; flex: none; width: 16px; height: 16px; }
.ea .ea-duvida-sinal::before, .ea .ea-duvida-sinal::after { content: ""; position: absolute; left: 0; top: 7px; width: 16px; height: 2px; background: currentColor; transition: transform .2s; }
.ea .ea-duvida-sinal::after { transform: rotate(90deg); }
.ea .ea-duvida[open] .ea-duvida-sinal::after { transform: none; }
.ea .ea-duvida > p { max-width: 62ch; padding-bottom: 24px; color: var(--d-muted); }

.ea .ea-dados { display: grid; gap: 18px 40px; }
.ea .ea-dados dt { color: var(--d-muted); font-size: 15px; }
.ea .ea-dados dd { line-height: 1.4; overflow-wrap: anywhere; }
.ea .ea-dados a:hover { text-decoration: underline; text-underline-offset: 5px; }
.ea .ea-rodape { padding-block: 32px; font-size: 15px; color: var(--d-muted); }
.ea .ea-rodape .ea-caixa { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 32px; }
.ea .ea-rodape-nome { color: var(--d-text); font-weight: 600; }
`;

/* ─────────────────────────── FAROL: desenha com luz ─────────────────────────── */
const FAROL = `
.ea[data-ea-arte="farol"] { --ea-teto: clamp(54px, 7.6vw, 120px); }
.ea[data-ea-arte="farol"] :is(h1, h2, h3, .ea-preco, figcaption strong, .ea-etapa-numero, .ea-hero-apoio) { font-stretch: 125%; }
.ea[data-ea-arte="farol"] h2 { font-size: clamp(27px, 3.3vw, 46px); line-height: 1.12; letter-spacing: -.015em; }

@keyframes ea-acende { 0%, 18% { opacity: 0; } 20% { opacity: .75; } 24%, 38% { opacity: .08; } 41% { opacity: .9; } 47% { opacity: .35; } 100% { opacity: 1; } }
@media (prefers-reduced-motion: no-preference) { .ea:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .ea-luz { animation: ea-acende 1.7s ease-out both; } }

.ea[data-ea-abertura="palco"] .ea-hero { grid-template: "topo" auto "nome" auto "arte" auto "fala" auto "partes" auto / minmax(0, 1fr); padding-bottom: 40px; }
.ea[data-ea-abertura="palco"] h1 { padding-top: 12px; font-weight: 600; line-height: .98; letter-spacing: calc(-.02em + var(--d-hero-espaco)); text-transform: uppercase; }
.ea[data-ea-abertura="palco"] .ea-hero-arte { display: flex; justify-content: center; align-items: flex-start; overflow: hidden; }
.ea[data-ea-abertura="palco"] .ea-moldura[data-ea-slot="hero"] { flex: none; width: 122vw; aspect-ratio: 1600 / 980; }
.ea[data-ea-abertura="palco"] .ea-moldura${CLIENTE}[data-ea-slot="hero"] { width: 100%; aspect-ratio: 4 / 3; margin-block: 24px 28px; -webkit-mask-image: linear-gradient(#000 72%, transparent); mask-image: linear-gradient(#000 72%, transparent); }
.ea[data-ea-abertura="palco"] .ea-hero-fala .ea-botao { width: 100%; }
.ea[data-ea-abertura="palco"] .ea-partes { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; padding-top: 32px; }
@media (min-width: 900px) {
  .ea[data-ea-abertura="palco"] .ea-hero { grid-template: "topo topo" auto "nome nome" auto "arte arte" minmax(0, 1fr) "fala partes" auto / minmax(0, 1fr) minmax(0, 1.15fr); min-height: min(100svh, 1120px); padding-bottom: 36px; }
  .ea[data-ea-abertura="palco"] .ea-moldura[data-ea-slot="hero"] { width: clamp(640px, calc((min(100svh, 1120px) - 320px) * 1.63), 100vw); margin-top: -6px; }
  .ea[data-ea-abertura="palco"] .ea-moldura${CLIENTE}[data-ea-slot="hero"] { width: 100%; height: calc(min(100svh, 1120px) - 340px); aspect-ratio: auto; margin-block: 20px 0; }
  .ea[data-ea-abertura="palco"] .ea-hero-fala { display: flex; align-items: center; gap: 28px; padding-right: 0; }
  .ea[data-ea-abertura="palco"] .ea-hero-fala .ea-botao { flex: none; width: auto; margin: 0; }
  .ea[data-ea-abertura="palco"] .ea-hero-texto { font-size: 17px; }
  .ea[data-ea-abertura="palco"] .ea-partes { grid-template-columns: repeat(4, 1fr); align-items: center; padding: 0 var(--ea-margem) 0 56px; }
}

@media (min-width: 900px) and (max-width: 1239px) {
  .ea[data-ea-abertura="palco"] .ea-hero { grid-template: "topo" auto "nome" auto "arte" minmax(0, 1fr) "fala" auto "partes" auto / minmax(0, 1fr); }
  .ea[data-ea-abertura="palco"] .ea-moldura[data-ea-slot="hero"] { width: clamp(560px, calc((min(100svh, 1120px) - 430px) * 1.63), 100vw); }
  .ea[data-ea-abertura="palco"] .ea-hero-fala { justify-content: space-between; padding-right: var(--ea-margem); }
  .ea[data-ea-abertura="palco"] .ea-partes { padding: 24px var(--ea-margem) 0; }
}

/* A nossa foto: preto puro nas quatro bordas, somada à página. Preto não soma
   nada, então o carro aparece sem moldura também com a cor do site trocada. */
.ea[data-ea-abertura="palco"] .ea-hero${FOTO} { isolation: isolate; background: linear-gradient(#000 82%, var(--d-bg)); }
.ea[data-ea-cor][data-ea-abertura="palco"] .ea-hero${FOTO} { background: var(--d-bg); }
.ea[data-ea-abertura="palco"] .ea-moldura${FOTO}[data-ea-slot="hero"] { width: 146vw; aspect-ratio: 1586 / 992; margin-block: -7vw -6vw; mix-blend-mode: screen; }
@keyframes ea-clareia { from { opacity: .45; } }
@media (prefers-reduced-motion: no-preference) { .ea:not([data-d-anim="nenhuma"]) [data-d-secao-anim="1"] .ea-moldura${FOTO}[data-ea-slot="hero"] { animation: ea-clareia .9s ease-out; } }
@media (min-width: 900px) { .ea[data-ea-abertura="palco"] .ea-moldura${FOTO}[data-ea-slot="hero"] { width: clamp(820px, calc((min(100svh, 1120px) - 200px) * 1.6), 100vw); margin-block: -5% -4%; } }
@media (min-width: 900px) and (max-width: 1239px) { .ea[data-ea-abertura="palco"] .ea-moldura${FOTO}[data-ea-slot="hero"] { width: clamp(760px, calc((min(100svh, 1120px) - 328px) * 1.6), 100vw); } }

/* Serviços (lista): linhas largas, o nome acende no hover. */
.ea[data-ea-servicos="lista"] .ea-servicos-lista { margin-top: 40px; border-top: 1px solid var(--d-border); }
.ea[data-ea-servicos="lista"] .ea-servicos-lista li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: 4px 20px; padding-block: 20px; border-bottom: 1px solid var(--d-border); }
.ea[data-ea-servicos="lista"] .ea-servicos-lista h3 { font-size: clamp(18px, 1.9vw, 26px); line-height: 1.2; }
.ea[data-ea-servicos="lista"] .ea-descricao { grid-row: 2; grid-column: 1 / -1; max-width: 54ch; color: var(--d-muted); font-size: 16px; }
.ea[data-ea-servicos="lista"] .ea-preco { grid-row: 1; grid-column: 2; font-size: 17px; line-height: 1.5; }
@media (min-width: 900px) {
  .ea[data-ea-servicos="lista"] .ea-servicos-lista li { grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr) 150px; gap: 40px; align-items: baseline; padding-block: 24px; transition: background-color .25s; background: linear-gradient(90deg, transparent, transparent); }
  .ea[data-ea-servicos="lista"] .ea-servicos-lista li:hover { background-color: var(--d-bg-alt); }
  .ea[data-ea-servicos="lista"] .ea-descricao { grid-row: 1; grid-column: 2; }
  .ea[data-ea-servicos="lista"] .ea-preco { grid-column: 3; text-align: right; font-size: 19px; }
}

/* Resultado (cena): um quadro grande e dois ao lado, de ponta a ponta. */
.ea[data-ea-resultado="cena"] .ea-fotos .ea-moldura { aspect-ratio: 4 / 3; }
@media (min-width: 900px) {
  .ea[data-ea-resultado="cena"] .ea-resultado .ea-cabeca { margin-bottom: 40px; }
  .ea[data-ea-resultado="cena"] .ea-fotos { display: grid; grid-template-columns: minmax(0, 2.38fr) minmax(0, 1fr); gap: 32px 16px; align-items: start; }
  .ea[data-ea-resultado="cena"] figure:first-child { grid-row: 1 / 3; }
}
@media (max-width: 899px) { .ea[data-ea-resultado="cena"] .ea-fotos { margin-top: 28px; } .ea[data-ea-resultado="cena"] figure:first-child .ea-moldura { margin-inline: calc(var(--ea-margem) * -1); } }

/* Processo (luz): o fio clareia a cada etapa. */
.ea[data-ea-processo="luz"] .ea-etapas { display: grid; gap: 30px; margin-top: 40px; }
.ea[data-ea-processo="luz"] .ea-etapas li { position: relative; padding-left: 26px; }
.ea[data-ea-processo="luz"] .ea-etapas li::before { content: ""; position: absolute; left: 0; top: 3px; bottom: 3px; width: 3px; background: var(--d-accent); opacity: calc(.16 + var(--ea-i) * .28); }
.ea[data-ea-processo="luz"] .ea-etapa-numero { display: none; }
.ea[data-ea-processo="luz"] .ea-etapas h3 { font-size: 20px; line-height: 1.25; }
.ea[data-ea-processo="luz"] .ea-etapas p { margin-top: 8px; color: var(--d-muted); font-size: 16px; max-width: 40ch; }
@media (min-width: 900px) {
  .ea[data-ea-processo="luz"] .ea-etapas { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; }
  .ea[data-ea-processo="luz"] .ea-etapas li { padding: 26px 20px 0 0; }
  .ea[data-ea-processo="luz"] .ea-etapas li::before { inset: 0 0 auto 0; width: auto; height: 3px; }
  .ea[data-ea-processo="luz"] .ea-etapas li:last-child::before { box-shadow: 0 0 22px 2px color-mix(in srgb, var(--d-accent-3) 60%, transparent); }
}

.ea[data-ea-duvidas="lateral"] .ea-duvida { border-top: 1px solid var(--d-border); }
.ea[data-ea-duvidas="lateral"] .ea-duvida h3 { font-size: 18px; line-height: 1.3; font-stretch: 112%; }
.ea[data-ea-duvidas="lateral"] .ea-duvidas-lista { margin-top: 28px; }
@media (min-width: 900px) { .ea[data-ea-duvidas="lateral"] .ea-duvidas .ea-caixa { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.7fr); gap: 60px; } .ea[data-ea-duvidas="lateral"] .ea-duvidas-lista { margin: 0; } }

/* Contato (letreiro): a frase grande, os dados numa linha. */
.ea[data-ea-contato="letreiro"] .ea-contato { background: var(--d-bg-alt); }
.ea[data-ea-contato="letreiro"] .ea-contato h2 { font-size: clamp(31px, 5vw, 74px); line-height: 1.04; max-width: 17ch; }
.ea[data-ea-contato="letreiro"] .ea-contato .ea-botao { margin-top: 28px; }
.ea[data-ea-contato="letreiro"] .ea-dados { margin-top: 48px; padding-top: 28px; border-top: 1px solid var(--d-border); }
@media (min-width: 900px) { .ea[data-ea-contato="letreiro"] .ea-dados { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); } }
`;

/* ─────────────────────────── PRANCHA: desenha com linha ─────────────────────────── */
const PRANCHA = `
.ea[data-ea-arte="prancha"] { --ea-teto: clamp(68px, 11vw, 168px); --ea-fio: 1px solid var(--d-text); --ea-margem: max(16px, calc((100vw - 1400px) / 2)); }
.ea[data-ea-arte="prancha"] h2 { font-weight: 600; font-size: clamp(34px, 3.8vw, 54px); line-height: 1; letter-spacing: -.01em; }
.ea[data-ea-arte="prancha"] h3 { font-weight: 600; font-size: 24px; line-height: 1.1; }
/* Com composição, a caixa é do formato, não da personalidade (ver ./acabamento.ts). */
.ea[data-ea-arte="prancha"]:where(:not([data-cp])) .ea-caixa > * { border: var(--ea-fio); }
.ea[data-ea-arte="prancha"]:where(:not([data-cp])) .ea-secao { padding-block: 0 var(--d-sec-y); }

.ea[data-ea-abertura="prancheta"] .ea-hero { grid-template: "topo" auto "nome" auto "arte" auto "fala" auto "partes" auto / minmax(0, 1fr); margin: 16px var(--ea-margem) var(--d-sec-y); border: var(--ea-fio); }
.ea[data-ea-abertura="prancheta"] .ea-topo { padding: 8px 20px; border-bottom: var(--ea-fio); }
.ea[data-ea-abertura="prancheta"] .ea-hero-nome { margin-inline: 20px; padding: 28px 0 24px; }
.ea[data-ea-abertura="prancheta"] h1 { font-weight: 600; line-height: .88; letter-spacing: calc(-.022em + var(--d-hero-espaco)); }
.ea[data-ea-abertura="prancheta"] .ea-hero-arte { overflow: hidden; border-block: var(--ea-fio); }
.ea[data-ea-abertura="prancheta"] .ea-moldura[data-ea-slot="hero"] { width: 176%; margin-left: -7%; aspect-ratio: 1584 / 492; }
.ea[data-ea-abertura="prancheta"] .ea-moldura${CLIENTE}[data-ea-slot="hero"] { width: 100%; margin: 0; aspect-ratio: 4 / 3; }
.ea[data-ea-abertura="prancheta"] .ea-hero-fala { padding: 24px 20px 28px; }
.ea[data-ea-abertura="prancheta"] .ea-hero-fala .ea-botao { width: 100%; }
.ea[data-ea-abertura="prancheta"] .ea-partes { display: grid; grid-template-columns: 1fr 1fr; padding: 0; border-top: var(--ea-fio); }
.ea[data-ea-abertura="prancheta"] .ea-partes li { padding: 14px 20px 16px; }
.ea[data-ea-abertura="prancheta"] .ea-partes li:nth-child(even) { border-left: var(--ea-fio); }
.ea[data-ea-abertura="prancheta"] .ea-partes li:nth-child(n + 3) { border-top: var(--ea-fio); }
.ea[data-ea-abertura="prancheta"] .ea-partes strong { font: 600 22px/1.15 var(--d-display); }
@media (min-width: 900px) {
  .ea[data-ea-abertura="prancheta"] .ea-hero { grid-template: "topo topo" auto "nome fala" auto "arte arte" auto / minmax(0, 1.9fr) minmax(320px, 1fr); margin-top: 20px; }
  .ea[data-ea-abertura="prancheta"] .ea-hero-nome { margin-inline: 28px; padding: 40px 0 36px; align-self: end; }
  .ea[data-ea-abertura="prancheta"] .ea-hero-fala { display: flex; flex-direction: column; justify-content: flex-end; padding: 40px 28px 36px; border-left: var(--ea-fio); }
  .ea[data-ea-abertura="prancheta"] .ea-hero-fala .ea-botao { align-self: flex-start; width: auto; }
  .ea[data-ea-abertura="prancheta"] .ea-hero-arte { border-bottom: 0; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${ARTE} .ea-hero-arte { padding-top: 124px; }
  .ea[data-ea-abertura="prancheta"] .ea-moldura[data-ea-slot="hero"] { width: 100%; margin: 0; }
  .ea[data-ea-abertura="prancheta"] .ea-moldura${CLIENTE}[data-ea-slot="hero"] { aspect-ratio: 21 / 9; }
  /* Chamadas: a etiqueta mora na faixa vazia acima do desenho e a linha desce até a peça. */
  .ea[data-ea-abertura="prancheta"] .ea-hero${ARTE} .ea-partes { grid-area: arte; position: relative; display: block; margin-top: 124px; border: 0; pointer-events: none; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${ARTE} .ea-partes li { position: absolute; top: -96px; bottom: 0; left: var(--ea-x); width: 17%; padding: 0 0 0 12px; border: 0; pointer-events: auto; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${ARTE} .ea-partes li::before { content: ""; position: absolute; left: 0; top: 4px; width: 1px; height: calc(92px + (100% - 96px) * var(--ea-y)); background: var(--d-accent); }
  .ea[data-ea-abertura="prancheta"] .ea-hero${ARTE} .ea-partes li::after { content: ""; position: absolute; left: -4px; top: calc(92px + (100% - 96px) * var(--ea-y)); width: 9px; height: 9px; border-radius: 50%; background: var(--d-accent); }
  .ea[data-ea-abertura="prancheta"] .ea-partes li:nth-child(1) { --ea-x: 16.6%; --ea-y: .405; }
  .ea[data-ea-abertura="prancheta"] .ea-partes li:nth-child(2) { --ea-x: 41%; --ea-y: .235; }
  .ea[data-ea-abertura="prancheta"] .ea-partes li:nth-child(3) { --ea-x: 63.6%; --ea-y: .215; }
  .ea[data-ea-abertura="prancheta"] .ea-partes li:nth-child(4) { --ea-x: 80.2%; --ea-y: .665; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${CLIENTE} { grid-template-areas: "topo topo" "nome fala" "arte arte" "partes partes"; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${CLIENTE} .ea-partes { grid-template-columns: repeat(4, 1fr); }
  .ea[data-ea-abertura="prancheta"] .ea-hero${CLIENTE} .ea-partes li { border-top: 0; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${CLIENTE} .ea-partes li + li { border-left: var(--ea-fio); }
}

/* A nossa foto: o plano da abertura é o cinza do estúdio, a borda da foto se
   desfaz nele e o carro fica pousado na página. Cotas e chamadas por cima. */
.ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} { --ea-estudio: linear-gradient(#c1c1c1 55%, #bababa); --d-muted: var(--d-text); margin: 0 0 var(--d-sec-y); border: 0; border-bottom: var(--ea-fio); background: var(--ea-estudio); }
.ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-topo { padding-inline: var(--ea-margem); }
.ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-nome { margin-inline: var(--ea-margem); }
.ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-fala { padding-inline: var(--ea-margem); }
.ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-botao:hover { color: var(--d-text); }
.ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-arte { --ea-de: 2.1%; --ea-ate: 1.9%; --ea-eixo-de: 19.6%; --ea-eixo-ate: 18.7%; position: relative; border: 0; padding-bottom: 34px; }
.ea[data-ea-abertura="prancheta"] .ea-moldura${FOTO}[data-ea-slot="hero"] { width: 118%; margin-left: -9%; aspect-ratio: 3; -webkit-mask: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent), linear-gradient(transparent, #000 12%, #000 94%, transparent); mask: linear-gradient(90deg, transparent, #000 7%, #000 93%, transparent), linear-gradient(transparent, #000 12%, #000 94%, transparent); -webkit-mask-composite: source-in; mask-composite: intersect; }
.ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-arte::before, .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-arte::after { content: ""; position: absolute; left: var(--ea-de); right: var(--ea-ate); bottom: 12px; height: 9px; border-inline: 1px solid var(--d-text); background: linear-gradient(var(--d-text), var(--d-text)) 0 50% / 100% 1px no-repeat; }
.ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-arte::before { left: var(--ea-eixo-de); right: var(--ea-eixo-ate); bottom: 26px; }
.ea[data-ea-cor][data-ea-abertura="prancheta"] .ea-hero${FOTO} { background: var(--d-bg); }
.ea[data-ea-cor][data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-arte { border-block: var(--ea-fio); background: var(--ea-estudio); }
@media (min-width: 900px) {
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} { grid-template-columns: minmax(0, 1.9fr) minmax(calc(320px + var(--ea-margem)), 1fr); }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-nome { margin-right: 28px; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-fala { padding-left: 28px; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-arte { --ea-de: 9.4%; --ea-ate: 9.2%; --ea-eixo-de: 24.2%; --ea-eixo-ate: 23.5%; padding: 84px 0 56px; border-top: var(--ea-fio); }
  .ea[data-ea-abertura="prancheta"] .ea-moldura${FOTO}[data-ea-slot="hero"] { width: 100%; margin: 0; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-arte::before { bottom: 40px; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-hero-arte::after { bottom: 22px; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-partes { grid-area: arte; position: relative; display: block; align-self: start; width: 100%; aspect-ratio: 3; margin-top: 84px; border: 0; pointer-events: none; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-partes li { position: absolute; top: -56px; bottom: 0; left: var(--ea-x); width: 15%; padding: 0 0 0 12px; border: 0; pointer-events: auto; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-partes li::before { content: ""; position: absolute; left: 0; top: 4px; width: 1px; height: calc(52px + (100% - 56px) * var(--ea-y)); background: var(--d-accent); }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-partes li::after { content: ""; position: absolute; left: -4px; top: calc(52px + (100% - 56px) * var(--ea-y)); width: 9px; height: 9px; border-radius: 50%; background: var(--d-accent); }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-partes li:nth-child(1) { --ea-x: 21%; --ea-y: .46; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-partes li:nth-child(2) { --ea-x: 47.5%; --ea-y: .32; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-partes li:nth-child(3) { --ea-x: 65%; --ea-y: .31; }
  .ea[data-ea-abertura="prancheta"] .ea-hero${FOTO} .ea-partes li:nth-child(4) { --ea-x: 80.6%; --ea-y: .665; }
}

/* Serviços (tabela) e as demais seções: células de uma folha só, fio colado em fio. */
.ea[data-ea-arte="prancha"]:where(:not([data-cp])) .ea-cabeca { align-content: start; padding: 24px 20px; }
.ea[data-ea-servicos="tabela"] .ea-servicos-lista { border-top: 0; background: var(--d-bg-elev); }
.ea[data-ea-servicos="tabela"] .ea-servicos-lista li { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 20px; align-items: baseline; padding: 14px 20px 15px; }
.ea[data-ea-servicos="tabela"] .ea-servicos-lista li + li { border-top: 1px solid var(--d-border); }
.ea[data-ea-servicos="tabela"] .ea-descricao { grid-row: 2; grid-column: 1 / -1; color: var(--d-muted); font-size: 16px; line-height: 1.45; }
.ea[data-ea-servicos="tabela"] .ea-preco { grid-row: 1; grid-column: 2; font-weight: 600; font-size: 24px; line-height: 1.1; }
@media (min-width: 900px) {
  .ea[data-ea-arte="prancha"]:where(:not([data-cp])) .ea-cabeca { padding: 28px; }
  .ea[data-ea-servicos="tabela"] .ea-servicos .ea-caixa { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2.6fr); }
  .ea[data-ea-servicos="tabela"] .ea-servicos-lista { border-top: var(--ea-fio); border-left: 0; }
  .ea[data-ea-servicos="tabela"] .ea-servicos-lista li { grid-template-columns: minmax(0, 1fr) minmax(0, 1.7fr) 130px; gap: 28px; padding: 17px 28px 18px; }
  .ea[data-ea-servicos="tabela"] .ea-descricao { grid-row: 1; grid-column: 2; }
  .ea[data-ea-servicos="tabela"] .ea-preco { grid-column: 3; text-align: right; }
}

.ea[data-ea-resultado="pranchas"] .ea-fotos { border-top: 0; background: var(--d-bg-elev); }
.ea[data-ea-resultado="pranchas"] .ea-fotos .ea-moldura { aspect-ratio: 4 / 3; border-bottom: var(--ea-fio); background: var(--d-bg); }
.ea[data-ea-resultado="pranchas"] figcaption { padding: 14px 20px 20px; }
.ea[data-ea-resultado="pranchas"] figcaption strong { font-weight: 600; font-size: 24px; }
.ea[data-ea-resultado="pranchas"] .ea-provas { margin: 0; padding: 28px; border-top: 0; }
@media (max-width: 899px) { .ea[data-ea-resultado="pranchas"] .ea-fotos { gap: 0; } .ea[data-ea-resultado="pranchas"] figure:not(:first-child) { border-top: var(--ea-fio); } .ea[data-ea-resultado="pranchas"] figure:nth-child(3) { border-left: var(--ea-fio); } .ea[data-ea-resultado="pranchas"] figure:not(:first-child) figcaption { padding-inline: 14px; } }
@media (min-width: 900px) { .ea[data-ea-resultado="pranchas"] .ea-fotos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); } .ea[data-ea-resultado="pranchas"] figure + figure { border-left: var(--ea-fio); } .ea[data-ea-resultado="pranchas"] figcaption { padding-inline: 28px; } }

.ea[data-ea-processo="quadro"] .ea-etapas { border-top: 0; }
.ea[data-ea-processo="quadro"] .ea-etapas li { display: grid; grid-template-columns: 52px minmax(0, 1fr); gap: 2px 14px; padding: 16px 20px 18px; }
.ea[data-ea-processo="quadro"] .ea-etapas li + li { border-top: var(--ea-fio); }
.ea[data-ea-processo="quadro"] .ea-etapa-numero { grid-row: 1 / 3; font: 500 64px/.86 var(--d-display); color: var(--d-accent-texto, var(--d-accent)); }
.ea[data-ea-processo="quadro"] .ea-etapas p { color: var(--d-muted); font-size: 16px; line-height: 1.45; }
@media (min-width: 900px) {
  .ea[data-ea-processo="quadro"] .ea-etapas { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); }
  .ea[data-ea-processo="quadro"] .ea-etapas li { display: block; padding: 24px 28px 30px; }
  .ea[data-ea-processo="quadro"] .ea-etapas li + li { border-top: 0; border-left: var(--ea-fio); }
  .ea[data-ea-processo="quadro"] .ea-etapa-numero { display: block; margin-bottom: 26px; font-size: 104px; }
  .ea[data-ea-processo="quadro"] .ea-etapas p { margin-top: 8px; }
}

.ea[data-ea-duvidas="aberta"] .ea-duvidas-lista { display: grid; border-top: 0; }
.ea[data-ea-duvidas="aberta"] .ea-duvida { padding: 20px; }
.ea[data-ea-duvidas="aberta"] .ea-duvida > p { margin-top: 8px; padding: 0; font-size: 16px; }
.ea[data-ea-duvidas="aberta"] .ea-duvida + .ea-duvida { border-top: 1px solid var(--d-border); }
@media (min-width: 900px) {
  .ea[data-ea-duvidas="aberta"] .ea-duvidas .ea-caixa { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2.6fr); }
  .ea[data-ea-duvidas="aberta"] .ea-duvidas-lista { grid-template-columns: 1fr 1fr; border-top: var(--ea-fio); border-left: 0; }
  .ea[data-ea-duvidas="aberta"] .ea-duvida { padding: 26px 28px 30px; }
  .ea[data-ea-duvidas="aberta"] .ea-duvida:nth-child(2) { border-top: 0; }
  .ea[data-ea-duvidas="aberta"] .ea-duvida:nth-child(even) { border-left: 1px solid var(--d-border); }
}

/* Contato (carimbo): o quadro de identificação no canto da folha. */
.ea[data-ea-contato="carimbo"] .ea-contato { padding-bottom: 0; }
.ea[data-ea-contato="carimbo"] .ea-contato-chamada { padding-bottom: 28px; background: var(--d-text); color: var(--d-bg); }
.ea[data-ea-contato="carimbo"] .ea-contato h2 { font-size: clamp(46px, 7vw, 104px); line-height: .9; }
.ea[data-ea-contato="carimbo"] .ea-contato .ea-lide { color: inherit; }
.ea[data-ea-contato="carimbo"] .ea-contato .ea-botao { margin: 0 20px; border-color: var(--d-bloco-botao, var(--d-accent)); background: var(--d-bloco-botao, var(--d-accent)); color: var(--d-bloco-botao-ink, var(--d-accent-ink)); }
.ea[data-ea-contato="carimbo"] .ea-contato .ea-botao:hover { background: var(--d-bg); color: var(--d-text); }
.ea[data-ea-contato="carimbo"] .ea-dados { gap: 0; border-top: 0; background: var(--d-bg-elev); }
.ea[data-ea-contato="carimbo"] .ea-dados > div { padding: 14px 20px 16px; }
.ea[data-ea-contato="carimbo"] .ea-dados > div + div { border-top: 1px solid var(--d-border); }
.ea[data-ea-contato="carimbo"] .ea-dados dd { font: 600 23px/1.2 var(--d-display); }
@media (min-width: 900px) {
  .ea[data-ea-contato="carimbo"] .ea-contato .ea-caixa { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr); }
  .ea[data-ea-contato="carimbo"] .ea-contato .ea-caixa > :only-child { grid-column: 1 / -1; }
  .ea[data-ea-contato="carimbo"] .ea-contato .ea-botao { margin: 0 28px 8px; }
  .ea[data-ea-contato="carimbo"] .ea-dados { align-content: stretch; border-top: var(--ea-fio); border-left: 0; }
  .ea[data-ea-contato="carimbo"] .ea-dados > div { padding: 18px 28px; align-content: center; }
}
.ea[data-ea-arte="prancha"] .ea-rodape .ea-caixa > * { border: 0; }
`;

/* ─────────────────────────── FAIXA: desenha com cor ─────────────────────────── */
/* A arte (modo gráfico) tem 260 unidades de largura e a faixa ocupa as mesmas
   frações aqui e lá. Na foto as frações são as medidas nela: marfim de A a D,
   filete de B a C. No celular a foto entra recortada dos lados, e as frações
   são as do recorte. Trocar a foto exige medir de novo. */
const FAIXA = `
.ea[data-ea-arte="faixa"] { --ea-teto: clamp(64px, 11vw, 190px); --ea-pista: 46vw; }
.ea[data-ea-arte="faixa"] :is(h1, h2, h3, .ea-preco, .ea-etapa-numero, figcaption strong, .ea-hero-apoio) { font-stretch: 140%; font-weight: 850; }
.ea[data-ea-arte="faixa"] h2 { font-size: clamp(27px, 3.5vw, 50px); line-height: 1.02; letter-spacing: -.02em; }
.ea[data-ea-arte="faixa"] h3 { font-size: 20px; line-height: 1.15; font-stretch: 115%; font-weight: 750; }
.ea[data-ea-arte="faixa"] .ea-secao > .ea-caixa { position: relative; z-index: 1; }

.ea .ea-rastro { display: none; }
.ea[data-ea-abertura="pista"] .ea-hero { position: relative; grid-template: "topo topo" auto "nome nome" auto "fala arte" auto "partes arte" 1fr / minmax(0, 1fr) var(--ea-pista); }
.ea[data-ea-abertura="pista"] h1 { padding-block: 10px 18px; font-stretch: 150%; font-weight: 900; line-height: .96; letter-spacing: calc(-.03em + var(--d-hero-espaco)); }
.ea[data-ea-abertura="pista"] .ea-hero${ARTE} .ea-hero-arte { align-self: stretch; margin-right: 10px; padding-bottom: calc(var(--ea-pista) * .3); background: linear-gradient(90deg, transparent 51.54%, var(--d-accent-3) 51.54% 55%, transparent 55% 56.92%, var(--d-accent-2) 56.92% 72.31%, transparent 72.31%) 0 100% / 100% 60% no-repeat; }
.ea[data-ea-abertura="pista"] .ea-moldura[data-ea-slot="hero"] { overflow: visible; aspect-ratio: 780 / 1470; }
.ea[data-ea-abertura="pista"] .ea-moldura${CLIENTE}[data-ea-slot="hero"] { overflow: hidden; aspect-ratio: 4 / 3; margin-bottom: 24px; }
.ea[data-ea-abertura="pista"] .ea-hero-fala { padding-right: 0; }
.ea[data-ea-abertura="pista"] .ea-hero-texto { font-size: 17px; font-weight: 500; }
.ea[data-ea-abertura="pista"] .ea-hero-fala .ea-botao { padding-inline: 18px; }
.ea[data-ea-abertura="pista"] .ea-partes { padding-right: 0; padding-block: 26px 15vw; }
.ea[data-ea-abertura="pista"] .ea-partes li + li { margin-top: 6px; }
.ea[data-ea-abertura="pista"] .ea-partes strong { font: 700 16px/1.3 var(--d-corpo); }
.ea[data-ea-abertura="pista"] .ea-partes span { display: none; }
@media (max-width: 899px) {
  .ea[data-ea-abertura="pista"] .ea-hero${CLIENTE} { grid-template: "topo" auto "nome" auto "arte" auto "fala" auto "partes" auto / minmax(0, 1fr); }
  .ea[data-ea-abertura="pista"] .ea-hero${CLIENTE} .ea-partes { display: flex; flex-wrap: wrap; gap: 0 20px; padding-bottom: 0; }
  .ea[data-ea-abertura="pista"] .ea-hero${CLIENTE} .ea-partes li { margin: 0; }
  /* No celular a faixa faz a curva no pé da abertura e sai pela esquerda. */
  .ea[data-ea-abertura="pista"] .ea-hero${ARTE}::after { --l: calc(var(--ea-pista) - 10px); --m: calc(var(--l) * .15385); --f: calc(var(--l) * .03462); --v: calc(var(--l) * .01923); content: ""; position: absolute; left: 0; bottom: -1px; right: calc(10px + var(--l) * .27692); height: calc(var(--m) + var(--v) + var(--f)); background: linear-gradient(var(--d-accent-2), var(--d-accent-2)) 0 100% / 100% var(--m) no-repeat, linear-gradient(var(--d-accent-3), var(--d-accent-3)) 0 0 / calc(100% - var(--m) - var(--v)) var(--f) no-repeat, linear-gradient(var(--d-bg), var(--d-bg)) 0 var(--f) / calc(100% - var(--m) - var(--v)) calc(var(--v) + 1px) no-repeat; }
}
@media (min-width: 900px) {
  .ea[data-ea-arte="faixa"] { --ea-pista: min(35vw, 54svh, 520px); }
  .ea[data-ea-arte="faixa"]:where([data-ea-abertura="pista"]) .ea-secao > .ea-caixa { padding-right: calc(var(--ea-margem) + var(--ea-pista) * .56); }
  .ea[data-ea-abertura="pista"] .ea-rastro { display: block; position: absolute; right: var(--ea-margem); top: calc(var(--ea-pista) * 1.5); bottom: 0; width: var(--ea-pista); background: linear-gradient(90deg, transparent 51.54%, var(--d-accent-3) 51.54% 55%, transparent 55% 56.92%, var(--d-accent-2) 56.92% 72.31%, transparent 72.31%); }
  .ea[data-ea-abertura="pista"] .ea-hero { grid-template: "topo topo" auto "nome arte" 1fr "fala arte" auto "partes arte" auto / minmax(0, 1fr) var(--ea-pista); padding-right: var(--ea-margem); }
  .ea[data-ea-abertura="pista"] .ea-topo { padding-right: 0; }
  .ea[data-ea-abertura="pista"] :is(.ea-hero-nome, .ea-hero-fala, .ea-partes) { padding-right: 40px; }
  .ea[data-ea-abertura="pista"] .ea-hero-nome { align-self: end; }
  .ea[data-ea-abertura="pista"] h1 { padding-block: 24px 28px; }
  .ea[data-ea-abertura="pista"] .ea-hero${ARTE} .ea-hero-arte { align-self: start; margin: 0; padding: 0; background: none; }
  .ea[data-ea-abertura="pista"] .ea-moldura${CLIENTE}[data-ea-slot="hero"] { margin: 0; aspect-ratio: 4 / 5; }
  .ea[data-ea-abertura="pista"] .ea-hero-texto { font-size: 20px; }
  .ea[data-ea-abertura="pista"] .ea-hero-fala .ea-botao { padding-inline: 32px; min-height: 58px; }
  .ea[data-ea-abertura="pista"] .ea-partes { display: grid; grid-template-columns: repeat(4, auto); justify-content: start; gap: 0 36px; padding-block: 56px 40px; }
  .ea[data-ea-abertura="pista"] .ea-partes li + li { margin: 0; }
  .ea[data-ea-abertura="pista"] .ea-partes span { display: block; }
}

/* Abertura em foto, a nossa ou a do cliente: a pista encosta na borda direita. */
.ea[data-ea-arte="faixa"]:not([data-ea-imagem="arte"]) { --ea-marfim: var(--d-accent-2); --ea-filete: var(--d-accent-3); --ea-a: 42.96%; --ea-b: 48.66%; --ea-c: 51.69%; --ea-d: 57.3%; --ea-faixa: linear-gradient(90deg, transparent var(--ea-a), var(--ea-marfim) var(--ea-a) var(--ea-b), var(--ea-filete) var(--ea-b) var(--ea-c), var(--ea-marfim) var(--ea-c) var(--ea-d), transparent var(--ea-d)); }
/* A faixa sai do carro, que é foto e não muda de cor: ela também não muda. */
.ea[data-ea-arte="faixa"][data-ea-imagem="foto"] { --ea-marfim: ${CORES_DA_FAIXA.marfim}; --ea-filete: ${CORES_DA_FAIXA.filete}; }
.ea[data-ea-abertura="pista"] .ea-moldura${FOTO}[data-ea-slot="hero"] { overflow: hidden; aspect-ratio: 660 / 1402; }
/* O chão pintado: a faixa passa por baixo do carro e sai na página. */
.ea[data-ea-abertura="pista"] .ea-moldura${FOTO}[data-ea-slot="hero"]::before, .ea[data-ea-abertura="pista"] .ea-moldura${FOTO}[data-ea-slot="hero"]::after { content: ""; position: absolute; inset-inline: 0; background: var(--ea-faixa); }
.ea[data-ea-abertura="pista"] .ea-moldura${FOTO}[data-ea-slot="hero"]::before { --ea-a: 43.4%; --ea-b: 48%; --ea-c: 50.7%; --ea-d: 55.5%; top: 0; height: 2.6%; }
.ea[data-ea-abertura="pista"] .ea-moldura${FOTO}[data-ea-slot="hero"]::after { bottom: -1px; height: calc(2.15% + 1px); }
@media (max-width: 899px) {
  .ea[data-ea-arte="faixa"][data-ea-imagem="foto"] { --ea-pista: 47vw; --ea-a: 38%; --ea-b: 47.7%; --ea-c: 52.9%; --ea-d: 62.4%; }
  .ea[data-ea-abertura="pista"] .ea-moldura${FOTO}[data-ea-slot="hero"]::before { --ea-a: 38.8%; --ea-b: 46.6%; --ea-c: 51.2%; --ea-d: 59.4%; }
  .ea[data-ea-abertura="pista"] .ea-hero${FOTO} .ea-hero-arte { margin-right: 0; padding-bottom: calc(var(--ea-pista) * .244 + 18px); background: var(--ea-faixa) 0 100% / 100% 60% no-repeat; }
  .ea[data-ea-abertura="pista"] .ea-hero${FOTO} .ea-partes { padding-bottom: 16vw; }
  .ea[data-ea-abertura="pista"] .ea-hero${FOTO} .ea-hero-fala { padding-right: 14px; }
  .ea[data-ea-abertura="pista"] .ea-hero${FOTO} .ea-hero-fala .ea-botao { width: 100%; padding-inline: 10px; }
  /* A curva no pé da abertura: as três cores viram juntas e saem pela esquerda. */
  .ea[data-ea-abertura="pista"] .ea-hero${FOTO}::after { --l: calc(var(--ea-pista) * .244); content: ""; position: absolute; left: 0; bottom: -1px; right: calc(var(--ea-pista) * .376); height: var(--l); background: linear-gradient(var(--ea-filete), var(--ea-filete)) right calc(var(--l) * .389) top 0 / calc(var(--l) * .213) calc(var(--l) * .5) no-repeat, linear-gradient(var(--ea-filete), var(--ea-filete)) 0 calc(var(--l) * .398) / calc(100% - var(--l) * .389) calc(var(--l) * .213) no-repeat, var(--ea-marfim); }
}
@media (min-width: 900px) {
  .ea[data-ea-arte="faixa"]:not([data-ea-imagem="arte"]) { --ea-pista: min(43vw, 76svh, 680px); }
  .ea[data-ea-arte="faixa"]:where([data-ea-abertura="pista"]):not([data-ea-imagem="arte"]) .ea-secao:not(.ea-contato) > .ea-caixa { padding-right: calc(var(--ea-pista) * .5704 + 40px); }
  .ea[data-ea-abertura="pista"]:not([data-ea-imagem="arte"]) .ea-rastro { right: 0; top: var(--ea-pista); background: var(--ea-faixa); }
  .ea[data-ea-abertura="pista"]:not([data-ea-imagem="arte"]) .ea-hero { grid-template: "topo arte" auto "nome arte" 1fr "fala arte" auto "partes arte" auto / minmax(0, 1fr) var(--ea-pista); padding-right: 0; }
  .ea[data-ea-abertura="pista"]:not([data-ea-imagem="arte"]) .ea-topo { padding-right: 40px; }
  .ea[data-ea-abertura="pista"]:not([data-ea-imagem="arte"]) .ea-topo nav { gap: 20px; }
  .ea[data-ea-abertura="pista"] .ea-moldura${FOTO}[data-ea-slot="hero"] { aspect-ratio: 1122 / 1402; }
}
@media (min-width: 900px) and (max-width: 1239px) { .ea[data-ea-abertura="pista"]:not([data-ea-imagem="arte"]) .ea-topo nav a:not([href="#servicos"], [href="#contato"]) { display: none; } .ea[data-ea-abertura="pista"]:not([data-ea-imagem="arte"]) .ea-partes { grid-template-columns: repeat(2, auto); gap: 14px 36px; } }

/* Serviços (placas): o preço é a manchete. */
.ea[data-ea-servicos="placas"] .ea-servicos-lista { display: grid; gap: 8px; margin-top: 32px; }
.ea[data-ea-servicos="placas"] .ea-servicos-lista li { display: grid; align-content: start; gap: 5px; padding: 17px 20px 19px; background: var(--d-bg-elev); }
.ea[data-ea-servicos="placas"] .ea-preco { order: -1; font-size: 21px; line-height: 1.1; letter-spacing: -.02em; }
.ea[data-ea-servicos="placas"] .ea-preco[data-ea-numero] { font-size: clamp(31px, 3.1vw, 44px); color: var(--d-accent-texto, var(--d-accent)); }
.ea[data-ea-servicos="placas"] .ea-descricao { color: var(--d-muted); font-size: 16px; line-height: 1.45; }
@media (min-width: 640px) { .ea[data-ea-servicos="placas"] .ea-servicos-lista { grid-template-columns: 1fr 1fr; } }
@media (min-width: 900px) { .ea[data-ea-servicos="placas"] .ea-servicos-lista li { grid-template-rows: 54px auto 1fr; align-items: start; padding: 26px 28px 30px; } }

/* Resultado (tríptico): três quadros colados, por cima da faixa. */
.ea[data-ea-resultado="triptico"] .ea-fotos .ea-moldura { aspect-ratio: 3 / 4; }
.ea[data-ea-resultado="triptico"] figcaption strong { font-size: 19px; font-stretch: 115%; font-weight: 750; }
@media (max-width: 899px) { .ea[data-ea-resultado="triptico"] .ea-fotos { margin-top: 28px; gap: 24px 0; margin-inline: calc(var(--ea-margem) * -1); } .ea[data-ea-resultado="triptico"] figcaption { padding-inline: 20px 12px; } }
@media (min-width: 900px) {
  .ea[data-ea-resultado="triptico"] .ea-fotos { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); width: calc(100vw - var(--ea-margem) * 2); max-width: 1360px; margin-top: 40px; background: var(--d-bg); }
  .ea[data-ea-resultado="triptico"] figcaption { padding: 18px 24px 6px 0; }
}

/* Processo (números): a bolota da porta do carro. */
.ea[data-ea-processo="numeros"] .ea-etapas { display: grid; gap: 26px; margin-top: 32px; }
.ea[data-ea-processo="numeros"] .ea-etapas li { display: grid; grid-template-columns: 72px minmax(0, 1fr); gap: 4px 18px; align-items: start; }
.ea[data-ea-processo="numeros"] .ea-etapa-numero { grid-row: 1 / 3; display: grid; place-items: center; width: 72px; aspect-ratio: 1; border-radius: 50%; background: var(--d-bg-elev); color: var(--d-text); font: 900 34px/1 var(--d-display); font-stretch: 120%; }
.ea[data-ea-processo="numeros"] .ea-etapas h3 { align-self: end; }
.ea[data-ea-processo="numeros"] .ea-etapas p { color: var(--d-muted); font-size: 16px; line-height: 1.45; }
@media (min-width: 900px) {
  .ea[data-ea-processo="numeros"] .ea-etapas { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px; margin-top: 44px; }
  .ea[data-ea-processo="numeros"] .ea-etapas li { display: block; }
  .ea[data-ea-processo="numeros"] .ea-etapa-numero { width: 116px; margin-bottom: 22px; font-size: 58px; }
  .ea[data-ea-processo="numeros"] .ea-etapas p { margin-top: 8px; }
}

.ea[data-ea-duvidas="blocos"] .ea-duvidas-lista { margin-top: 28px; border-bottom: 3px solid var(--d-border); }
.ea[data-ea-duvidas="blocos"] .ea-duvida { border-top: 3px solid var(--d-border); }
.ea[data-ea-duvidas="blocos"] .ea-duvida summary { min-height: 68px; padding-block: 14px; }
.ea[data-ea-duvidas="blocos"] .ea-duvida-sinal { transform: scale(1.3); }

/* Contato (campo): a faixa termina num campo de cor chapada. */
.ea[data-ea-contato="campo"] .ea-contato { z-index: 1; background: var(--d-accent); color: var(--d-accent-ink); }
.ea[data-ea-contato="campo"] .ea-contato h2 { font-size: clamp(38px, 7.4vw, 112px); line-height: .94; letter-spacing: -.03em; }
.ea[data-ea-contato="campo"] .ea-contato :is(.ea-lide, .ea-dados dt) { color: inherit; opacity: .86; }
.ea[data-ea-contato="campo"] .ea-contato .ea-lide { font-size: 19px; }
.ea[data-ea-contato="campo"] .ea-contato .ea-botao { margin-top: 28px; background: var(--d-accent-ink); border-color: var(--d-accent-ink); color: var(--d-accent); }
.ea[data-ea-contato="campo"] .ea-contato .ea-botao:hover { background: transparent; color: var(--d-accent-ink); }
.ea[data-ea-contato="campo"] .ea-contato .ea-dados { margin-top: 48px; }
@media (min-width: 900px) { .ea[data-ea-contato="campo"] .ea-contato > .ea-caixa { padding-right: var(--ea-margem); } .ea[data-ea-contato="campo"] .ea-contato .ea-dados { grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); margin-top: 72px; } }
.ea[data-ea-contato="campo"] :is(.ea-contato, .ea-contato ~ *) a:focus-visible { outline-color: var(--d-accent-ink); }
.ea[data-ea-contato="campo"] .ea-rodape { position: relative; z-index: 1; background: var(--d-accent); color: var(--d-accent-ink); }
.ea[data-ea-contato="campo"] .ea-rodape-nome { color: inherit; }
`;

/* ─────────────────────────── GOTA: desenha com matéria ─────────────────────────── */
const GOTA = `
.ea[data-ea-arte="gota"] { --ea-teto: clamp(64px, 10vw, 168px); }
.ea[data-ea-arte="gota"] :is(h1, h2, h3, .ea-preco, figcaption strong, .ea-hero-apoio) { font-weight: 300; }
.ea[data-ea-arte="gota"] h2 { font-size: clamp(36px, 4.7vw, 70px); line-height: 1.04; letter-spacing: -.025em; }
.ea[data-ea-arte="gota"] h3 { font-size: clamp(25px, 2.3vw, 33px); line-height: 1.15; letter-spacing: -.012em; }
.ea[data-ea-arte="gota"] .ea-botao { border-radius: 999px; }

.ea[data-ea-abertura="lente"] .ea-hero { grid-template: "topo" auto "arte" auto "nome" auto "fala" auto "partes" auto / minmax(0, 1fr); }
.ea[data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"] { height: min(96vw, 52svh); border-radius: 0 0 50% 50% / 0 0 15% 15%; }
.ea[data-ea-abertura="lente"] h1 { padding-block: 32px 18px; line-height: .96; letter-spacing: calc(-.035em + var(--d-hero-espaco)); }
.ea[data-ea-abertura="lente"] .ea-hero-texto { color: var(--d-muted); }
.ea[data-ea-abertura="lente"] .ea-partes { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 20px; padding-top: 36px; }
.ea[data-ea-abertura="lente"] .ea-partes strong { font: 400 21px/1.25 var(--d-display); }
@media (min-width: 900px) {
  .ea[data-ea-abertura="lente"] .ea-hero { grid-template: "topo arte" auto "nome arte" 1fr "fala arte" auto "partes arte" auto / minmax(0, 1.06fr) minmax(0, 1fr); min-height: min(100svh, 1160px); }
  .ea[data-ea-abertura="lente"] .ea-topo { padding-right: 40px; }
  .ea[data-ea-abertura="lente"] .ea-topo nav { gap: 20px; }
  .ea[data-ea-abertura="lente"] .ea-hero-arte { position: relative; }
  .ea[data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"] { position: absolute; inset: 0; height: auto; border-radius: 34vw 0 0 34vw / 50% 0 0 50%; }
  .ea[data-ea-abertura="lente"] .ea-hero-nome { align-self: end; padding-right: 7%; }
  .ea[data-ea-abertura="lente"] :is(.ea-hero-fala, .ea-partes) { padding-right: 0; }
  .ea[data-ea-abertura="lente"] .ea-partes { grid-template-columns: repeat(4, auto); justify-content: start; gap: 24px; padding-block: 60px 44px; }
}
@media (min-width: 900px) and (max-width: 1239px) { .ea[data-ea-abertura="lente"] .ea-topo nav a:not([href="#servicos"], [href="#contato"]) { display: none; } .ea[data-ea-abertura="lente"] .ea-partes { grid-template-columns: repeat(2, auto); gap: 18px 40px; } }

/* Processo (camadas): cada etapa é uma película a mais sobre a anterior. */
.ea[data-ea-processo="camadas"] .ea-etapas { margin-top: 40px; }
.ea[data-ea-processo="camadas"] .ea-etapas li { position: relative; display: grid; gap: 8px; margin-left: calc(var(--ea-i) * 14px); padding: 26px 24px 54px; border-radius: 30px 30px 0 30px; background: color-mix(in srgb, var(--d-accent-3) calc(16% + var(--ea-i) * 13%), var(--d-bg)); }
.ea[data-ea-processo="camadas"] .ea-etapas li + li { margin-top: -30px; }
.ea[data-ea-processo="camadas"] .ea-etapas li:last-child { padding-bottom: 32px; border-radius: 30px; }
.ea[data-ea-processo="camadas"] .ea-etapa-numero { display: none; }
.ea[data-ea-processo="camadas"] .ea-etapas p { max-width: 48ch; }
@media (min-width: 900px) {
  .ea[data-ea-processo="camadas"] .ea-processo .ea-caixa { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.55fr); gap: 72px; align-items: center; }
  .ea[data-ea-processo="camadas"] .ea-etapas { margin: 0; }
  .ea[data-ea-processo="camadas"] .ea-etapas li { grid-template-columns: 170px minmax(0, 1fr); align-items: baseline; gap: 28px; margin-left: calc(var(--ea-i) * 34px); padding: 34px 40px 66px; border-radius: 40px 40px 0 40px; }
  .ea[data-ea-processo="camadas"] .ea-etapas li:last-child { padding-bottom: 40px; border-radius: 40px; }
}

/* Serviços (carta): tudo no eixo, como carta de tratamentos. */
.ea[data-ea-servicos="carta"] .ea-servicos { background: var(--d-bg-alt); }
.ea[data-ea-servicos="carta"] .ea-servicos .ea-cabeca { justify-items: center; text-align: center; }
.ea[data-ea-servicos="carta"] .ea-servicos-lista { display: grid; gap: 32px 72px; max-width: 1000px; margin: 44px auto 0; }
.ea[data-ea-servicos="carta"] .ea-servicos-lista li { text-align: center; }
.ea[data-ea-servicos="carta"] .ea-descricao { max-width: 38ch; margin: 8px auto 0; color: var(--d-muted); }
.ea[data-ea-servicos="carta"] .ea-preco { margin-top: 10px; font-size: 23px; line-height: 1.2; color: var(--d-accent-texto, var(--d-accent)); }
@media (min-width: 760px) { .ea[data-ea-servicos="carta"] .ea-servicos-lista { grid-template-columns: 1fr 1fr; gap: 60px 72px; } }

/* Resultado (gotas): três círculos de tamanhos diferentes. */
.ea[data-ea-resultado="gotas"] .ea-fotos .ea-moldura { aspect-ratio: 1; border-radius: 50%; }
.ea[data-ea-resultado="gotas"] figcaption { justify-items: center; text-align: center; padding-top: 20px; }
.ea[data-ea-resultado="gotas"] figcaption strong { font-size: 25px; }
.ea[data-ea-resultado="gotas"] .ea-resultado .ea-cabeca { justify-items: center; text-align: center; }
@media (max-width: 899px) { .ea[data-ea-resultado="gotas"] .ea-fotos { margin-top: 36px; gap: 36px 18px; } .ea[data-ea-resultado="gotas"] figure:first-child .ea-moldura { width: 88%; margin-inline: auto; } }
@media (min-width: 900px) {
  .ea[data-ea-resultado="gotas"] .ea-resultado .ea-cabeca { margin-bottom: 56px; }
  .ea[data-ea-resultado="gotas"] .ea-fotos { display: grid; grid-template-columns: minmax(0, 1.75fr) minmax(0, 1.18fr) minmax(0, 1fr); gap: 5%; align-items: center; }
}

.ea[data-ea-duvidas="central"] .ea-duvidas .ea-caixa { max-width: calc(820px + var(--ea-margem) * 2); margin-inline: auto; padding-inline: max(20px, min(var(--ea-margem), 40px)); }
.ea[data-ea-duvidas="central"] .ea-duvidas .ea-cabeca { justify-items: center; text-align: center; }
.ea[data-ea-duvidas="central"] .ea-duvidas-lista { margin-top: 36px; }
.ea[data-ea-duvidas="central"] .ea-duvida { border-bottom: 1px solid var(--d-border); }
.ea[data-ea-duvidas="central"] .ea-duvida summary { min-height: 72px; }
.ea[data-ea-duvidas="central"] .ea-duvida h3 { font-size: 23px; }
.ea[data-ea-duvidas="central"] .ea-duvida-sinal::before, .ea[data-ea-duvidas="central"] .ea-duvida-sinal::after { height: 1px; }

.ea[data-ea-contato="convite"] .ea-contato { background: var(--d-bg-elev); border-radius: 50% 50% 0 0 / 60px 60px 0 0; text-align: center; }
.ea[data-ea-contato="convite"] .ea-contato .ea-cabeca { justify-items: center; }
.ea[data-ea-contato="convite"] .ea-contato h2 { max-width: 15ch; font-size: clamp(42px, 6vw, 92px); }
.ea[data-ea-contato="convite"] .ea-contato .ea-botao { margin-top: 28px; }
.ea[data-ea-contato="convite"] .ea-dados { margin-top: 56px; }
@media (min-width: 900px) { .ea[data-ea-contato="convite"] .ea-dados { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); } }
.ea[data-ea-contato="convite"] .ea-rodape { background: var(--d-bg-elev); }
`;

export const AUTOMOTIVA_COMPOSICAO_CSS = BASE + FAROL + PRANCHA + FAIXA + GOTA;
