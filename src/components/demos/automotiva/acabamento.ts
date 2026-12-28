import { AUTOMOTIVA_ABERTURAS_CSS } from "./aberturas";

/**
 * O acabamento da `automotiva-reflexo` (ver ./formatos.ts) e o que um formato
 * precisa para sair da personalidade que o desenhou. A matéria é lataria:
 * chapa, adesivo, filete pintado. Só entra na página com composição (`data-cp`);
 * a demo sem ela não passa por nenhuma destas regras.
 */

/** Formatos em quadro: fio colado em fio, como a folha da Prancha. */
const QUADROS = {
  servicos: ["tabela", ".ea-servicos-lista"],
  resultado: ["pranchas", ".ea-fotos"],
  processo: ["quadro", ".ea-etapas"],
  duvidas: ["aberta", ".ea-duvidas-lista"],
  contato: ["carimbo", ".ea-dados"],
} as const;

const emQuadro = Object.entries(QUADROS)
  .map(([secao, [formato, lista]]) => {
    const raiz = `.ea[data-cp][data-ea-${secao}="${formato}"]`;
    return `
:where(${raiz} .ea-${secao} .ea-caixa > *) { border: var(--ea-fio); }
:where(${raiz} .ea-${secao}) .ea-cabeca { align-content: start; padding: 24px 20px; }
@media (min-width: 900px) { :where(${raiz} .ea-${secao}) .ea-cabeca { padding: 28px; } }
/* Com canto, o quadro vira cartão: o título sai da caixa e só a lista tem borda. */
${raiz}:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ea-${secao} ${lista} { border: var(--ea-fio); border-radius: var(--cp-raio); overflow: hidden; }
${secao === "contato" ? "" : `${raiz}:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ea-${secao} .ea-cabeca { border: 0; padding: 0 0 24px; }
@media (min-width: 900px) { ${raiz}:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ea-${secao} .ea-cabeca { padding: 8px 32px 28px 0; } }`}`;
  })
  .join("");

export const AUTOMOTIVA_ACABAMENTO_CSS = `${AUTOMOTIVA_ABERTURAS_CSS}
/* Texto suave sobre bloco de cor: mais perto da cor do texto, ou some com certas cores de site. */
.ea[data-cp] { --cp-suave: color-mix(in srgb, var(--d-muted) 40%, var(--d-text)); }
.ea[data-cp] :is(.ea-processo, .ea-contato) { --d-muted: var(--cp-suave); }
/* Com a cor do site vermelha ou azul-marinho, a letra clareada caía a 4,0 sobre a cor. */
.ea[data-cp][data-ea-processo="camadas"] .ea-etapas { --d-muted: var(--d-text); }
.ea[data-cp][data-ea-contato="campo"] .ea-contato :is(.ea-lide, .ea-dados dt) { opacity: 1; }
.ea[data-cp]:not([data-ea-arte="prancha"]) { --ea-fio: 1px solid color-mix(in srgb, var(--d-text) 34%, var(--d-bg)); }
.ea[data-cp] { --cp-raio: 0px; --cp-raio-botao: var(--d-radius); --ea-col-preco: 130px; }
.ea[data-cp][data-ea-arte="farol"] { --ea-col-preco: 178px; }
.ea[data-cp][data-ea-arte="faixa"] { --ea-col-preco: 206px; }
/* A letra é da personalidade, qualquer que seja a abertura (a conta da largura do nome depende disso). */
.ea[data-cp]:is([data-ea-arte="farol"], [data-ea-arte="prancha"]) h1 { font-weight: 600; }
.ea[data-cp][data-ea-arte="faixa"] h1 { font-weight: 850; font-stretch: 140%; }
.ea[data-cp][data-ea-arte="gota"] h1 { font-weight: 300; }
.ea[data-cp] .ea-topo nav a { padding-block: 11px; min-width: 44px; }
.ea[data-cp] .ea-dados a { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; margin-block: -10px; }
.ea[data-cp] .ea-preco:not([data-ea-numero]) { white-space: normal; text-wrap: balance; }
.ea[data-cp][data-ea-arte="faixa"]:is([data-ea-servicos="tabela"], [data-ea-servicos="lista"]) .ea-preco { font-size: 18px; }
/* A faixa pintada só existe com o carro que a pinta. */
.ea[data-cp]:not([data-ea-arte="faixa"]) .ea-rastro { display: none; }
.ea[data-cp][data-ea-abertura="pista"] .ea-partes span { display: block; }
.ea[data-cp] .ea-cabeca { align-content: start; }

/* Foto de uma personalidade na abertura de outra: entra em moldura, no recorte que mostra o carro. */
.ea[data-cp][data-ea-arte="prancha"] .ea-moldura[data-ea-foto][data-ea-slot="hero"] img:not([data-ap-foto]) { object-position: 6% 50%; }
.ea[data-cp][data-ea-arte="prancha"][data-ea-abertura="palco"] .ea-moldura[data-ea-foto][data-ea-slot="hero"]:not([data-ea-cliente]) { aspect-ratio: 2 / 1; -webkit-mask-image: none; mask-image: none; }
.ea[data-cp][data-ea-arte="faixa"] .ea-moldura[data-ea-foto][data-ea-slot="hero"]:not([data-ea-cliente]) img { object-position: 50% 62%; }
.ea[data-cp][data-ea-arte="faixa"][data-ea-abertura="palco"] .ea-moldura[data-ea-foto][data-ea-slot="hero"]:not([data-ea-cliente]) { -webkit-mask-image: none; mask-image: none; }
@media (max-width: 899px) {
  /* A foto emoldurada cede altura em tela baixa: o botão cabe acima do WhatsApp. */
  .ea[data-cp]:is([data-ea-abertura="palco"], [data-ea-abertura="prancheta"], [data-ea-abertura="pista"]) .ea-moldura[data-ea-foto][data-ea-slot="hero"] { aspect-ratio: auto; height: clamp(170px, 26svh, 300px); }
  .ea[data-cp][data-ea-abertura="palco"] .ea-moldura[data-ea-foto][data-ea-slot="hero"] { margin-block: 16px 20px; }
  .ea[data-cp][data-ea-abertura="prancheta"] .ea-hero-nome { padding-block: 18px 16px; }
  .ea[data-cp][data-ea-abertura="prancheta"] .ea-hero-fala { padding-block: 18px 22px; }
  .ea[data-cp] .ea-hero-fala .ea-botao { margin-top: 18px; }
  .ea[data-cp]:not([data-ea-arte="prancha"])[data-ea-servicos="tabela"] .ea-preco { font-size: 18px; line-height: 1.3; }
  .ea[data-cp] .ea-fotos { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .ea[data-cp][data-ea-arte="faixa"] .ea-cabeca h2 { font-size: clamp(22px, 6.6vw, 30px); }
  .ea[data-cp][data-ea-arte="faixa"] .ea-fotos figcaption strong { font-size: 17px; }
  .ea[data-cp-moldura="fio"][data-ea-abertura] .ea-moldura[data-ea-foto][data-ea-slot="hero"] { height: clamp(150px, 22svh, 260px); }
  .ea[data-cp-moldura="fio"][data-ea-abertura="prancheta"] .ea-moldura[data-ea-foto][data-ea-slot="hero"] { height: clamp(140px, 19svh, 240px); }
  .ea[data-cp]:not([data-ea-arte="faixa"])[data-ea-abertura="pista"] .ea-hero { padding-bottom: 28px; }
  .ea[data-cp]:is([data-ea-abertura="lente"], [data-ea-abertura="vertical"], [data-ea-abertura="bloco"]) .ea-hero { padding-bottom: 30px; }
  .ea[data-cp][data-ea-abertura="pista"] .ea-hero[data-ea-foto] .ea-partes { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; padding-right: var(--ea-margem); }
  .ea[data-cp][data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"] { height: min(84vw, 36svh); }
  .ea[data-cp][data-ea-abertura="lente"] h1 { padding-block: 22px 12px; }
  .ea[data-cp-nome="longo"][data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"] { height: min(84vw, 29svh); }
  .ea[data-cp-nome="longo"][data-ea-abertura="palco"] .ea-moldura[data-ea-base="foto"]:not(:has([data-ap-foto]))[data-ea-slot="hero"] { width: 128vw; }
  .ea[data-cp-nome="longo"][data-ea-abertura="palco"] .ea-moldura[data-ea-foto][data-ea-slot="hero"] { height: clamp(150px, 21svh, 260px); margin-block: 10px 14px; }
}
@media (max-width: 520px) {
  .ea[data-cp][data-ea-arte="faixa"]:is([data-ea-servicos="lista"], [data-ea-servicos="tabela"]) .ea-servicos-lista li { grid-template-columns: minmax(0, 1fr); }
  .ea[data-cp][data-ea-arte="faixa"]:is([data-ea-servicos="lista"], [data-ea-servicos="tabela"]) .ea-servicos-lista li > :is(.ea-preco, .ea-descricao) { grid-area: auto; }
  .ea[data-cp][data-ea-arte="faixa"]:is([data-ea-servicos="lista"], [data-ea-servicos="tabela"]) .ea-preco { color: var(--d-accent-texto, var(--d-accent)); }
}
@media (min-width: 900px) {
  .ea[data-cp][data-ea-abertura="pista"]:not([data-ea-arte="faixa"]) { --ea-pista: min(40vw, 74svh, 640px); }
  .ea[data-cp][data-ea-abertura="palco"] .ea-moldura[data-ea-foto][data-ea-slot="hero"] { aspect-ratio: auto; }
  .ea[data-cp][data-ea-servicos="tabela"] .ea-servicos-lista li { grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr) var(--ea-col-preco); }
  /* A letra larga da Faixa não divide a linha com o título. */
  .ea[data-cp][data-ea-arte="faixa"][data-ea-servicos="tabela"] .ea-servicos .ea-caixa, .ea[data-cp][data-ea-arte="faixa"][data-ea-duvidas="aberta"] .ea-duvidas .ea-caixa { grid-template-columns: minmax(0, 1fr); }
  .ea[data-cp][data-ea-arte="faixa"][data-ea-duvidas="lateral"] .ea-duvidas .ea-cabeca h2 { font-size: 28px; }
  .ea[data-cp][data-ea-arte="faixa"][data-ea-processo="camadas"] .ea-processo .ea-caixa { grid-template-columns: minmax(0, 1fr); gap: 32px; }
  .ea[data-cp][data-ea-arte="faixa"][data-ea-processo="camadas"] .ea-etapas li { grid-template-columns: 230px minmax(0, 1fr); }
  .ea[data-cp][data-ea-arte="faixa"] h3 { font-size: 19px; }
  .ea[data-cp][data-ea-arte="faixa"][data-ea-processo="quadro"] .ea-etapas li { padding-inline: 18px; }
  .ea[data-cp][data-ea-arte="faixa"][data-ea-processo="quadro"] .ea-etapas h3 { font-size: 17px; }
}
${emQuadro}
.ea[data-cp][data-ea-contato="carimbo"]:is([data-ea-arte="farol"], [data-ea-arte="faixa"]) .ea-contato h2 { font-size: clamp(32px, 4.4vw, 62px); line-height: 1.02; }
.ea[data-cp][data-ea-contato="carimbo"] .ea-contato { padding-bottom: var(--d-sec-y); }
.ea[data-cp]:not([data-ea-arte="prancha"])[data-ea-contato="carimbo"] .ea-dados dd { font: inherit; font-weight: 600; font-size: 19px; }
/* Nas duas escuras o quadro é claro e a cor da casa some nele. */
.ea[data-cp]:is([data-ea-arte="farol"], [data-ea-arte="gota"])[data-ea-contato="carimbo"] .ea-contato .ea-botao { border-color: var(--d-bloco-botao, var(--d-bg)); background: var(--d-bloco-botao, var(--d-bg)); color: var(--d-bloco-botao-ink, var(--d-text)); }
/* Cada camada clareia menos: o texto mantém 4,5 também na última. */
.ea[data-cp]:is([data-ea-arte="farol"], [data-ea-arte="faixa"])[data-ea-processo="camadas"] .ea-etapas li { background: color-mix(in srgb, var(--d-accent-3) calc(14% + var(--ea-i) * 7%), var(--d-bg)); }
/* Na faixa o fundo é a cor do site: a camada se afasta da cor da letra (clara sob letra escura, escura sob
   letra clara), e nenhuma cor de site derruba o contraste. */
@supports (color: oklch(from red l c h)) {
  .ea[data-cp][data-ea-arte="faixa"][data-ea-processo="camadas"] .ea-etapas li { background: color-mix(in srgb, oklch(from var(--d-text) clamp(0, (0.6 - l) * 1000, 1) 0 0) calc(14% + var(--ea-i) * 7%), var(--d-bg)); }
}

/* ── Canto ── */
.ea[data-cp-canto="reto"] { --cp-raio-botao: 0px; }
.ea[data-cp-canto="suave"] { --cp-raio: 16px; --cp-raio-botao: 12px; }
.ea[data-cp-canto="redondo"] { --cp-raio: 34px; --cp-raio-botao: 999px; }
.ea[data-cp-canto] .ea-botao { border-radius: var(--cp-raio-botao); }
.ea[data-cp-canto]:not([data-ea-resultado="gotas"], [data-ea-resultado="pranchas"]) .ea-fotos .ea-moldura { border-radius: var(--cp-raio); }
.ea[data-cp-canto]:is([data-ea-abertura="palco"], [data-ea-abertura="pista"]) .ea-hero-arte .ea-moldura[data-ea-foto] { border-radius: var(--cp-raio); }
.ea[data-cp-canto="reto"][data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"] { border-radius: 0; }
.ea[data-cp-canto="suave"][data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"] { border-radius: 0 0 0 72px; }
.ea[data-cp-canto]:not([data-cp-canto="reto"])[data-ea-abertura="prancheta"] .ea-hero[data-ea-foto] { border-radius: var(--cp-raio); overflow: hidden; }
.ea[data-cp-canto][data-ea-servicos="placas"] .ea-servicos-lista li { border-radius: min(var(--cp-raio), 26px); }
.ea[data-cp-canto="reto"][data-ea-processo="numeros"] .ea-etapa-numero { border-radius: 0; }
.ea[data-cp-canto="suave"][data-ea-processo="numeros"] .ea-etapa-numero { border-radius: 22%; }
.ea[data-cp-canto]:not([data-cp-canto="redondo"])[data-ea-processo="camadas"] .ea-etapas li { border-radius: var(--cp-raio) var(--cp-raio) 0 var(--cp-raio); }
.ea[data-cp-canto]:not([data-cp-canto="redondo"])[data-ea-processo="camadas"] .ea-etapas li:last-child { border-radius: var(--cp-raio); }
.ea[data-cp-canto="reto"][data-ea-contato="convite"] .ea-contato { border-radius: 0; }
.ea[data-cp-canto="suave"][data-ea-contato="convite"] .ea-contato { border-radius: 40px 40px 0 0; }
.ea[data-cp-canto][data-ea-contato="carimbo"]:not([data-cp-canto="reto"]) .ea-contato-chamada { border-radius: var(--cp-raio); overflow: hidden; }
@media (min-width: 900px) { .ea[data-cp-canto][data-ea-contato="carimbo"]:not([data-cp-canto="reto"]) .ea-contato .ea-caixa { gap: 16px; } }
@media (max-width: 899px) { .ea[data-cp-canto][data-ea-contato="carimbo"]:not([data-cp-canto="reto"]) .ea-dados { margin-top: 12px; } }

/* ── Divisória ── */
.ea[data-cp-divisoria="fio"] [data-cp-eixo]:not([data-d-secao="hero"])::before { content: ""; display: block; height: 2px; margin-inline: var(--ea-margem); background: var(--d-text); }
.ea[data-cp-divisoria="traco"] [data-cp-eixo]:not([data-d-secao="hero"])::before { content: ""; display: block; width: 110px; height: 10px; margin-inline: var(--ea-margem); background: var(--d-accent); }
.ea[data-cp-divisoria="traco"] [data-cp-eixo="centro"]:not([data-d-secao="hero"])::before { margin-inline: auto; }
.ea[data-cp-divisoria] :is([data-cp-fundo="cor"], [data-cp-fundo="alto"])::before, .ea[data-cp-divisoria] :is([data-cp-fundo="cor"], [data-cp-fundo="alto"]) + [data-cp-eixo]::before { display: none !important; }
.ea[data-cp-divisoria="faixa"] { --cp-tom: color-mix(in srgb, var(--d-bg) 87%, var(--d-accent-3)); }
.ea[data-cp-divisoria="faixa"][data-ea-arte="faixa"] { --cp-tom: var(--d-bg-alt); }
.ea[data-cp-divisoria="faixa"][data-ea-arte="prancha"] { --cp-tom: color-mix(in srgb, var(--d-bg) 82%, var(--d-accent-3)); }
.ea[data-cp-divisoria="faixa"][data-ea-arte="gota"] { --cp-tom: color-mix(in srgb, var(--d-bg) 72%, var(--d-accent-3)); }
.ea[data-cp-divisoria="faixa"] [data-cp-faixa] .ea-secao { background: var(--cp-tom); }

/* ── Rótulo: o jeito do título de cada seção ── */
.ea[data-cp-rotulo] main { counter-reset: ea-secao; }
.ea[data-cp-rotulo] .ea-secao { counter-increment: ea-secao; }
.ea[data-cp-rotulo="numerado"] .ea-cabeca h2 { display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; gap: .42em; }
.ea[data-cp-rotulo="numerado"] .ea-cabeca h2::before { content: counter(ea-secao) / ""; font-size: 1.7em; line-height: .8; color: var(--d-accent-texto, var(--d-accent)); }
.ea[data-cp-rotulo="numerado"][data-ea-arte="faixa"] .ea-cabeca h2::before { font-size: 1.3em; }
.ea[data-cp-rotulo="numerado"] [data-cp-eixo="centro"] .ea-cabeca h2 { grid-template-columns: minmax(0, 1fr); justify-items: center; gap: .3em; }
/* Título em coluna estreita, ao lado da lista: o número vai em cima. */
@media (min-width: 900px) { .ea[data-cp-rotulo="numerado"]:is([data-ea-servicos="tabela"]) .ea-servicos .ea-cabeca h2, .ea[data-cp-rotulo="numerado"]:is([data-ea-duvidas="aberta"], [data-ea-duvidas="lateral"]) .ea-duvidas .ea-cabeca h2 { grid-template-columns: minmax(0, 1fr); gap: .5em; } }
.ea[data-cp-rotulo="numerado"] .ea-contato h2::before { font-size: 1em; }
.ea[data-cp-rotulo="numerado"]:is([data-ea-contato="campo"], [data-ea-contato="carimbo"]) .ea-contato h2::before { color: inherit; }
.ea[data-cp-rotulo="capsula"] .ea-cabeca h2 { width: fit-content; padding: .42em .95em .46em; border-radius: var(--cp-raio-botao); background: var(--d-accent); color: var(--d-accent-ink); font-size: clamp(21px, 2.1vw, 28px); line-height: 1.15; letter-spacing: 0; }
.ea[data-cp-rotulo="capsula"][data-ea-arte="faixa"] .ea-cabeca h2 { font-size: clamp(18px, 1.8vw, 24px); }
.ea[data-cp-rotulo="capsula"] .ea-contato .ea-lide { max-width: 24ch; font-family: var(--d-display); font-size: clamp(25px, 3.2vw, 44px); line-height: 1.16; color: inherit; opacity: 1; }
.ea[data-cp-rotulo="capsula"][data-ea-arte="faixa"] .ea-contato .ea-lide { font-size: clamp(21px, 2.4vw, 32px); }
.ea[data-cp-rotulo="capsula"][data-ea-contato="campo"] .ea-contato h2 { background: var(--d-accent-ink); color: var(--d-accent); }
.ea[data-cp-rotulo="italico"] :is(h1, h2, h3, .ea-hero-apoio, .ea-fotos figcaption strong, .ea-partes strong) { font-style: oblique 14deg; }
.ea[data-cp-rotulo="italico"][data-ea-arte="gota"] :is(h1, h2, h3, .ea-hero-apoio, .ea-fotos figcaption strong, .ea-partes strong) { font-family: var(--font-ea-italico), var(--d-display); font-style: italic; }
.ea[data-cp-rotulo="traco"] .ea-cabeca h2 { padding-left: .55em; border-left: .26em solid var(--d-accent); }
.ea[data-cp-rotulo="traco"] [data-cp-eixo="centro"] .ea-cabeca h2 { padding: .5em 0 0; border: 0; border-top: .2em solid var(--d-accent); }
.ea[data-cp-rotulo="traco"]:is([data-ea-contato="campo"], [data-ea-contato="carimbo"]) .ea-contato h2 { border-color: currentColor; }

/* ── Botão ── */
.ea[data-cp-botao] { --cp-tinta: var(--d-accent-texto, var(--d-accent)); }
.ea[data-cp-botao][data-ea-arte="prancha"] .ea-hero[data-ea-base="foto"] { --cp-tinta: var(--d-text); }
.ea[data-cp-botao][data-ea-contato="campo"] .ea-contato { --cp-tinta: var(--d-accent-ink); }
.ea[data-cp-botao][data-ea-contato="carimbo"] .ea-contato { --cp-tinta: var(--d-bg); }
.ea[data-cp-botao="contorno"] :is(.ea-hero, .ea-contato) .ea-botao { border: 3px solid var(--cp-tinta); background: transparent; color: var(--cp-tinta); }
.ea[data-cp-botao="contorno"] :is(.ea-hero, .ea-contato) .ea-botao:hover { background: var(--cp-tinta); color: var(--d-bg); }
.ea[data-cp-botao="sublinhado"] :is(.ea-hero, .ea-contato) .ea-botao { justify-content: flex-start; text-align: left; padding: 12px 2px 9px; border: 0; border-bottom: 5px solid var(--cp-tinta); border-radius: 0; background: transparent; color: var(--cp-tinta); font-size: 20px; }
.ea[data-cp-botao="sublinhado"] :is(.ea-hero, .ea-contato) .ea-botao::after { content: "→" / ""; margin-left: auto; padding-left: .6em; }
.ea[data-cp-botao="sublinhado"][data-ea-abertura] .ea-hero-fala .ea-botao { width: auto; }
.ea[data-cp-botao="sublinhado"][data-ea-contato="carimbo"] .ea-contato .ea-botao { margin-inline: 20px; }

/* ── Moldura de foto ── */
.ea[data-cp-moldura="fio"] :is(.ea-hero-arte .ea-moldura[data-ea-foto], .ea-fotos .ea-moldura) { position: relative; overflow: visible; }
.ea[data-cp-moldura="fio"] :is(.ea-hero-arte .ea-moldura[data-ea-foto], .ea-fotos .ea-moldura) img { position: relative; border-radius: inherit; }
.ea[data-cp-moldura="fio"] :is(.ea-hero-arte .ea-moldura[data-ea-foto], .ea-fotos .ea-moldura)::before { content: ""; position: absolute; inset: 12px -12px -12px 12px; border: 3px solid var(--d-accent); border-radius: inherit; }
.ea[data-cp-moldura="fio"] .ea-fotos { gap: 40px 28px; padding-right: 12px; background: none; }
.ea[data-cp-moldura="fio"] .ea-fotos figcaption { padding: 26px 0 0; }
.ea[data-cp][data-cp-moldura="fio"][data-ea-resultado="pranchas"][data-ea-arte] .ea-resultado .ea-fotos { border: 0; border-radius: 0; overflow: visible; }
.ea[data-cp-moldura="fio"][data-ea-resultado="pranchas"] .ea-fotos :is(figure, .ea-moldura) { border: 0; }
.ea[data-cp-moldura="fio"][data-ea-resultado="cena"] figure:first-child .ea-moldura { margin-inline: 0; }
.ea[data-cp-moldura="fio"][data-ea-abertura="palco"] .ea-hero-arte { overflow: visible; padding-inline: var(--ea-margem) calc(var(--ea-margem) + 12px); }
.ea[data-cp-moldura="fio"][data-ea-abertura="palco"] .ea-moldura[data-ea-foto][data-ea-slot="hero"] { -webkit-mask-image: none; mask-image: none; margin-bottom: 36px; }
.ea[data-cp-moldura="fio"][data-ea-abertura="prancheta"] .ea-hero-arte { overflow: visible; padding: 16px 30px 28px 16px; }
.ea[data-cp-moldura="fio"][data-ea-abertura="pista"] .ea-hero-arte { padding-right: 12px; }
.ea[data-cp-moldura="fio"][data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"]::before { inset: auto 0 -14px 0; height: 72%; border-width: 0 0 3px; border-radius: inherit; }
@media (max-width: 899px) {
  .ea[data-cp-moldura="fio"][data-ea-abertura="pista"] .ea-hero-arte { padding-inline: var(--ea-margem) calc(var(--ea-margem) + 12px); }
  .ea[data-cp-moldura="fio"][data-ea-abertura="pista"] .ea-moldura[data-ea-foto][data-ea-slot="hero"] { margin-bottom: 36px; }
  .ea[data-cp-moldura="fio"][data-ea-resultado="triptico"] .ea-fotos { margin-inline: 0; }
  .ea[data-cp-moldura="fio"][data-ea-resultado="triptico"] .ea-fotos figcaption { padding-inline: 0; }
}
@media (min-width: 900px) {
  .ea[data-cp-moldura="fio"][data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"]::before { inset: 0 auto 0 -14px; width: 72%; height: auto; border-width: 0 0 0 3px; }
}
.ea[data-cp-moldura="sangrada"] .ea-fotos, .ea[data-cp-moldura="sangrada"] .ea-resultado .ea-fotos { gap: 28px 3px; width: auto; max-width: none; margin-inline: calc(var(--ea-margem) * -1); border-inline: 0; border-radius: 0; }
.ea[data-cp-moldura="sangrada"] .ea-fotos .ea-moldura, .ea[data-cp-moldura="sangrada"][data-ea-resultado="cena"] .ea-fotos figure:first-child .ea-moldura { margin-inline: 0; border-radius: 0; }
.ea[data-cp-moldura="sangrada"]:not([data-ea-resultado="gotas"]) .ea-fotos figcaption { padding-inline: 16px 12px; }
.ea[data-cp-moldura="sangrada"][data-ea-resultado="gotas"] .ea-fotos { gap: 36px 12px; padding-inline: 8px; }
.ea[data-cp-moldura="sangrada"][data-ea-resultado="gotas"] .ea-fotos .ea-moldura { border-radius: 50%; }
.ea[data-cp-moldura="sangrada"] .ea-hero-arte .ea-moldura { border-radius: 0; }
.ea[data-cp-moldura="sangrada"][data-ea-abertura="lente"] .ea-moldura[data-ea-slot="hero"] { border-radius: 0; }
@media (min-width: 900px) {
  .ea[data-cp-moldura="sangrada"][data-ea-arte="faixa"][data-ea-abertura="pista"] .ea-resultado .ea-fotos { margin-right: 0; }
  .ea[data-cp-moldura="sangrada"][data-ea-abertura="pista"]:not([data-ea-arte="faixa"]) .ea-hero { padding-right: 0; }
}
`;
