/**
 * Aberturas que nenhuma personalidade tem de origem: nasceram para a
 * composição. Só entram na página com composição, e a foto entra em moldura
 * (ela não foi fundida no fundo destas duas).
 *
 * bloco:    nome, texto e botão num bloco da cor do site, e a foto embaixo;
 * vertical: o nome sobe a lateral da foto, como adesivo de para-choque a teto.
 */
const bloco = '.ea[data-cp][data-ea-abertura="bloco"]';
const vertical = '.ea[data-cp][data-ea-abertura="vertical"]';

export const AUTOMOTIVA_ABERTURAS_CSS = `
.ea[data-cp]:is([data-ea-abertura="bloco"], [data-ea-abertura="vertical"]) h1 { line-height: .94; letter-spacing: calc(-.035em + var(--d-hero-espaco)); }
.ea[data-cp]:is([data-ea-abertura="bloco"], [data-ea-abertura="vertical"]) .ea-partes { display: grid; grid-template-columns: 1fr 1fr; gap: 18px 20px; padding-top: 28px; }

${bloco} .ea-hero { --cp-tinta: var(--d-accent-ink); grid-template: "topo" auto "nome" auto "fala" auto "arte" auto "partes" auto / minmax(0, 1fr); }
${bloco} .ea-hero :is(.ea-topo, .ea-hero-nome, .ea-hero-fala) { background: var(--d-accent); color: var(--d-accent-ink); }
${bloco} .ea-topo-lugar span + span { color: inherit; }
${bloco} .ea-hero-nome { padding-block: 26px 18px; }
${bloco} h1 { --ea-teto: clamp(64px, 18vw, 150px); }
${bloco} .ea-hero-fala { padding-bottom: 32px; }
${bloco}:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .ea-hero-fala .ea-botao { background: var(--d-accent-ink); color: var(--d-accent); border-color: var(--d-accent-ink); }
${bloco}:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .ea-hero-fala .ea-botao:hover { background: transparent; color: var(--d-accent-ink); }
${bloco} .ea-hero :is(a, summary):focus-visible { outline-color: var(--d-accent-ink); }
${bloco} .ea-moldura[data-ea-slot="hero"] { width: 100%; height: clamp(200px, 32svh, 340px); }

${vertical} .ea-hero { grid-template: "topo topo" auto "nome arte" auto "fala fala" auto "partes partes" auto / auto minmax(0, 1fr); --cp-alto: clamp(270px, 46svh, 460px); }
${vertical} .ea-hero-nome { container-type: normal; display: flex; align-items: flex-end; padding: 0 8px 0 max(10px, var(--ea-margem) - 12px); }
${vertical} h1 { writing-mode: vertical-rl; transform: rotate(180deg); max-height: none; white-space: nowrap; text-align: left; line-height: 1; font-size: calc(min(116px, var(--cp-alto) / var(--ea-palavra)) * min(1, var(--d-hero-escala))); }
${vertical} .ea-moldura[data-ea-slot="hero"] { width: 100%; height: var(--cp-alto); }
${vertical} .ea-hero-fala { padding-top: 22px; }

@media (max-width: 899px) { .ea[data-cp][data-cp-nome="longo"][data-ea-abertura="bloco"] h1 { --ea-teto: 60px; } }
@media (min-width: 900px) {
  ${bloco} .ea-hero { grid-template: "topo arte" auto "nome arte" 1fr "fala arte" auto "partes partes" auto / minmax(0, 1.05fr) minmax(0, 1fr); min-height: min(100svh, 1000px); }
  ${bloco} .ea-topo { padding-right: 32px; }
  ${bloco} .ea-topo nav { gap: 20px; }
  ${bloco} .ea-hero-nome { display: grid; align-items: end; padding-right: 32px; }
  ${bloco} .ea-hero-fala { padding: 0 32px 44px var(--ea-margem); }
  ${bloco} .ea-moldura[data-ea-slot="hero"] { height: 100%; }
  .ea[data-cp]:is([data-ea-abertura="bloco"], [data-ea-abertura="vertical"]) .ea-partes { grid-template-columns: repeat(4, 1fr); padding-block: 32px 40px; }
  ${vertical} .ea-hero { --cp-alto: min(100svh - 330px, 640px); grid-template: "nome topo" auto "nome arte" auto "nome fala" auto "partes partes" auto / auto minmax(0, 1fr); }
  ${vertical} .ea-topo { padding-left: 8px; }
  ${vertical} .ea-hero-nome { align-items: flex-end; padding: 28px 24px 0 var(--ea-margem); }
  ${vertical} h1 { font-size: calc(min(230px, (var(--cp-alto) + 190px) / var(--ea-palavra)) * min(1, var(--d-hero-escala))); }
  ${vertical} .ea-hero-arte { padding-right: var(--ea-margem); }
  ${vertical} .ea-hero-fala { display: flex; align-items: center; justify-content: space-between; gap: 32px; padding-left: 8px; }
  ${vertical} .ea-hero-fala .ea-botao { flex: none; margin-top: 0; }
}

/* Moldura e canto: a foto solta da borda quando ganha fio ou canto. */
.ea[data-cp]:not([data-cp-canto="reto"])[data-ea-abertura="vertical"] .ea-moldura[data-ea-slot="hero"] { border-radius: var(--cp-raio) 0 0 var(--cp-raio); }
.ea[data-cp][data-cp-moldura="fio"]:is([data-ea-abertura="bloco"], [data-ea-abertura="vertical"]) .ea-hero-arte { padding: 16px 28px 14px 16px; }
${vertical}[data-cp-moldura="fio"] .ea-hero-arte { padding: 0 28px 14px 4px; }
${vertical}[data-cp-moldura="fio"] .ea-moldura[data-ea-slot="hero"]:not(#x) { height: calc(var(--cp-alto) - 14px); }
@media (min-width: 900px) { ${vertical}:not([data-cp-canto="reto"]) .ea-moldura[data-ea-slot="hero"] { border-radius: var(--cp-raio); } ${vertical}[data-cp-moldura="fio"] .ea-hero-arte { padding-right: calc(var(--ea-margem) + 14px); } }
`;
