import { ADVOCACIA_ABERTURAS_CSS } from "./aberturas";

/**
 * O acabamento da `advocacia-acervo`: cinco decisões que valem da abertura ao
 * rodapé (ver ./formatos.ts). A matéria é papel: filete, etiqueta de arquivo,
 * passe-partout. Só entra na página com composição; sem ela, nenhum destes
 * seletores casa.
 */
export const ADVOCACIA_ACABAMENTO_CSS = `${ADVOCACIA_ABERTURAS_CSS}
/* Consertos que só valem com composição: a demo que já existe não muda. */
.ad[data-cp] .ad-nav-marca { min-width: 44px; min-height: 44px; margin-block: -10px; }
/* Nome comprido no alto: duas linhas em corpo menor, nunca reticências. */
.ad[data-cp] .ad-nav-nome { overflow: visible; white-space: normal; text-wrap: balance; line-height: 1.12; font-size: clamp(14px, calc(620px / var(--cp-letras)), 19px); }
.ad[data-cp] .ad-dado a { position: relative; }
.ad[data-cp] .ad-dado a::after { content: ""; position: absolute; left: 0; top: 50%; width: 100%; min-width: 44px; height: 44px; transform: translateY(-50%); }
.ad[data-cp][data-ad-areas="indice"] .ad-area h3 { overflow-wrap: normal; font-size: clamp(17px, 4.9vw, 23px); }
@media (min-width: 640px) { .ad[data-cp][data-ad-areas="indice"] .ad-area h3 { font-size: 28px; } }
@media (max-width: 899px) {
  .ad[data-cp][data-ad-abertura="assinatura"] .ad-hero-grade { padding-block: 14px 40px; }
  .ad[data-cp][data-ad-abertura="assinatura"] .ad-hero-nome { font-size: calc(min(var(--teto), (100vw - 40px) / (var(--cp-palavra) * .56)) * var(--d-hero-escala)); }
  .ad[data-cp][data-ad-abertura="assinatura"] .ad-hero-cidade { margin-bottom: 12px; }
  .ad[data-cp][data-ad-abertura="assinatura"] :is(.ad-slot-hero, .ad-hero-rotulo) { margin-top: 24px; }
  .ad[data-cp][data-ad-abertura="assinatura"] .ad-hero-p { margin-top: 16px; }
  .ad[data-cp][data-ad-abertura="assinatura"] .ad-hero-acao { margin-top: 16px; }
}
/* No eixo a gravura vem antes do nome: em tela baixa ela cede para o botão caber. */
@media (max-width: 899px) {
  .ad[data-cp][data-ad-abertura="eixo"] .ad-hero-grade { padding-block: 14px 56px; }
  .ad[data-cp][data-ad-abertura="eixo"] .ad-slot-hero .ad-gravura { height: clamp(130px, 46svh - 180px, 300px); }
  .ad[data-cp][data-ad-abertura="eixo"] .ad-slot-hero[data-ad-foto] { width: auto; height: clamp(150px, 46svh - 160px, 300px); aspect-ratio: 4 / 5; }
  .ad:is([data-cp-moldura="fio"], [data-cp-nome="longo"])[data-ad-abertura="eixo"] .ad-slot-hero .ad-gravura { height: clamp(110px, 46svh - 210px, 280px); }
  .ad[data-cp-moldura="arco"][data-ad-abertura="eixo"] .ad-slot-hero:not([data-ad-foto]) { padding-top: 30px; }
  .ad[data-cp-moldura="arco"][data-ad-abertura="eixo"] .ad-slot-hero .ad-gravura { height: clamp(110px, 46svh - 210px, 280px); }
  .ad[data-cp][data-ad-abertura="eixo"] .ad-hero-cidade { margin-top: 14px; }
  .ad[data-cp][data-ad-abertura="eixo"] .ad-hero-nome { margin-top: 12px; padding-top: 16px; }
  .ad[data-cp][data-ad-abertura="eixo"] .ad-hero-rotulo { margin-top: 10px; padding-bottom: 16px; }
  .ad[data-cp][data-ad-abertura="eixo"] .ad-hero-p { margin-top: 20px; }
  .ad[data-cp][data-ad-abertura="eixo"] .ad-hero-acao { margin-top: 22px; }
}

/* Fundo de seção é da divisória, não do formato: só faixa de cor mantém o seu. */
.ad[data-cp-divisoria] .ad-secao { border-top: 0; }
.ad[data-cp-divisoria] .ad-escritorio, .ad[data-cp-divisoria][data-ad-artigos="estante"] .ad-artigos, .ad[data-cp-divisoria][data-ad-contato="dupla"] .ad-contato { background: none; }
.ad[data-cp-divisoria="fio"] [data-cp-eixo]:not([data-d-secao="hero"])::before { content: ""; display: block; width: min(1140px, 100% - 40px); height: 2px; margin-inline: auto; background: var(--d-text); }
.ad[data-cp-divisoria="traco"] [data-cp-eixo]:not([data-d-secao="hero"])::before { content: ""; display: block; width: 92px; height: 8px; margin-left: max(20px, (100% - 1140px) / 2); background: var(--d-accent); }
.ad[data-cp-divisoria="traco"] [data-cp-eixo="centro"]:not([data-d-secao="hero"])::before { margin-inline: auto; }
.ad[data-cp-divisoria] [data-cp-fundo="cor"]::before, .ad[data-cp-divisoria] [data-cp-fundo="cor"] + [data-cp-eixo]::before { display: none !important; }
.ad[data-cp-divisoria="faixa"] { --cp-destaque-na-faixa: color-mix(in srgb, var(--d-accent-texto, var(--d-accent)) 80%, var(--d-text)); }
.ad[data-cp-divisoria="faixa"] [data-cp-faixa] { --d-accent-texto: var(--cp-destaque-na-faixa); --cp-fundo: color-mix(in srgb, var(--d-bg) 88%, var(--d-accent)); --d-border: color-mix(in srgb, var(--d-bg) 62%, var(--d-accent)); }
.ad[data-cp-divisoria="faixa"] [data-cp-faixa] .ad-secao { background: var(--cp-fundo); }

/* Canto. */
.ad[data-cp-canto="reto"] { --cp-raio: 0px; --cp-raio-botao: 0px; }
.ad[data-cp-canto="suave"] { --cp-raio: 14px; --cp-raio-botao: 10px; }
.ad[data-cp-canto="redondo"] { --cp-raio: 32px; --cp-raio-botao: 999px; }
.ad[data-cp-canto] .ad-botao { border-radius: var(--cp-raio-botao); }
.ad[data-cp-canto] :where(.ad-foto, .ad-slot[data-ad-foto]) { border-radius: var(--cp-raio); }
.ad[data-cp-canto="reto"][data-ad-abertura="assinatura"] .ad-slot-hero { border-radius: 0; }
.ad:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) :is(.ad-areas-lista, .ad-nav-menu nav) { border-radius: var(--cp-raio); overflow: hidden; }
.ad:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-nav-menu nav { border-radius: min(var(--cp-raio), 18px); }
.ad[data-ad-areas="titulos"][data-cp-canto] .ad-areas-lista { border-radius: 0; }
.ad[data-ad-areas="grade"]:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-areas-lista { border: 1px solid var(--d-border); }
.ad[data-ad-areas="grade"]:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-area { margin: 0 -1px -1px 0; }
.ad[data-ad-escritorio="quadro"][data-cp-canto] .ad-corrido { border-radius: var(--cp-raio) var(--cp-raio) 0 0; overflow: hidden; }
.ad[data-ad-escritorio="quadro"][data-cp-canto] .ad-escritorio-lado { border-radius: 0 0 var(--cp-raio) var(--cp-raio); overflow: hidden; }
.ad[data-ad-escritorio="moldura"][data-cp-canto] .ad-slot-escritorio { border-radius: var(--cp-raio); }
.ad[data-ad-metodo="colunas"][data-cp-canto] .ad-etapas { border-radius: var(--cp-raio); overflow: hidden; }
.ad[data-ad-artigos="faixa"]:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-artigos-lista { border: var(--faixa-fio); border-radius: var(--cp-raio); overflow: hidden; }
.ad[data-ad-artigos="faixa"]:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-artigos-lista li { margin: 0 -1px -1px 0; }
.ad[data-ad-artigos="destaque"][data-cp-canto] .ad-artigos-lista li:first-child { border-radius: var(--cp-raio); }
.ad[data-ad-duvidas="central"][data-cp-canto] .ad-duvidas-lista { border-radius: var(--cp-raio); }
.ad[data-ad-abertura="ficha"][data-cp-canto] .ad-hero-grade { border-radius: var(--cp-raio); overflow: hidden; }
/* Bloco de cor também tem canto: solta da borda da tela e arredonda. */
.ad:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) [data-cp-fundo="cor"] .ad-secao { margin-inline: clamp(10px, 2vw, 28px); border: 0; border-radius: var(--cp-raio); }
.ad:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) [data-cp-fundo="cor"] .ad-caixa { padding-inline: clamp(18px, 3vw, 40px); }

/* Rótulo de seção. */
.ad[data-cp-rotulo] .ad-cabeca .ad-rotulo-n { display: none; }
.ad[data-cp-rotulo="numerado"] .ad-cabeca .ad-rotulo { display: flex; align-items: baseline; gap: 14px; }
.ad[data-cp-rotulo="numerado"] .ad-cabeca .ad-rotulo-n { display: inline; font-family: var(--d-display); font-size: 46px; line-height: .9; letter-spacing: -.02em; }
.ad[data-cp-rotulo="capsula"] :is(.ad-cabeca .ad-rotulo, .ad-hero-cidade) { width: fit-content; padding: 7px 16px; border: 2px solid currentColor; border-radius: var(--cp-raio-botao, 0px); letter-spacing: .12em; font-weight: 600; }
.ad[data-cp-rotulo="italico"] :is(.ad-rotulo, .ad-dado dt) { font-family: var(--ad-italico, var(--d-display)); font-style: italic; font-size: 21px; line-height: 1.3; letter-spacing: 0; text-transform: none; }
.ad[data-cp-rotulo="italico"] .ad-hero-rotulo { font-family: var(--ad-italico, var(--d-display)); font-style: italic; font-size: 22px; letter-spacing: 0; text-transform: none; }
.ad[data-cp-rotulo="italico"] .ad-dado dt { font-size: 18px; }
.ad[data-cp-rotulo="traco"] :is(.ad-cabeca .ad-rotulo, .ad-hero-cidade) { display: flex; align-items: center; gap: 16px; }
.ad[data-cp-rotulo="traco"] :is(.ad-cabeca .ad-rotulo, .ad-hero-cidade)::before { content: ""; flex: none; width: 60px; height: 4px; background: currentColor; }
/* No eixo, o rótulo acompanha o texto. */
.ad[data-cp-rotulo] [data-cp-eixo="centro"] .ad-cabeca .ad-rotulo { justify-content: center; margin-inline: auto; }
.ad[data-cp-rotulo][data-ad-alinha="centro"] .ad-hero-cidade { justify-content: center; margin-inline: auto; }
.ad[data-cp-rotulo][data-ad-alinha="direita"] .ad-hero-cidade { justify-content: flex-end; margin-left: auto; }

/* Botão. Sobre bloco de cor, tinta e fundo trocam de lugar. */
.ad[data-cp-botao] { --cp-tinta: var(--d-accent-texto, var(--d-accent)); }
.ad[data-cp-botao] [data-cp-fundo="cor"] { --cp-tinta: currentColor; }
.ad[data-cp-botao="contorno"] .ad-botao, .ad[data-cp-botao="contorno"] [data-cp-fundo="cor"] .ad-botao { padding: 14px 25px; border: 2px solid var(--cp-tinta); background: transparent; color: var(--cp-tinta); font-weight: 600; }
.ad[data-cp-botao="contorno"] .ad-botao:hover { background: var(--d-accent); color: var(--d-accent-ink); }
.ad[data-cp-botao="contorno"] [data-cp-fundo="cor"] .ad-botao:hover { background: var(--d-accent-ink); color: var(--d-accent); }
.ad[data-cp-botao="sublinhado"] .ad-botao, .ad[data-cp-botao="sublinhado"] [data-cp-fundo="cor"] .ad-botao { padding: 12px 2px 9px; border: 0; border-bottom: 4px solid var(--cp-tinta); border-radius: 0; background: transparent; color: var(--cp-tinta); font-size: 19px; font-weight: 600; }
.ad[data-cp-botao="sublinhado"] .ad-botao::after { content: "→" / ""; margin-left: .6em; }
.ad[data-cp-botao="sublinhado"] .ad-botao:hover { border-color: currentColor; }

/* Moldura: a mesma na abertura e no escritório. */
.ad[data-cp-moldura="arco"] .ad-slot { --cp-arco: 999px 999px 0 0; overflow: hidden; border-radius: var(--cp-arco); background: color-mix(in srgb, var(--d-bg) 82%, var(--d-accent)); }
.ad[data-cp-moldura="arco"] .ad-slot-hero:not([data-ad-foto]) { display: grid; place-items: end center; width: min(100%, 340px); padding: 44px 24px 0; }
.ad[data-cp-moldura="arco"] .ad-slot-hero[data-ad-foto] { width: min(100%, 380px); }
.ad[data-cp-moldura="arco"] .ad-slot .ad-foto { border-radius: 0; }
.ad[data-cp-moldura="arco"] .ad-slot-hero .ad-gravura { opacity: 1; }
.ad[data-cp-moldura="arco"] .ad-slot-escritorio:not([data-ad-foto]) { display: grid; place-items: end center; width: 210px; padding: 44px 26px 0; }
.ad[data-cp-moldura="arco"] .ad-slot-escritorio[data-ad-foto] { width: min(100%, 360px); aspect-ratio: 4 / 5; }
.ad[data-cp-moldura="arco"][data-ad-escritorio="moldura"] .ad-slot-escritorio { padding-top: 56px; padding-bottom: 0; }
.ad[data-cp-moldura="arco"][data-ad-escritorio="moldura"] .ad-slot-escritorio[data-ad-foto] { padding: 8px 8px 0; }
.ad[data-cp-moldura="arco"][data-ad-escritorio="moldura"] .ad-slot-escritorio .ad-foto { border-radius: var(--cp-arco); }
.ad[data-cp-moldura="arco"][data-ad-escritorio="quadro"] .ad-slot-escritorio { width: auto; padding: 0; background: none; border-radius: 0; aspect-ratio: auto; }
.ad[data-cp-moldura="arco"][data-ad-escritorio="quadro"] .ad-slot-escritorio:not([data-ad-foto]) .ad-gravura { padding: 26px 12px 0; border-radius: var(--cp-arco); background: color-mix(in srgb, var(--d-bg) 82%, var(--d-accent)); }
.ad[data-cp-moldura="arco"][data-ad-escritorio="quadro"] .ad-slot-escritorio .ad-foto { inset: 12px 8px 0; width: calc(100% - 16px); height: calc(100% - 12px); border-radius: var(--cp-arco); }
.ad[data-cp-moldura="arco"][data-ad-abertura="assinatura"] .ad-slot-hero { display: block; width: 104px; height: 136px; padding: 0; border-radius: var(--cp-arco); }
.ad[data-cp-moldura="arco"][data-ad-abertura="assinatura"] .ad-slot-hero .ad-gravura { width: 250%; max-width: none; height: auto; min-height: 0; margin: 14% 0 0 -14%; }
.ad[data-cp-moldura="arco"][data-ad-abertura="ficha"] .ad-slot-hero { width: auto; padding: 0; background: var(--d-bg-alt); border-radius: 0; }
.ad[data-cp-moldura="arco"][data-ad-abertura="ficha"] .ad-slot-hero :is(.ad-gravura, .ad-foto) { inset: 14px 12px 0; width: calc(100% - 24px); height: calc(100% - 14px); border-radius: var(--cp-arco); background: color-mix(in srgb, var(--d-bg) 82%, var(--d-accent)); }
.ad[data-cp-moldura="fio"] .ad-slot { position: relative; isolation: isolate; }
.ad[data-cp-moldura="fio"] .ad-slot::before { content: ""; position: absolute; z-index: -1; inset: 14px -14px -14px 14px; border: 3px solid var(--d-accent); border-radius: inherit; }
.ad[data-cp-moldura="fio"] .ad-slot:not([data-ad-foto])::after { content: ""; position: absolute; z-index: -1; inset: 0; background: color-mix(in srgb, var(--d-bg) 86%, var(--d-accent)); border-radius: inherit; }
.ad[data-cp-moldura="fio"] .ad-slot-hero:not([data-ad-foto]) { margin: 0 14px 14px 0; padding: 26px 26px 0; }
.ad[data-cp-moldura="fio"] .ad-slot-hero[data-ad-foto] { margin: 0 14px 14px 0; }
.ad[data-cp-moldura="fio"] .ad-slot-hero .ad-gravura { opacity: 1; }
@media (max-width: 899px) { .ad[data-cp-moldura="fio"][data-ad-abertura="gravura"] .ad-slot-hero .ad-gravura { height: min(380px, 92vw); } }
.ad[data-cp-moldura="fio"] .ad-slot-escritorio { width: fit-content; margin: 0 14px 14px 0; }
.ad[data-cp-moldura="fio"] .ad-slot-escritorio[data-ad-foto] { width: calc(100% - 14px); }
.ad[data-cp-moldura="fio"] .ad-slot-escritorio:not([data-ad-foto]) { padding: 22px 34px; }
.ad[data-cp-moldura="fio"][data-ad-escritorio="moldura"] .ad-slot-escritorio { width: min(100% - 28px, 300px); margin-inline: auto; padding: 28px; border: 0; }
.ad[data-cp-moldura="fio"][data-ad-escritorio="moldura"] .ad-slot-escritorio[data-ad-foto] { padding: 0; }
.ad[data-cp-moldura="fio"][data-ad-escritorio="quadro"] .ad-slot-escritorio { width: auto; margin: 0; padding: 14px; }
.ad[data-cp-moldura="fio"][data-ad-escritorio="quadro"] .ad-slot-escritorio::before { inset: 16px 4px 4px 16px; }
.ad[data-cp-moldura="fio"][data-ad-escritorio="quadro"] .ad-slot-escritorio .ad-foto { inset: 8px 12px 12px 8px; width: calc(100% - 20px); height: calc(100% - 20px); }
.ad[data-cp-moldura="fio"][data-ad-escritorio="quadro"] .ad-slot-escritorio::after, .ad[data-cp-moldura="fio"][data-ad-escritorio="quadro"] .ad-slot-escritorio:not([data-ad-foto])::before { display: none; }
.ad[data-cp-moldura="fio"][data-ad-abertura="eixo"] .ad-slot-hero[data-ad-foto] { border: 0; padding: 0; }
.ad[data-cp-moldura="fio"][data-ad-abertura="assinatura"] .ad-slot-hero { overflow: visible; padding: 0; border: 0; margin: 14px 0 9px; }
.ad[data-cp-moldura="fio"][data-ad-abertura="assinatura"] .ad-slot-hero::before { inset: 9px -9px -9px 9px; }
.ad[data-cp-moldura="fio"][data-ad-abertura="assinatura"] .ad-slot-hero .ad-gravura { width: 100%; height: 100%; margin: 0; object-fit: cover; object-position: 50% 4%; border-radius: inherit; }
.ad[data-cp-moldura="fio"][data-ad-abertura="ficha"] .ad-slot-hero { margin: 0; padding: 0; }
.ad[data-cp-moldura="fio"][data-ad-abertura="ficha"] .ad-slot-hero::before { inset: 20px 8px 8px 20px; }
.ad[data-cp-moldura="fio"][data-ad-abertura="ficha"] .ad-slot-hero::after { display: none; }
.ad[data-cp-moldura="fio"][data-ad-abertura="ficha"] .ad-slot-hero :is(.ad-gravura, .ad-foto) { inset: 12px 16px 16px 12px; width: calc(100% - 28px); height: calc(100% - 28px); background: var(--d-bg-alt); }
@media (min-width: 900px) {
  .ad[data-cp-moldura="arco"] .ad-slot-hero:not([data-ad-foto]) { width: 400px; max-width: 100%; }
  .ad[data-cp-moldura="arco"] .ad-slot-hero .ad-gravura { height: min(520px, calc(100svh - 210px)); min-height: 380px; }
  .ad[data-cp-moldura="arco"][data-ad-abertura="eixo"] .ad-slot-hero .ad-gravura { height: clamp(320px, 46vh, 440px); min-height: 0; }
  .ad[data-cp-moldura="arco"][data-ad-abertura="eixo"] .ad-slot-hero:not([data-ad-foto]) { width: 300px; }
  /* Medida fixa: a coluna é automática, e com porcentagem ela tomaria a largura do arquivo. */
  .ad[data-cp-moldura="arco"][data-ad-abertura="eixo"] .ad-slot-hero[data-ad-foto] { width: 320px; }
  .ad[data-cp-moldura="arco"][data-ad-abertura="assinatura"] .ad-slot-hero { width: 168px; height: 216px; }
  .ad[data-cp-moldura="arco"][data-ad-abertura="ficha"] .ad-slot-hero { width: auto; max-width: none; }
  .ad[data-cp-moldura="fio"] .ad-slot-hero:not([data-ad-foto]) { margin-bottom: 72px; }
  .ad[data-cp-moldura="fio"] .ad-slot-hero[data-ad-foto] { margin-bottom: 72px; }
  .ad[data-cp-moldura="fio"] .ad-slot-hero .ad-gravura { height: min(520px, calc(100svh - 210px)); }
  .ad[data-cp-moldura="fio"][data-ad-abertura="eixo"] .ad-slot-hero { margin: 36px 56px 56px; }
  .ad[data-cp-moldura="fio"][data-ad-abertura="eixo"] .ad-slot-hero .ad-gravura { height: clamp(320px, 46vh, 440px); }
  .ad[data-cp-moldura="fio"][data-ad-abertura="assinatura"] .ad-slot-hero { margin: 52px 0 0; }
  .ad[data-cp-moldura="fio"][data-ad-abertura="ficha"] .ad-slot-hero { margin: 0; }
}
`;
