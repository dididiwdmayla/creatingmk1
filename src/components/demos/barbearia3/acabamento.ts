import type { Barbearia3Composicao } from "@/lib/demos/types";

/**
 * O acabamento da `barbearia-brasileira` (ver ./formatos.ts), escrito na
 * matéria de cada personalidade: ponta da tira e pesponto no `couro`, papel e
 * lata na `folhinha`, osso e dente no `pente`, passada da máquina na
 * `degrade`. Só entra na página com composição (`data-cp`).
 *
 * `&` é a raiz com aquele valor; o `.bb` dobrado põe o acabamento acima de
 * qualquer formato, que é o que o faz valer da abertura ao rodapé.
 */
const valor = (eixo: string, id: string, css: string) => css.replaceAll("&", `.bb.bb[data-cp][data-cp-${eixo}="${id}"]`);

const COMUM = `
.bb[data-cp] .bb-dados a { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; margin-block: -10px; }
.bb[data-cp-rotulo] main { counter-reset: bb-secao; }
.bb[data-cp-rotulo] .bb-secao { counter-increment: bb-secao; }
.bb.bb.bb.bb[data-cp][data-cp-botao="sublinhado"] .bb-botao { justify-content: flex-start; width: auto; min-width: min(12.5rem, 100%); min-height: 3.25rem; padding: .3rem 0; border: 0; border-bottom: 6px solid currentColor; border-radius: 0; background: none; color: inherit; font-size: clamp(1.05rem, 4.8vw, 1.35rem); font-weight: 800; text-align: left; }
.bb.bb[data-cp][data-cp-botao="sublinhado"] .bb-botao::after { content: "→" / ""; margin-left: auto; padding-left: .6em; }
/* Na abertura o traço para antes do WhatsApp: largura mínima ganharia do limite da coluna. */
.bb.bb.bb.bb[data-cp][data-cp-botao="sublinhado"] .bb-hero .bb-botao { min-width: min(12.5rem, 100%, calc(100vw - var(--goteira) - var(--zap))); }
@media (max-width: 63.99rem) { .bb.bb[data-cp][data-cp-botao="sublinhado"] :is(.bb-hero:is([data-bb-f="foto-inteira"], [data-bb-f="tira"], [data-bb-f="espelho"], [data-bb-f="retrato"], [data-bb-f="metade"]), .bb-rapido[data-bb-f="ao-lado"]) .bb-botao::after { display: none; } }
.bb.bb[data-cp][data-cp-botao="contorno"] .bb-botao { border: 4px solid currentColor; background: none; color: inherit; }
`;

/** Meias medidas do canto: curva da foto, margem dela na abertura e curva do botão. */
const canto = (id: string, fotoR: string, fotoM: string, botao: string, resto = "") =>
  valor("canto", id, `& { --foto-r: ${fotoR}; --foto-m: ${fotoM}; --d-radius: ${botao} !important; ${resto} }`);

/** Marca da divisória, só em seção que tem o fundo da página e não começa por foto. */
const NA_PAGINA = `[data-cp-fundo="pagina"]:not([data-d-secao="hero"]) .bb-secao:not(.bb-rapido:is([data-bb-f="cinta"], [data-bb-f="sobre-foto"]), .bb-contato:is([data-bb-f="ponta"], [data-bb-f="pendurada"], [data-bb-f="foto-antes"]))`;

const COURO = `
.bb[data-cp] .bb-caixa .bb-quadro { --d-radius: var(--foto-r); }
.bb[data-cp] .bb-equipe-texto { --d-radius: min(var(--foto-r), 1.4rem); }
${canto("reto", "0px", "0px", "0px", "--ponta: 0px;")}
${canto("suave", "1.2rem", ".9rem", ".9rem", "--ponta: 1.3rem;")}
${canto("redondo", "3rem", ".9rem", "999px", "--ponta: 5rem;")}
${valor("canto", "reto", `
& .bb-hero:is([data-bb-f="tira"], [data-bb-f="espelho"]) .bb-peca:is(::before, ::after), & .bb-hero .bb-peca::before, & .bb-hero .bb-peca::after { border-radius: 0; }
& .bb-contato[data-bb-f="ponta"] .bb-caixa, & .bb-contato[data-bb-f="ponta"] .bb-caixa::after { border-radius: 0; }
& .bb-equipe-texto { border-radius: 0; }`)}
${valor("canto", "suave", `
@media (max-width: 63.99rem) { & .bb-hero:is([data-bb-f="tira"], [data-bb-f="espelho"]) .bb-peca::before, & .bb-hero:is([data-bb-f="tira"], [data-bb-f="espelho"]) .bb-peca::after { border-radius: 0; clip-path: polygon(0 0, 100% 0, 100% calc(100% - 3.6rem), 72% 100%, 28% 100%, 0 calc(100% - 3.6rem)); } }
@media (min-width: 64rem) { & .bb-hero:is([data-bb-f="tira"], [data-bb-f="espelho"]) .bb-peca::before, & .bb-hero:is([data-bb-f="tira"], [data-bb-f="espelho"]) .bb-peca::after { border-radius: 2rem; } }
& .bb-contato[data-bb-f="ponta"] .bb-caixa, & .bb-contato[data-bb-f="ponta"] .bb-caixa::after { border-radius: 0 0 2.4rem 2.4rem; }`)}
${valor("divisoria", "fio", `& ${NA_PAGINA}::before { content: ""; position: absolute; z-index: 1; inset: 0 0 auto; border-top: 4px dashed var(--couro); }`)}
${valor("divisoria", "traco", `
& ${NA_PAGINA}::before { content: ""; position: absolute; z-index: 1; left: 0; top: 0; width: 42%; max-width: 20rem; height: 1rem; border-radius: 0 var(--ponta) var(--ponta) 0; background: linear-gradient(#101113, var(--couro) 20%, #3b3e44 55%, #141518); }`)}
${valor("divisoria", "faixa", `& [data-cp-faixa] .bb-secao { background: var(--d-bg-alt); }`)}
${valor("rotulo", "numerado", `
& .bb-secao:not([data-bb-f="cinta"]) .bb-titulo::before { content: counter(bb-secao) / ""; position: static; transform: none; border: 0; display: grid; place-items: center; width: 3.2rem; height: 3.2rem; margin: 0 0 .7rem; border-radius: 50%; background: var(--couro); color: var(--estampa); box-shadow: 0 0 0 .22rem #b9b4aa; font-family: var(--d-display); font-size: 1.6rem; line-height: 1; }
& :is(.bb-secao[data-bb-centro], [data-cp-eixo="centro"] .bb-secao) .bb-titulo::before { margin-inline: auto; }`)}
${valor("rotulo", "capsula", `
& .bb-secao:not([data-bb-f="cinta"]) .bb-titulo { width: fit-content; max-width: 100%; padding: .75rem 1.1rem .8rem; border-radius: min(var(--foto-r), 1.2rem); background: linear-gradient(100deg, #1f2023, var(--couro) 20%, #33363b 60%, #232528); color: var(--estampa); outline: 2px dashed var(--linha); outline-offset: -.4rem; font-family: var(--d-display); font-size: clamp(1.45rem, 6vw, 2.4rem); font-weight: 400; line-height: 1.12; }
& :is([data-cp-fundo="alto"], [data-cp-fundo="cor"], [data-d-secao="contato"], [data-d-secao="agendamentoRapido"]) .bb-secao:is(.bb-servicos[data-bb-f="pesponto"], .bb-filosofia[data-bb-f="gigante"], .bb-rapido[data-bb-f="sobre-foto"], .bb-contato:not([data-bb-f="linhas"]), .bb-passos[data-bb-f="bloco"], .bb-depoimentos[data-bb-f="bloco"]) .bb-titulo { background: var(--estampa); color: #1c1d20; outline-color: #1c1d20; }
& .bb-secao[data-bb-centro] .bb-titulo { margin-inline: auto; }`)}
${valor("rotulo", "traco", `
& .bb-secao:not([data-bb-f="cinta"]) .bb-titulo::before { content: ""; position: static; transform: none; border: 0; display: block; width: 4.5rem; height: .7rem; margin: 0 0 .8rem; border-radius: 0 var(--ponta) var(--ponta) 0; background: currentColor; }
& .bb-secao[data-bb-centro] .bb-titulo::before { margin-inline: auto; }`)}
${valor("moldura", "fio", `
& :is(.bb-hero:not([data-bb-f="cheio"]), .bb-secao) .bb-quadro::after { content: ""; position: absolute; z-index: 1; inset: .65rem; border: 3px dashed var(--estampa); border-radius: calc(var(--foto-r) * .7); pointer-events: none; }
& .bb-equipe[data-bb-f="lista"] .bb-quadro::after, & .bb-contato[data-bb-f="ponta"] .bb-quadro::after { border-radius: 50%; }`)}
`;

const FOLHINHA = `
.bb.bb.bb.bb[data-cp]:is([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .bb-hero:is([data-bb-f="foto-inteira"], [data-bb-f="mes-antes"]) .bb-botao { padding-inline: .9rem; background: var(--papel); color: var(--tinta); }
${canto("reto", "0px", "0px", "0px", "--papel-r: 0px;")}
${canto("suave", "1.2rem", ".9rem", ".9rem", "--papel-r: 1.4rem;")}
${canto("redondo", "3rem", ".9rem", "999px", "--papel-r: 2.6rem;")}
${valor("canto", "suave", `& :is(.bb-hero[data-bb-f="folha"] .bb-peca, .bb-contato[data-bb-f="pendurada"] .bb-caixa, .bb-equipe-lista li, .bb-servicos-lista li) { border-radius: 0 0 var(--papel-r) var(--papel-r); }
& .bb-hero[data-bb-f="folha"] .bb-peca > .bb-quadro { border-radius: var(--foto-r); }`)}
${valor("canto", "redondo", `
& :is(.bb-hero[data-bb-f="folha"] .bb-peca, .bb-contato[data-bb-f="pendurada"] .bb-caixa, .bb-equipe-lista li, .bb-servicos-lista li) { border-radius: 0 0 var(--papel-r) var(--papel-r); }
& .bb-hero:not([data-bb-f="mes-antes"], [data-bb-f="cheio"]) .bb-peca > .bb-quadro, & .bb-hero:is([data-bb-f="estampa"], [data-bb-f="rodape"], [data-bb-f="mes-antes"]) .bb-quadro img { border-radius: 50% 50% 0 0 / min(9rem, 46%) min(9rem, 46%) 0 0; }
& .bb-hero:is([data-bb-f="estampa"], [data-bb-f="rodape"]) .bb-peca > .bb-quadro { border-radius: 0; }`)}
${valor("divisoria", "fio", `& ${NA_PAGINA}::before { content: ""; position: absolute; z-index: 1; inset: 0 0 auto; border-top: 5px dotted var(--tinta); }`)}
${valor("divisoria", "traco", `
& ${NA_PAGINA}::before { content: ""; position: absolute; z-index: 1; left: 0; right: 0; top: -.4rem; height: .9rem; background: linear-gradient(#f4f6f6, #aab4b4 30%, #dfe5e5 48%, #8d9999 80%, #6d7979); box-shadow: 0 2px 3px rgb(0 0 0 / .3); }`)}
${valor("divisoria", "faixa", `& [data-cp-faixa] .bb-secao { background: var(--d-bg-alt); }`)}
${valor("rotulo", "numerado", `
& .bb-titulo::before { content: counter(bb-secao) / ""; display: grid; place-items: center; width: 3.4rem; height: 3.6rem; margin: 0 0 .7rem; padding-top: .7rem; background: linear-gradient(var(--vermelho) .8rem, var(--papel) 0); color: var(--tinta); box-shadow: 0 2px 0 #e2dac4, 0 .35rem .5rem rgb(15 61 54 / .35); font-size: 2rem; line-height: 1; }
& :is(.bb-secao[data-bb-centro], .bb-contato[data-bb-f="pendurada"]) .bb-titulo::before { margin-inline: auto; }`)}
${valor("rotulo", "capsula", `
& .bb-secao .bb-titulo { width: fit-content; max-width: 100%; padding: .5rem .9rem .6rem; border-radius: min(var(--foto-r), 1.4rem); background: var(--vermelho); color: #fff; font-size: clamp(1.6rem, 6.8vw, 2.8rem); line-height: 1.05; }
& [data-cp-fundo="cor"] .bb-secao .bb-titulo { background: var(--papel); color: var(--tinta); }
& :is(.bb-secao[data-bb-centro], .bb-contato[data-bb-f="pendurada"]) .bb-titulo { margin: 1.1rem auto 1rem; }`)}
${valor("rotulo", "traco", `
& .bb-titulo::before { content: ""; display: block; width: 100%; height: .55rem; margin: 0 0 .8rem; background: currentColor; }`)}
${valor("moldura", "nenhuma", `
& :is(.bb-servicos, .bb-rapido[data-bb-f="vermelha"]) .bb-quadro { border-width: 0; }`)}
${valor("moldura", "fio", `
& .bb-secao:not(.bb-equipe[data-bb-f="lista"]) .bb-quadro { border: .7rem solid var(--papel); border-top-width: 1.3rem; }
& .bb-secao:is(.bb-equipe, .bb-contato, .bb-rapido[data-bb-f="ao-lado"]) .bb-quadro { border-color: var(--fio); }
& .bb-hero:is([data-bb-f="foto-antes"], [data-bb-f="retrato"], [data-bb-f="folha"]) .bb-quadro::after { content: ""; position: absolute; inset: .7rem; border: 4px solid var(--papel); pointer-events: none; }`)}
`;

const PENTE = `
${canto("reto", "0px", "0px", "0px", "--osso-r: 0px;")}
${canto("suave", "1.3rem", ".9rem", ".8rem", "--osso-r: 1.6rem;")}
${canto("redondo", "3.4rem", ".9rem", "999px", "--osso-r: 5rem;")}
${valor("canto", "reto", `
& .bb-hero[data-bb-f="dentes"] .bb-nome { border-radius: 0; }
& :is(.bb-servicos-lista li, .bb-servico-linha, .bb-equipe .bb-quadro, .bb-servicos .bb-quadro, .bb-contato .bb-quadro, .bb-filosofia-lista li, .bb-filosofia-lista li::before, .bb-passos-lista li, .bb-depoimentos-lista li, .bb-servicos-lista::before):nth-child(n) { border-radius: 0; }
& :is(.bb-filosofia-lista li, .bb-servicos-lista)::before { border-radius: 0; }`)}
${valor("canto", "suave", `
& .bb-hero[data-bb-f="dentes"] .bb-nome { border-radius: 1.6rem 0 0 0; }
& .bb-servicos[data-bb-f="blocos"] .bb-servicos-lista li, & .bb-passos[data-bb-f="cartoes"] .bb-passos-lista li, & .bb-filosofia[data-bb-f="degraus"] .bb-filosofia-lista li { border-radius: 1.3rem; }
& .bb-servicos[data-bb-f="dentes"] .bb-servicos-lista li:nth-child(n) .bb-servico-linha { border-radius: 0 1.3rem 1.3rem 0; }
& .bb-equipe .bb-equipe-lista li:nth-child(n) .bb-quadro { border-radius: 1.3rem; }`)}
${valor("canto", "redondo", `& .bb-hero[data-bb-f="dentes"] .bb-nome { border-radius: 5rem 0 0 0; padding-left: 2.6rem; } & .bb-hero[data-bb-f="dentes"] .bb-peca { --largura: calc(100cqi - 3.6rem); }`)}
${valor("divisoria", "fio", `& ${NA_PAGINA}:not(.bb-contato)::before { content: ""; position: absolute; z-index: 1; inset: 0 0 auto; height: 4px; background: var(--osso); }`)}
${valor("divisoria", "traco", `& ${NA_PAGINA}:not(.bb-contato, .bb-ritual[data-bb-f="gigante"])::before { content: ""; position: absolute; z-index: 1; left: 0; top: 0; width: 45%; max-width: 22rem; height: 1.2rem; background: repeating-linear-gradient(90deg, var(--osso) 0 .32rem, transparent .32rem .62rem) 0 0 / 100% 100%, linear-gradient(var(--osso) 0 0) 0 0 / 100% .4rem no-repeat; }`)}
${valor("divisoria", "faixa", `& [data-cp-faixa] .bb-secao { background: var(--d-bg-alt); }`)}
${valor("rotulo", "numerado", `
& .bb-titulo::before { content: counter(bb-secao) / ""; display: grid; place-items: center; width: 4.2rem; height: 2.6rem; margin: 0 0 .7rem calc(-1 * var(--goteira)); border-radius: 0 var(--foto-r) var(--foto-r) 0; background: linear-gradient(#fffaec, var(--osso) 40%, #dccfac); color: var(--tinta); box-shadow: 0 1px 3px rgb(6 16 56 / .5); font-size: 2.1rem; line-height: 1; }
& .bb-secao:is([data-bb-centro], [data-bb-f="sobre-foto"], [data-bb-f="ao-lado"]) .bb-titulo::before { margin-left: 0; border-radius: var(--foto-r); }
& .bb-secao[data-bb-centro] .bb-titulo::before { margin-inline: auto; }`)}
${valor("rotulo", "capsula", `
& .bb-secao .bb-titulo { width: fit-content; max-width: 100%; padding: .32em .5em .22em; border-radius: min(var(--foto-r), 1.4rem); background: var(--osso); color: var(--tinta); font-size: clamp(2.2rem, 9.6vw, 4.4rem); line-height: .9; }
& [data-cp-fundo="cor"] .bb-secao .bb-titulo, & .bb-rapido[data-bb-f="sobre-foto"] .bb-titulo { background: var(--tinta); color: var(--osso); }
& .bb-secao[data-bb-centro] .bb-titulo { margin-inline: auto; }`)}
${valor("rotulo", "traco", `
& .bb-titulo::before { content: ""; display: block; width: 6.6rem; height: 1rem; margin: 0 0 .7rem; background: repeating-linear-gradient(90deg, currentColor 0 .34rem, transparent .34rem .62rem) 0 0 / 100% 100%, linear-gradient(currentColor 0 0) 0 0 / 100% .34rem no-repeat; }
& .bb-secao[data-bb-centro] .bb-titulo::before { margin-inline: auto; }`)}
${valor("moldura", "fio", `
& :is(.bb-hero:not([data-bb-f="foto-antes"], [data-bb-f="retrato"], [data-bb-f="metade"], [data-bb-f="rodape"], [data-bb-f="dentes"]), .bb-secao:not(.bb-rapido:is([data-bb-f="osso"], [data-bb-f="ao-lado"]), .bb-equipe[data-bb-f="largas"], .bb-contato[data-bb-f="foto-antes"])) .bb-quadro { border: .5rem solid var(--osso); }
& .bb-secao:is(.bb-contato[data-bb-f="espinha"], .bb-rapido[data-bb-f="sobre-foto"]) .bb-quadro { border-color: var(--tinta); }`)}
`;

const DEGRADE = `
${canto("reto", "0px", "0px", "0px")}
${canto("suave", "1.4rem", ".9rem", ".9rem")}
${canto("redondo", "3.6rem", ".9rem", "999px")}
.bb[data-cp]:not([data-cp-canto="reto"]) .bb-hero[data-bb-f="aparado"] > .bb-quadro { border-radius: var(--foto-r); }
@media (max-width: 63.99rem) {
  .bb[data-cp]:not([data-cp-canto="reto"]) .bb-hero[data-bb-f="aparado"] > .bb-quadro { margin-inline: var(--foto-m); }
  .bb[data-cp]:not([data-cp-canto="reto"]) .bb-equipe:is([data-bb-f="faixas"], [data-bb-f="uma-grande"], [data-bb-f="alternado"]) .bb-quadro { margin-inline: 4px; }
}
.bb[data-cp] .bb-equipe .bb-quadro { border-radius: var(--foto-r); }
${valor("rotulo", "capsula", `
& .bb-secao .bb-titulo { width: fit-content; max-width: calc(100% - 4.2rem); padding: .32em .5em .4em; border-radius: min(var(--foto-r), 1.4rem); background: var(--n-tinta); color: var(--n-fundo); font-size: clamp(1.7rem, 7.2vw, 3.4rem); line-height: 1; }
& .bb-equipe .bb-titulo { max-width: calc(100% - 4.4rem - 2 * var(--goteira)); }
& .bb-secao[data-bb-centro] .bb-titulo { margin-inline: auto; }`)}
${valor("rotulo", "traco", `
& .bb-secao .bb-titulo { padding-left: .5em; border-left: max(3px, calc(26px - var(--n-i, 0) * 3px)) solid currentColor; }
& .bb-equipe .bb-titulo { max-width: calc(100% - 4.4rem - 2 * var(--goteira)); font-size: clamp(1.9rem, 8.6vw, 5rem); }
& .bb-secao[data-bb-centro] .bb-titulo { padding: .4em 0 0; border: 0; border-top: max(3px, calc(26px - var(--n-i, 0) * 3px)) solid currentColor; }`)}
${valor("rotulo", "numerado", `
& .bb-rapido[data-bb-f="ao-lado"] .bb-rapido-texto { padding-top: 6rem; }
& .bb-secao:has(.bb-titulo)::after { width: 4.1rem; height: 5rem; font-size: 2.5rem; background: linear-gradient(var(--n-tinta) 0 0) 0 0 / 100% 3.3rem no-repeat, repeating-linear-gradient(90deg, var(--n-tinta) 0 .3rem, transparent 0 .633rem); }
& .bb-secao .bb-titulo { max-width: calc(100% - 5.2rem); font-size: clamp(2.4rem, 11vw, 6rem); }`)}
.bb.bb[data-cp][data-cp-rotulo] .bb-rapido[data-bb-f="ao-lado"] .bb-titulo { max-width: 100%; font-size: clamp(1.4rem, 6.2vw, 3.4rem); }
${valor("moldura", "fio", `
& :is(.bb-hero:not([data-bb-f="foto-antes"], [data-bb-f="fatias"], [data-bb-f="rodape"], [data-bb-f="pesos"]), .bb-secao) .bb-quadro::after { content: ""; position: absolute; z-index: 1; inset: .6rem; border: 3px solid #fff6ec; border-radius: calc(var(--foto-r) * .72); pointer-events: none; }`)}
`;

export const BARBEARIA3_ACABAMENTO_CSS: Record<Barbearia3Composicao["desenho"], string> = {
  couro: COMUM + COURO,
  folhinha: COMUM + FOLHINHA,
  pente: COMUM + PENTE,
  degrade: COMUM + DEGRADE,
};
