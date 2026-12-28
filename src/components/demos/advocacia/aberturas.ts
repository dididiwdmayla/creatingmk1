/**
 * Aberturas que nenhuma personalidade tem de origem: nasceram para a
 * composição, quando doze escritórios lado a lado mostraram que quatro
 * aberturas deixam três irmãos. Só entram na página com composição.
 *
 * placa:  placa de porta, com filete duplo por dentro; a imagem vem depois;
 * ponta:  a imagem de ponta a ponta no alto, e o nome encostado num fio.
 */
const placa = '.ad[data-cp][data-ad-abertura="placa"]';
const eixo = '.ad[data-cp][data-ad-abertura="eixo"]';
const assinatura = '.ad[data-cp][data-ad-abertura="assinatura"]';
const ponta = '.ad[data-cp][data-ad-abertura="ponta"]';

export const ADVOCACIA_ABERTURAS_CSS = `
${placa} .ad-hero .ad-hero-grade { grid-template-columns: minmax(0, 1fr); gap: 40px; justify-items: center; align-items: center; max-width: none; padding: 0 0 48px; }
${placa} .ad-hero .ad-hero-texto { position: relative; display: flex; flex-direction: column; justify-content: center; align-items: center; width: 100%; min-height: min(64svh, 540px); padding: 48px 34px 52px; background: var(--d-accent); color: var(--d-accent-ink); text-align: center; }
${placa} .ad-hero-texto::before { content: ""; position: absolute; inset: 12px; border: 5px double currentColor; border-radius: inherit; pointer-events: none; }
${placa} .ad-hero-texto :is(.ad-hero-cidade, .ad-hero-rotulo, .ad-hero-p, .ad-hero-registro) { color: inherit; }
${placa} .ad-hero-cidade { margin: 0 0 18px; }
${placa} .ad-hero-nome { font-size: calc(min(clamp(40px, 11.5vw, 58px) * var(--porte), (100vw - 76px) / (var(--cp-palavra) * .6)) * var(--d-hero-escala)); }
${placa} .ad-hero-p { max-width: 34ch; margin: 20px auto 0; }
${placa} .ad-hero-acao { justify-content: center; margin-top: 24px; }
${placa}:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .ad-hero-texto .ad-botao { border-color: var(--d-accent-ink); background: var(--d-accent-ink); color: var(--d-accent); }
${placa}:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .ad-hero-texto .ad-botao:hover { background: transparent; color: var(--d-accent-ink); }
${placa} .ad-hero-texto a:focus-visible { outline-color: var(--d-accent-ink); }
${placa}:not([data-cp-canto="reto"]) .ad-hero-texto { width: calc(100% - 20px); margin-top: 10px; border-radius: var(--cp-raio); }
${placa} .ad-slot-hero { justify-self: center; }
${placa} .ad-slot-hero .ad-gravura { height: 320px; min-height: 0; opacity: 1; }
${placa} .ad-slot-hero[data-ad-foto] { width: min(100% - 40px, 460px); margin: 0; aspect-ratio: 4 / 3; }

${ponta} .ad-hero .ad-hero-grade { grid-template-columns: minmax(0, 1fr); gap: 0; max-width: none; padding: 0; }
${ponta} .ad-hero-texto { order: 2; padding: 22px 20px 52px; text-align: left; }
${ponta}[data-cp-nome="longo"] .ad-slot-hero { height: clamp(120px, 46svh - 220px, 300px); }
${ponta} .ad-slot-hero { order: 1; justify-self: stretch; width: auto; height: clamp(150px, 46svh - 176px, 320px); margin: 0; overflow: hidden; border-radius: 0; aspect-ratio: auto; background: var(--d-bg-alt); }
${ponta} .ad-slot-hero :is(.ad-gravura, .ad-foto) { width: 100%; max-width: none; height: 100%; min-height: 0; object-fit: cover; opacity: 1; border-radius: inherit; }
${ponta} .ad-slot-hero .ad-gravura { object-position: 50% 0; }
${ponta} .ad-hero-cidade { margin-bottom: 10px; }
${ponta} .ad-hero-nome { padding-left: 18px; border-left: 6px solid var(--d-accent); }
${ponta} .ad-hero-p { margin-top: 14px; }
${ponta} .ad-hero-acao { margin-top: 18px; }
${ponta} .ad-hero .ad-hero-texto :is(.ad-hero-cidade, .ad-hero-acao) { justify-content: flex-start; margin-left: 0; }

/* O canto muda a silhueta de quem centraliza. Placa: cheia de borda a borda
   (reto), papel com filete na cor (suave) ou placa solta na cor (redondo). */
${placa}[data-cp-canto="suave"] .ad-hero-texto:not(#x) { background: var(--d-bg-alt); color: var(--d-text); }
${placa}[data-cp-canto="suave"] .ad-hero-texto::before { inset: 0; border: 6px double var(--d-accent); }
${placa}[data-cp-canto="suave"]:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .ad-hero-texto .ad-botao { border-color: var(--d-accent); background: var(--d-accent); color: var(--d-accent-ink); }
${placa}[data-cp-canto="suave"] .ad-hero-texto a:focus-visible { outline-color: var(--d-accent); }
/* Eixo: filete duplo (reto), faixa de cor (suave) ou etiqueta (redondo). */
${eixo}:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-hero-nome { padding: 24px 16px 6px; font-size: calc(min(clamp(40px, 9vw, 112px) * var(--porte), (100vw - 84px) / (var(--cp-palavra) * .64)) * var(--d-hero-escala)); }
${eixo}:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-hero-nome:not(:has(+ .ad-hero-rotulo)) { padding-bottom: 24px; border-radius: var(--cp-raio); }
${eixo}:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-hero-rotulo { margin-top: 0; padding: 8px 16px 22px; }
${eixo}[data-cp-canto="suave"] :is(.ad-hero-nome, .ad-hero-rotulo) { border: 0; background: var(--d-accent); color: var(--d-accent-ink); }
${eixo}[data-cp-canto="redondo"] :is(.ad-hero-nome, .ad-hero-rotulo) { border: 2px solid var(--d-accent); }
${eixo}[data-cp-canto="redondo"] .ad-hero-nome:has(+ .ad-hero-rotulo) { border-bottom: 0; }
${eixo}[data-cp-canto="redondo"] .ad-hero-rotulo { border-top: 0; }
${eixo}:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-hero-nome:has(+ .ad-hero-rotulo) { border-radius: var(--cp-raio) var(--cp-raio) 0 0; }
${eixo}:is([data-cp-canto="suave"], [data-cp-canto="redondo"]) .ad-hero-rotulo { border-radius: 0 0 var(--cp-raio) var(--cp-raio); }
/* Assinatura: a página lisa, ou sobre a faixa clara da casa. */
${assinatura}[data-cp-canto="suave"] .ad-hero { background: var(--d-bg-alt); }

@media (min-width: 900px) {
  ${placa} .ad-hero .ad-hero-grade { grid-template-columns: minmax(0, 1.9fr) minmax(0, 1fr); gap: 0; padding: 0; }
  ${placa} .ad-hero .ad-hero-texto { min-height: min(100svh - 74px, 760px); padding: 72px 64px; }
  ${placa} .ad-hero-texto::before { inset: 22px; }
  ${placa}:not([data-cp-canto="reto"]) .ad-hero-texto { width: calc(100% - 24px); min-height: min(100svh - 100px, 740px); margin: 12px 0 12px 24px; }
  ${placa} .ad-hero-nome { font-size: calc(min(104px * var(--porte), (62vw - 150px) / (var(--cp-palavra) * .6)) * var(--d-hero-escala)); }
  ${placa} .ad-slot-hero { padding-inline: 24px; }
  ${placa} .ad-slot-hero .ad-gravura { height: min(560px, 100svh - 180px); }
  ${placa} .ad-slot-hero[data-ad-foto] { width: calc(100% - 72px); padding: 0; aspect-ratio: 4 / 5; }
  ${ponta} .ad-hero .ad-hero-grade { grid-template-columns: minmax(0, 1fr) minmax(0, 1.15fr); min-height: min(100svh - 74px, 760px); align-items: stretch; }
  ${ponta} .ad-hero-texto { align-self: center; padding: 56px 72px; }
  ${ponta} .ad-slot-hero, ${ponta}[data-cp-nome="longo"] .ad-slot-hero { height: auto; }
  ${ponta} .ad-hero-nome { font-size: calc(min(96px * var(--porte), (53vw - 180px) / (var(--cp-palavra) * .6)) * var(--d-hero-escala)); }
}

/* Moldura nas duas: o recorte muda, a imagem continua de ponta a ponta. */
${ponta}[data-cp-moldura="arco"] .ad-slot-hero:not(#x) { display: block; width: auto; margin: 16px 20px 0; padding: 0; border-radius: 50% 50% 0 0 / 46% 46% 0 0; }
${ponta}[data-cp-moldura="fio"] .ad-slot-hero:not(#x) { width: auto; margin: 14px 30px 14px 16px; padding: 0; overflow: visible; }
${placa}[data-cp-moldura="arco"] .ad-slot-hero:not(#x) { width: min(100% - 40px, 300px); padding: 32px 24px 0; }
${placa}[data-cp-moldura="arco"] .ad-slot-hero[data-ad-foto]:not(#x) { padding: 0; aspect-ratio: 4 / 5; }
${placa}[data-cp-moldura="fio"] .ad-slot-hero:not([data-ad-foto], #x) { width: fit-content; margin: 0 14px 14px 0; padding: 22px 30px 0; }
@media (min-width: 900px) {
  ${ponta}[data-cp-moldura="arco"] .ad-slot-hero:not(#x) { margin: 40px 0 0 48px; border-radius: 50% 50% 0 0 / 34% 34% 0 0; }
  ${ponta}[data-cp-moldura="arco"] .ad-slot-hero .ad-gravura:not(#x) { padding: 36px 24px 0; object-fit: contain; object-position: 50% 100%; }
  ${ponta}[data-cp-moldura="fio"] .ad-slot-hero:not(#x) { margin: 40px 20px 56px 48px; }
  ${placa}[data-cp-moldura="fio"] .ad-slot-hero:not(#x) .ad-gravura { height: min(440px, 100svh - 260px); }
  ${placa}[data-cp-moldura="arco"] .ad-slot-hero:not(#x) .ad-gravura { height: min(440px, 100svh - 260px); min-height: 0; }
}
`;
