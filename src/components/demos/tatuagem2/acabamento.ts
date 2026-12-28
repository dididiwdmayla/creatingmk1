import { PIGMENTO_ABERTURAS_CSS } from "./aberturas";

/**
 * O acabamento da `tatuagem-pigmento-vivo`: cinco decisões que valem da
 * abertura ao rodapé (ver ./formatos.ts). A matéria é tinta e papel de
 * decalque. Só entra na página com composição; sem ela, nenhum destes
 * seletores casa e a demo que já existe não muda.
 *
 * `!important` só onde o Skin escreve o raio ou a cor no próprio elemento.
 */
const ONDA =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='12' viewBox='0 0 56 12'%3E%3Cpath d='M0 6C7 1 21 1 28 6S49 11 56 6' fill='none' stroke='%23000' stroke-width='2.4'/%3E%3C/svg%3E\")";

export const PIGMENTO_ACABAMENTO_CSS = `${PIGMENTO_ABERTURAS_CSS}
/* ── Consertos que só valem com composição ─────────────────────────── */
.pv[data-cp] { --cp-toques: linear-gradient(90deg, var(--pv-mancha-1) 0 33.3%, var(--pv-mancha-2) 33.3% 66.6%, var(--pv-mancha-3) 66.6%); background: var(--d-bg); }
.pv[data-cp] :is(header a, .pv-contato a) { min-width: 44px; min-height: 44px; align-items: center; }
.pv[data-cp] header nav > a:not(.d-nav-cta) { display: inline-flex; }
/* O nome do negócio nunca passa da coluna, seja qual for a letra dele. */
.pv[data-cp] .pv-hero-nome-caixa { --cp-coluna: calc(100vw - 48px); --cp-hero: calc(min(clamp(var(--cp-menor, 2.75rem), 9vw, 7.5rem), var(--cp-coluna) / (var(--cp-palavra) * var(--pv-letra))) * var(--d-hero-escala)); }
.pv[data-cp] .pv-hero-nome-caixa :is(.pv-hero-nome, .pv-hero-fantasma) { font-size: var(--cp-hero) !important; }
.pv[data-cp-nome="curto"]:not([data-pv-abertura="cartela"]) .pv-hero-nome-caixa { --cp-menor: 4.1rem; }
.pv[data-cp][data-pv-abertura="medalhao"] .pv-hero-nome-caixa { --cp-coluna: calc(min(88vw, 34rem) - 4.25rem); }
.pv[data-cp][data-pv-abertura="medalhao"] .pv-hero-nome { max-width: none; }
.pv[data-cp] .pv-contato-nome { max-width: 100%; font-size: min(var(--cp-assina, 1.9rem), calc((100vw - 64px) / (var(--cp-palavra) * var(--pv-letra) + .3))); }
.pv[data-cp][data-pv-contato="assinatura"] .pv-contato-nome { --cp-assina: clamp(3rem, 8vw, 8rem); }
.pv[data-cp][data-pv-contato="recibo"] .pv-contato-nome { --cp-assina: clamp(2.4rem, 6vw, 5rem); }
@media (min-width: 48rem) { .pv[data-cp][data-pv-contato="recibo"] .pv-contato:not([data-sem-dados="true"]) .pv-contato-nome { font-size: min(var(--cp-assina), calc((100vw - 130px) * .3 / (var(--cp-palavra) * var(--pv-letra) + .3))); } }
.pv[data-cp][data-pv-contato="letreiro"] .pv-contato-nome { --cp-assina: clamp(3.5rem, 8vw, 8rem); font-size: min(var(--cp-assina), calc((100vw - 64px) / (var(--cp-palavra) * var(--pv-letra) * 1.2 + .3))); }
.pv[data-cp][data-pv-contato="colofao"] .pv-contato-nome { --cp-assina: clamp(3rem, 7vw, 6rem); }
.pv[data-cp] header a[href="#topo"] { min-width: 0; line-height: 1.12; font-size: clamp(.95rem, calc(26rem / var(--cp-letras)), 1.5rem); }
/* No tablet em pé, nome comprido e menu disputam a mesma linha: o menu cede. */
.pv[data-cp] header .pv-nav-ponto { flex: none; }
@media (min-width: 768px) { .pv[data-cp] header a[href="#topo"] { flex: 0 1 auto; min-width: min-content; margin-right: 16px; } }
@media (min-width: 768px) and (max-width: 1023px) {
  .pv[data-cp] header a[href="#topo"] { font-size: clamp(.95rem, calc(22rem / var(--cp-letras)), 1.5rem); }
  .pv[data-cp] header nav { gap: 8px; font-size: .75rem; line-height: 1.3; }
  .pv[data-cp] header nav > :is(a, .d-nav-cta) { min-width: min-content; padding-inline: 2px; overflow-wrap: normal; hyphens: none; }
  .pv[data-cp] header nav .d-nav-cta { padding-inline: 12px; }
}
.pv[data-cp] .d-cta-pill { display: inline-flex; align-items: center; min-height: 52px; }
.pv[data-cp] [data-cp-eixo="centro"] [class*="-cabeca"] { text-align: center; }
.pv[data-cp][data-pv-agendar="postal"] .pv-agendar { background: var(--d-bg-alt); }

.pv[data-cp] .pv-faq-pergunta { min-height: 44px; }
.pv[data-cp]:is([data-pv-artistas="bandeiras"], [data-pv-artistas="monogramas"], [data-pv-artistas="assinaturas"]) .pv-artista-subtitulo { color: color-mix(in srgb, var(--pv-artista-tinta) 70%, var(--d-text)) !important; }
.pv[data-cp]:not([data-pv-estilos="mostruario"]) .pv-estilo-numero, .pv[data-cp][data-pv-estilos="mostruario"] .pv-estilo-item:not(:last-child) .pv-estilo-numero { color: color-mix(in srgb, var(--pv-estilo-tinta) 60%, var(--d-text)); }
.pv[data-cp]:not([data-pv-estilos="mostruario"]) .pv-estilo-texto, .pv[data-cp][data-pv-estilos="mostruario"] .pv-estilo-item:not(:last-child) .pv-estilo-texto { color: color-mix(in srgb, var(--d-muted) 40%, var(--d-text)); }

/* O título do cartão cabe na maior palavra do comércio, em qualquer letra. */
.pv[data-cp] .pv-estilo-cartao { container-type: inline-size; }
.pv[data-cp] .pv-estilo-titulo { font-size: min(var(--cp-titulo, 2rem), calc(100cqi / (var(--pv-palavra) * var(--pv-letra)))); }
.pv[data-cp][data-pv-estilos="bento"] .pv-estilo-item .pv-estilo-texto { color: var(--d-text); }
/* No escuro, a cor do site vermelha apaga a palavra colorida do nome em cima da mancha. */
.pv[data-cp][data-pv-variante="meia-noite"][data-pv-abertura="mancha"] .pv-hero-nome em { color: color-mix(in srgb, var(--d-accent) 78%, var(--d-text)) !important; }
.pv[data-cp][data-pv-estilos="bento"] .pv-estilo-item:first-child .pv-estilo-titulo { --cp-titulo: clamp(2.6rem, 6vw, 5rem); max-width: none; }
@media (min-width: 48rem) {
  .pv[data-cp][data-pv-estilos="bento"] .pv-estilo-item:last-child:nth-child(3n + 2) { grid-column: span 8; }
  .pv[data-cp][data-pv-estilos="bento"] .pv-estilo-item:last-child:nth-child(3n + 4) { grid-column: 1 / -1; }
}
.pv[data-cp][data-pv-estilos="mostruario"] .pv-estilo-cartao { padding: clamp(1.1rem, 1.6vw, 1.75rem); }
.pv[data-cp][data-pv-estilos="mostruario"] .pv-estilo-item, .pv[data-cp][data-pv-estilos="mostruario"] .pv-estilo-cartao { height: 100%; }

/* Discos: o nome dentro, o texto embaixo (na página nada some). */
.pv[data-cp][data-pv-estilos="paleta"] .pv-estilo-cartao { display: grid; grid-template-columns: minmax(0, 1fr); justify-items: center; aspect-ratio: auto; padding: 0; overflow: visible; border: 0; border-radius: 0; background: none; }
.pv[data-cp][data-pv-estilos="paleta"] .pv-estilo-cartao::before { content: ""; display: block; position: static; grid-area: 1 / 1; width: 100%; max-width: 15rem; aspect-ratio: 1; border: 2px solid var(--pv-estilo-tinta); border-radius: 50%; background: color-mix(in srgb, var(--d-card-blob) 20%, var(--d-bg-elev)); transform: none; mix-blend-mode: normal; }
.pv[data-cp][data-pv-estilos="paleta"] .pv-estilo-copy { display: contents; }
.pv[data-cp][data-pv-estilos="paleta"] .pv-estilo-titulo { grid-area: 1 / 1; z-index: 1; align-self: center; max-width: 84%; --cp-titulo: clamp(1.15rem, 2vw, 1.75rem); font-size: min(var(--cp-titulo), calc(min(100cqi, 15rem) * .8 / (var(--pv-palavra) * var(--pv-letra)))); }
.pv[data-cp][data-pv-estilos="paleta"] .pv-estilo-numero { grid-area: 1 / 1; z-index: 1; align-self: start; position: static; margin-top: calc(min(100cqi, 15rem) * .13); transform: none; }
.pv[data-cp][data-pv-estilos="paleta"] .pv-estilo-texto { display: block; max-width: 24ch; margin-top: .9rem; }

.pv[data-cp][data-pv-estilos="baralho"] .pv-estilo-titulo { --cp-titulo: clamp(1.9rem, 3vw, 2.6rem); --pv-letra: .46; }
.pv[data-cp][data-pv-estilos="baralho"] .pv-estilo-cartao { padding: clamp(1.2rem, 2vw, 1.75rem); }
/* A carta de cima cobre a borda da de baixo, nunca o texto. */
@media (max-width: 47.999rem) { .pv[data-cp][data-pv-estilos="baralho"] .pv-estilo-item:not(:last-child) .pv-estilo-cartao { padding-bottom: 4.75rem; } }
@media (min-width: 48rem) { .pv[data-cp][data-pv-estilos="baralho"] .pv-estilo-item:not(:last-child) .pv-estilo-cartao { padding-right: 2.6rem; } }

/* Preço grande não sai da forma. */
.pv[data-cp][data-pv-investimento="gotas"] .pv-investimento-item { container-type: inline-size; flex-direction: column; align-items: flex-start; justify-content: center; gap: .9rem; min-height: 15rem; padding: clamp(2rem, 4vw, 3.25rem) clamp(1.9rem, 4.5vw, 3.75rem); border-radius: var(--cp-gota, 3rem 5rem 3.5rem 5.5rem / 4rem 3rem 5rem 3.5rem); }
.pv[data-cp][data-pv-investimento="gotas"] .pv-investimento-preco { font-size: min(clamp(2rem, 4vw, 3.6rem), calc(100cqi / (11 * var(--pv-letra)))); line-height: 1.05; border-radius: 0; box-shadow: none; white-space: normal; }
.pv[data-cp][data-pv-investimento="gotas"] .pv-investimento-item:last-child:nth-child(even) { grid-column: auto; width: 100%; }

.pv[data-cp][data-pv-investimento="gotas"] .pv-investimento-item:nth-child(3n + 2) { transform: none; }
@media (min-width: 64rem) { .pv[data-cp][data-pv-investimento="gotas"] .pv-investimento-item:nth-child(3n + 2) { transform: translateY(1.2rem); } }

/* Régua: cada serviço tem a sua escala, e a marca anda do menor ao maior preço. */
.pv[data-cp][data-pv-investimento="regua"] .pv-investimento-lista { display: grid; gap: 0; height: auto; margin: 0; padding: 0; border: 0; }
.pv[data-cp][data-pv-investimento="regua"] .pv-investimento-lista::before, .pv[data-cp][data-pv-investimento="regua"] .pv-investimento-lista::after { display: none; }
.pv[data-cp][data-pv-investimento="regua"] .pv-investimento-item:nth-child(n) { position: relative; inset: auto; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: baseline; gap: .5rem 1.5rem; width: 100%; min-height: 0; padding: 1.1rem 0 3rem; border: 0; transform: none; }
.pv[data-cp][data-pv-investimento="regua"] .pv-investimento-item:nth-child(n)::after { content: ""; display: block; position: absolute; inset: auto 0 1.35rem; width: auto; height: 6px; border-radius: 0; background: linear-gradient(90deg, var(--pv-item-mancha) calc(var(--pv-preco-pos) * 1%), color-mix(in srgb, var(--d-text) 16%, transparent) 0); }
.pv[data-cp][data-pv-investimento="regua"] .pv-investimento-item:nth-child(n)::before { top: auto; bottom: calc(1.35rem + 3px); left: calc(var(--pv-preco-pos) * 1%); width: 22px; height: 22px; border: 4px solid var(--d-bg); background: var(--pv-item-tinta); box-shadow: none; transform: translate(-50%, 50%); }
.pv[data-cp][data-pv-investimento="regua"] .pv-investimento-item[data-preco-sem-valor="true"]:nth-child(n)::before { display: none; }
.pv[data-cp][data-pv-investimento="regua"] .pv-investimento-item[data-preco-sem-valor="true"]:nth-child(n)::after { background: repeating-linear-gradient(90deg, color-mix(in srgb, var(--d-text) 30%, transparent) 0 10px, transparent 10px 20px); }
.pv[data-cp][data-pv-investimento="regua"] .pv-investimento-preco { order: 0; font-family: var(--d-display); font-size: clamp(1.1rem, 2vw, 1.6rem); font-weight: 400; border-radius: 0; box-shadow: none; text-align: right; }

.pv[data-cp][data-pv-investimento="etiquetas"] .pv-investimento-item { flex-direction: column; align-items: flex-start; justify-content: flex-start; min-height: 13rem; transform: rotate(-1.4deg); }
.pv[data-cp][data-pv-investimento="etiquetas"] .pv-investimento-item:nth-child(even) { transform: rotate(1.4deg); }
.pv[data-cp][data-pv-investimento="etiquetas"] .pv-investimento-preco { color: color-mix(in srgb, var(--pv-item-tinta) 60%, var(--d-text)) !important; font-size: 1.3rem; border-radius: 0; box-shadow: none; white-space: normal; }
.pv[data-cp][data-pv-investimento="etiquetas"] .pv-investimento-desc { color: color-mix(in srgb, var(--d-muted) 70%, var(--d-text)); }

@media (max-width: 47.999rem) {
  .pv[data-cp][data-pv-investimento="regua"] .pv-investimento-item:nth-child(n) { grid-template-columns: minmax(0, 1fr); }
  .pv[data-cp][data-pv-investimento="regua"] .pv-investimento-preco { text-align: left; }
}

@media (min-width: 48rem) and (max-width: 63.999rem) { .pv[data-cp][data-pv-investimento="etiquetas"] .pv-investimento-lista { grid-template-columns: repeat(2, minmax(0, 1fr)); } }

/* Vitrine e recortes no celular: a última peça não sobra sozinha. */
@media (max-width: 47.999rem) {
  .pv[data-cp][data-pv-portfolio="vitrine"] .pv-portfolio-item:last-child:nth-child(even) { grid-column: 1 / -1; }
  .pv[data-cp][data-pv-portfolio="vitrine"] .pv-portfolio-item:last-child:nth-child(even) .pv-portfolio-foto { aspect-ratio: 16 / 10; }
  .pv[data-cp][data-pv-abertura="cartela"] .pv-hero { padding: 32svh 0 5.5rem; }
  .pv[data-cp][data-pv-abertura="cartela"] .pv-hero-mancha { height: 32svh; }
  .pv[data-cp-nome="longo"][data-pv-abertura="cartela"] .pv-hero { padding-top: 21svh; }
  .pv[data-cp-nome="longo"][data-pv-abertura="cartela"] .pv-hero-mancha { height: 21svh; }
  /* No alto do celular, nome que não é curto fica com a linha toda: o convite é o mesmo da abertura. */
  .pv[data-cp]:not([data-cp-nome="curto"]) header > div > .d-nav-cta { display: none; }
  /* O botão principal fica acima do WhatsApp em tela baixa. */
  .pv[data-cp][data-pv-abertura="medalhao"] .pv-hero { padding-block: 5.5rem 6.5rem; }
  .pv[data-cp][data-pv-abertura="medalhao"] .pv-hero-nome-caixa { min-height: min(80vw, 29rem, 42svh); padding: 2.75rem 1.5rem; }
}

/* Preço sem o fundo de pílula quando a forma já é a do cartão. */
.pv[data-cp]:not([data-pv-investimento="selos"]) .pv-investimento-preco { background: none !important; }
.pv[data-cp][data-pv-investimento="selos"] .pv-investimento-preco { padding: .4rem; font-size: .8rem; line-height: 1.25; color: color-mix(in srgb, var(--pv-item-tinta) 65%, var(--d-text)) !important; }
.pv[data-cp][data-pv-abertura="cartela"] .pv-hero-etiqueta { padding-top: 1.75rem; }

/* A folha da frente fica na frente: as outras duas aparecem por trás dela. */
.pv[data-cp][data-pv-manifesto="pilha"] .pv-manifesto-quadro { border: 0; background: none; box-shadow: none; }
.pv[data-cp][data-pv-manifesto="pilha"] .pv-manifesto-quadro::before { content: ""; position: absolute; inset: 0; z-index: 1; border: var(--pv-forma-borda); border-radius: var(--d-radius); background: var(--d-bg-elev); box-shadow: var(--pv-forma-sombra); }
@media (max-width: 47.999rem) { .pv[data-cp][data-pv-variante="meia-noite"][data-pv-manifesto="pilha"] .pv-manifesto-texto [data-w] { font-size: 1.7rem; } }

/* Etapas: o número tem o lugar dele, e a onda é só do desenho em onda. */
.pv[data-cp]:not([data-pv-processo="onda"]) .pv-processo-onda { display: none; }
@media (min-width: 48rem) and (max-width: 63.999rem) {
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-onda { display: none; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-corpo { padding-block: 0; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-lista { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3rem; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-item:nth-child(n) { transform: none; }
}
@media (max-width: 63.999rem) {
  .pv[data-cp] .pv-hero-traco { inset: auto 0 0; height: 4rem; overflow: visible; }
  .pv[data-cp][data-pv-abertura="sobreposicao"] .pv-hero-traco { display: none; }
}
@media (min-width: 64rem) {
  /* O traço fica do lado livre do nome, sem riscar o que se lê. */
  .pv[data-cp] .pv-hero-traco { left: 52%; width: 48%; }
  /* Duas fileiras e a onda no vão entre elas. */
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-corpo { padding-block: 0; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-lista { grid-template-rows: 1fr 1fr; row-gap: 5rem; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-item:nth-child(n) { transform: none; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-item:nth-child(odd) { grid-row: 1; align-self: end; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-item:nth-child(even) { grid-row: 2; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-item:nth-child(1) { grid-column: 1; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-item:nth-child(2) { grid-column: 2; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-item:nth-child(3) { grid-column: 3; }
  .pv[data-cp][data-pv-processo="onda"] .pv-processo-item:nth-child(4) { grid-column: 4; }
}
/* Sem a trilha pinada (tablet, movimento reduzido), ela rola de lado dentro da tela. */
.pv[data-cp][data-pv-portfolio="trilha"] .pv-portfolio-lista.overflow-x-auto { width: auto; max-width: 100%; }
.pv[data-cp] .pv-depoimento-estrelas { color: color-mix(in srgb, var(--pv-depoimento-tinta) 65%, var(--d-text)) !important; }
.pv[data-cp][data-pv-processo="camadas"] .pv-processo-titulo { min-height: 2.9rem; margin-bottom: .5rem; }
.pv[data-cp][data-pv-processo="quadrinhos"] .pv-processo-numero { justify-content: flex-start; box-shadow: none; }
@media (max-width: 47.999rem) {
  .pv[data-cp][data-pv-processo="ciclo"] .pv-processo-item:nth-child(n) { text-align: center; }
  .pv[data-cp][data-pv-processo="ciclo"] .pv-processo-item:nth-child(n) .pv-processo-numero { margin-inline: auto; }
  .pv[data-cp][data-pv-agendar="postal"] .pv-agendar-conteudo::after { bottom: 1.25rem; height: 3rem; }
}
.pv[data-cp][data-pv-agendar="postal"] .d-cta-pill { background: var(--d-text); color: var(--d-bg); }
.pv[data-cp][data-pv-agendar="postal"] .d-cta-pill:hover { background: var(--d-accent); color: var(--d-accent-ink); }

/* ── Divisória ─────────────────────────────────────────────────────── */
.pv[data-cp-divisoria] .pv-investimento { border: 0; }
.pv[data-cp-divisoria]:not([data-pv-investimento="etiquetas"]) .pv-investimento { background: none; }
.pv[data-cp-divisoria][data-pv-contato="letreiro"] .pv-contato { border-top: 0; }
.pv[data-cp-divisoria="fio"] [data-cp-eixo]:not([data-d-secao="hero"])::before { content: ""; display: block; width: min(76rem, 100% - 3rem); height: 12px; margin-inline: auto; background: var(--d-text); -webkit-mask: ${ONDA} 0 50% / 56px 12px repeat-x; mask: ${ONDA} 0 50% / 56px 12px repeat-x; }
.pv[data-cp-divisoria="traco"] [data-cp-eixo]:not([data-d-secao="hero"])::before { content: ""; display: block; width: 120px; height: 12px; margin-left: clamp(1.5rem, 5vw, 4.5rem); background: var(--cp-toques); border-radius: var(--cp-raio-botao, 0px); }
.pv[data-cp-divisoria="traco"] [data-cp-eixo="centro"]:not([data-d-secao="hero"])::before { margin-inline: auto; }
.pv[data-cp-divisoria] [data-cp-fundo="cor"]::before, .pv[data-cp-divisoria] [data-cp-fundo="cor"] + [data-cp-eixo]::before, .pv[data-cp-divisoria] [data-cp-fundo="alto"]::before { display: none !important; }
.pv[data-cp-divisoria="faixa"] { --cp-faixa: color-mix(in srgb, var(--d-bg-alt) 90%, var(--pv-mancha-2)); }
.pv[data-cp-divisoria="faixa"] [data-cp-faixa] { --d-bg: var(--cp-faixa); background: var(--d-bg); }
/* Sobre a faixa a pastilha do número perde o véu: tom sobre tom caía a 4,2. */
.pv[data-cp-divisoria="faixa"][data-pv-processo="ciclo"] [data-cp-faixa] .pv-processo-numero { background: var(--d-bg-elev); }

/* ── Canto (o raio das caixas é --d-radius, escrito no Skin) ───────── */
.pv[data-cp-canto="reto"] { --cp-raio: 0px; --cp-raio-botao: 0px; --cp-gota: 0px; }
.pv[data-cp-canto="suave"] { --cp-raio: 16px; --cp-raio-botao: 14px; --cp-gota: 16px; }
.pv[data-cp-canto="redondo"] { --cp-raio: 34px; --cp-raio-botao: 999px; }
.pv[data-cp-canto] { --pv-forma-raio: var(--cp-raio); }
.pv[data-cp-canto] :is(.d-cta-pill, .d-nav-cta) { border-radius: var(--cp-raio-botao); }
.pv[data-cp-canto][data-pv-estilos="bento"] .pv-estilo-cartao,
.pv[data-cp-canto][data-pv-faq="fichas"] .pv-faq-item,
.pv[data-cp-canto][data-pv-depoimentos="bilhetes"] .pv-depoimento,
.pv[data-cp-canto][data-pv-processo="camadas"] .pv-processo-item,
.pv[data-cp-canto][data-pv-manifesto="carta"] .pv-manifesto-quadro,
.pv[data-cp-canto]:is([data-pv-agendar="talao"], [data-pv-agendar="postal"]) .pv-agendar-conteudo { border-radius: var(--cp-raio); }
.pv[data-cp-canto][data-pv-manifesto="carta"] .pv-manifesto-quadro { overflow: hidden; }
.pv[data-cp-canto="reto"][data-pv-depoimentos="conversa"] .pv-depoimento:nth-child(n) { border-radius: 0; }
.pv[data-cp-canto="redondo"][data-pv-depoimentos="conversa"] .pv-depoimento { border-radius: 2.2rem 2.2rem 2.2rem .3rem; }
.pv[data-cp-canto="redondo"][data-pv-depoimentos="conversa"] .pv-depoimento:nth-child(even) { border-radius: 2.2rem 2.2rem .3rem 2.2rem; }
.pv[data-cp-canto][data-pv-depoimentos="caderno"] .pv-depoimentos-lista { border-radius: var(--cp-raio); overflow: hidden; }
.pv[data-cp-canto]:is([data-cp-canto="suave"], [data-cp-canto="redondo"])[data-pv-processo="quadrinhos"] .pv-processo-item:nth-child(n) { clip-path: none; border-radius: var(--cp-raio); }
.pv[data-cp-canto]:is([data-cp-canto="suave"], [data-cp-canto="redondo"])[data-pv-artistas="bandeiras"] .pv-artistas-lista { gap: 1rem; }
.pv[data-cp-canto]:is([data-cp-canto="suave"], [data-cp-canto="redondo"])[data-pv-artistas="bandeiras"] .pv-artista-cartao { border-left: 0; border-radius: var(--cp-raio); }
.pv[data-cp-canto][data-pv-portfolio="mesa"] .pv-portfolio-item { border-radius: min(var(--cp-raio), 22px); }
.pv[data-cp-canto][data-pv-contato="recibo"] .pv-contato { border-radius: var(--cp-raio); }
.pv[data-cp-canto="reto"][data-pv-agendar="gota"] .pv-agendar-conteudo { border-radius: 0; }
.pv[data-cp-canto="suave"][data-pv-agendar="gota"] .pv-agendar-conteudo { border-radius: 2.5rem; }
.pv[data-cp-canto="reto"][data-pv-manifesto="circulo"] .pv-manifesto-quadro { border-radius: 50%; }
.pv[data-cp-canto="reto"] :is(.pv-artista-monograma, .pv-processo-numero) { border-radius: 0; }
.pv[data-cp-canto="suave"] :is(.pv-artista-monograma, .pv-processo-numero) { border-radius: 16px; }
.pv[data-cp-canto] .pv-portfolio-foto { border-radius: var(--cp-raio) !important; }
.pv[data-cp-canto][data-pv-portfolio="mesa"] .pv-portfolio-foto { border-radius: min(var(--cp-raio), 14px) !important; }

/* ── Rótulo ────────────────────────────────────────────────────────── */
.pv[data-cp-rotulo] .pv-etiqueta { display: flex; align-items: center; gap: .9rem; width: fit-content; }
.pv[data-cp-rotulo] [data-cp-eixo="centro"] .pv-etiqueta { margin-inline: auto; }
.pv[data-cp-rotulo] .pv-etiqueta-n { display: none; }
.pv[data-cp-rotulo="numerado"] .pv-etiqueta-n { display: inline; font-family: var(--d-display); font-size: 3.1rem; font-weight: 400; line-height: .9; letter-spacing: -.02em; color: var(--d-accent-texto, var(--d-accent)); }
.pv[data-cp-rotulo="capsula"] .pv-etiqueta { padding: .55rem 1rem; border-radius: var(--cp-raio-botao, 999px); background: var(--d-text); color: var(--d-bg); letter-spacing: .1em; }
.pv[data-cp-rotulo="italico"] .pv-etiqueta { font-family: var(--font-pv-manuscrita), var(--d-serif); font-size: 2rem; font-weight: 600; line-height: 1; letter-spacing: 0; text-transform: none; color: var(--d-accent-texto, var(--d-accent)); }
.pv[data-cp-rotulo="traco"] .pv-etiqueta::before { content: ""; flex: none; width: 56px; height: 12px; background: var(--pv-mancha-1); border-radius: var(--cp-raio-botao, 0px); }

/* ── Botão. Sobre campo de cor, a tinta é a do campo. ──────────────── */
.pv[data-cp-botao] { --cp-tinta: var(--d-text); }
.pv[data-cp-botao] [data-cp-fundo="cor"] { --cp-tinta: var(--pv-campo-texto); }
.pv:is([data-cp-botao="contorno"], [data-cp-botao="sublinhado"]) .pv-agendar-mancha { display: none; }
.pv[data-cp-botao="contorno"][data-pv-agendar] .d-cta-pill { border: 3px solid var(--cp-tinta); background: transparent; color: var(--cp-tinta); }
.pv[data-cp-botao="contorno"][data-pv-agendar] .d-cta-pill:hover { background: var(--cp-tinta); color: var(--d-bg); }
.pv[data-cp-botao="contorno"] .d-nav-cta { border: 2px solid var(--d-text); background: transparent; color: var(--d-text); }
.pv[data-cp-botao="contorno"] .d-nav-cta:hover { color: var(--d-accent-ink); }
.pv[data-cp-botao="sublinhado"][data-pv-agendar] .d-cta-pill { padding: 10px 2px 8px; border-bottom: 5px solid var(--cp-tinta); border-radius: 0; background: transparent; color: var(--cp-tinta); font-size: 1.2rem; }
.pv[data-cp-botao="sublinhado"] .d-cta-pill::after { content: "→" / ""; margin-left: .6em; }
.pv[data-cp-botao="sublinhado"] .d-nav-cta { padding: 8px 2px 4px; border-bottom: 3px solid var(--d-text); border-radius: 0; background: transparent; color: var(--d-text); }
.pv[data-cp-botao="sublinhado"] .d-nav-cta-grad { display: none; }

/* ── Moldura das fotos do portfólio ────────────────────────────────── */
.pv[data-cp-moldura="arco"] .pv-portfolio-foto { border-radius: 999px 999px 0 0 !important; clip-path: none !important; }
.pv[data-cp-moldura="fio"] .pv-portfolio-foto { overflow: visible; clip-path: none !important; }
.pv[data-cp-moldura="fio"] .pv-portfolio-foto img { border-radius: inherit; }
.pv[data-cp-moldura="fio"] .pv-portfolio-foto::after { content: ""; position: absolute; inset: 10px -10px -10px 10px; z-index: 1; border: 3px solid var(--d-text); border-radius: inherit; pointer-events: none; }
.pv[data-cp-moldura="fio"] .pv-portfolio-legenda { margin-top: 1.25rem; }
`;
