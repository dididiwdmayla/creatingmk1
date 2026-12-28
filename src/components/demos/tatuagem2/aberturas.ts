/**
 * Aberturas que nenhuma personalidade tem de origem: nasceram para a
 * composição. Só entram na página com composição.
 *
 * banho:  a tela inteira na tinta do estúdio, com o nome ocupando a largura;
 * discos: o nome no alto e três formas de tinta crua subindo do rodapé.
 */
const banho = '.pv[data-cp][data-pv-abertura="banho"]';
const medalhao = '.pv[data-cp][data-pv-abertura="medalhao"]';
const solta = '.pv[data-cp]:is([data-pv-abertura="mancha"], [data-pv-abertura="sobreposicao"])';
const discos = '.pv[data-cp][data-pv-abertura="discos"]';

export const PIGMENTO_ABERTURAS_CSS = `
${banho} .pv-hero { --d-text: var(--cp-banho-tinta, var(--d-accent-ink)); --d-muted: var(--cp-banho-tinta, var(--d-accent-ink)); --d-accent-texto: var(--cp-banho-tinta, var(--d-accent-ink)); --d-pigment: var(--cp-banho-tinta, var(--d-accent-ink)); --pv-mancha-1: var(--cp-banho-tinta, var(--d-accent-ink)); --cp-tinta: var(--cp-banho-tinta, var(--d-accent-ink)); justify-content: flex-end; min-height: 100svh; padding-block: 7rem 9rem; background: var(--cp-banho, var(--d-accent)); color: var(--cp-banho-tinta, var(--d-accent-ink)); }
${banho} header { background: var(--d-bg); }
${banho} :is(.pv-hero-mancha, .pv-hero-traco) { display: none; }
${banho} .pv-hero .pv-hero-nome-caixa { width: 100%; max-width: none; --cp-menor: 8.5rem; --cp-hero: calc(min(clamp(var(--cp-menor), 17vw, 15rem), 58svh / var(--cp-linhas, 2), var(--cp-coluna) / (var(--cp-palavra) * var(--pv-letra) * 1.14)) * var(--d-hero-escala)); }
${banho} .pv-hero-nome { max-width: none; line-height: .92; }
${banho} .pv-hero-nome :is(em, span) { color: inherit !important; }
${banho}:not([data-cp-rotulo="capsula"]) .pv-hero :is(.pv-hero-etiqueta, .pv-hero-etiqueta *) { color: var(--cp-banho-tinta, var(--d-accent-ink)) !important; }
${banho}[data-cp-rotulo="capsula"] .pv-hero :is(.pv-hero-etiqueta, .pv-hero-etiqueta *) { color: var(--cp-banho, var(--d-accent)) !important; }
${banho}:not([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .pv-hero .d-cta-pill { background: var(--cp-banho-tinta, var(--d-accent-ink)); color: var(--cp-banho, var(--d-accent)); }

${discos} .pv-hero { justify-content: flex-start; min-height: 100svh; padding-block: 6.5rem 56vw; }
${discos} .pv-hero-traco { display: none; }
${discos} .pv-hero-mancha { display: block; top: auto; right: auto; bottom: -17vw; width: 58vw; height: 58vw; filter: none; overflow: hidden; }
${discos} .pv-hero-mancha .d-blob { border-radius: 50%; background: var(--cp-disco); mix-blend-mode: normal; opacity: 1; animation: none; }
${discos} .pv-hero-mancha-a { left: -13vw; --cp-disco: var(--pv-mancha-1); }
${discos} .pv-hero-mancha-b { left: 21vw; bottom: -5vw; z-index: 1; --cp-disco: var(--pv-mancha-2); }
${discos} .pv-hero-mancha-c { left: 55vw; --cp-disco: var(--pv-mancha-3); }

/* O canto muda a silhueta: reto, a tela inteira na cor; suave, a tela em tinta
   preta; redondo, a cor vira um cartaz arredondado, solto na página. */
${banho}[data-cp-canto="suave"] { --cp-banho: var(--d-text); --cp-banho-tinta: var(--d-bg); }
${banho}[data-cp-canto="redondo"] .pv-hero { margin: 12px; min-height: calc(100svh - 24px); border-radius: 34px; }

/* No medalhão também: moldura de quadro, de azulejo ou o círculo de sempre. */
${medalhao}:is([data-cp-canto="reto"], [data-cp-canto="suave"]) .pv-hero-arco { animation: none; }
${medalhao}[data-cp-canto="reto"] :is(.pv-hero-nome-caixa, .pv-hero-arco) { border-radius: 0; }
${medalhao}[data-cp-canto="suave"] :is(.pv-hero-nome-caixa, .pv-hero-arco) { border-radius: 44px; }

/* Mancha e folhas: o nome sobe com a cor embaixo, ou desce com a cor em cima. */
${solta}[data-cp-canto="reto"] .pv-hero { justify-content: flex-start; padding-block: 8.5rem 48vw; }
${solta}[data-cp-canto="reto"] .pv-hero-mancha-a { top: auto; right: -10vw; bottom: 4vw; left: auto; }
${solta}[data-cp-canto="reto"] .pv-hero-mancha-b { top: auto; right: auto; bottom: -8vw; left: -12vw; }
${solta}[data-cp-canto="suave"] .pv-hero { justify-content: flex-end; padding-block: 56vw 9rem; }
${solta}[data-cp-canto="suave"] .pv-hero-mancha-a { top: 2rem; right: auto; bottom: auto; left: 4vw; }
${solta}[data-cp-canto="suave"] .pv-hero-mancha-b { top: 30vw; right: 2vw; bottom: auto; left: auto; }

${discos}[data-cp-canto="reto"] :is(.pv-hero-mancha, .pv-hero-mancha .d-blob) { border-radius: 0; }
${discos}[data-cp-canto="suave"] :is(.pv-hero-mancha, .pv-hero-mancha .d-blob) { border-radius: 50% 50% 0 0; }

@media (min-width: 48rem) {
  ${banho} .pv-hero { padding-block: 8rem 5rem; }
  /* Nome comprido cede no corpo da letra, e não na altura da tela. */
  ${banho}[data-cp-nome="longo"] .pv-hero .pv-hero-nome-caixa { --cp-hero: calc(min(8vw, 13svh, var(--cp-coluna) / (var(--cp-palavra) * var(--pv-letra) * 1.14)) * var(--d-hero-escala)); }
  .pv[data-cp-nome="longo"][data-pv-abertura="cartela"] .pv-hero { padding-top: 34svh; }
  .pv[data-cp-nome="longo"][data-pv-abertura="cartela"] .pv-hero-mancha { height: 34svh; }
  .pv[data-cp-nome="longo"][data-pv-abertura="cartela"] .pv-hero-nome-caixa { --cp-hero: calc(min(7vw, 11svh, var(--cp-coluna) / (var(--cp-palavra) * var(--pv-letra))) * var(--d-hero-escala)); }
  /* Medida em vw empurra o nome para fora da tela larga: aqui quem manda é a altura. */
  ${solta}[data-cp-canto="reto"] .pv-hero { padding-block: 8.5rem 5rem; }
  ${solta}[data-cp-canto="suave"] .pv-hero { padding-block: 7rem 5.5rem; }
  ${solta}[data-cp-canto="suave"] .pv-hero-mancha-a { top: 6rem; left: 40vw; }
  ${solta}[data-cp-canto="suave"] .pv-hero-mancha-b { top: 22vw; }
  ${discos} .pv-hero { justify-content: center; padding-block: 8rem 5rem; }
  ${discos} .pv-hero-conteudo { max-width: none; padding-right: 48%; }
  ${discos} .pv-hero-nome-caixa { --cp-coluna: 46vw; }
  ${discos} .pv-hero-mancha { width: 27vw; height: 27vw; }
  ${discos} .pv-hero-mancha-a { left: 56vw; bottom: 34svh; }
  ${discos} .pv-hero-mancha-b { left: 74vw; bottom: 22svh; }
  ${discos} .pv-hero-mancha-c { left: 60vw; bottom: 2svh; }
}
`;
