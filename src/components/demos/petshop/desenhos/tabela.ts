/**
 * `tabela`: letra estreita enorme e linhas grossas de lado a lado. Dois
 * bichos vêm recortados do fundo e ficam apoiados nas linhas. Os serviços são a
 * tabela inteira, e a linha marcada inverte de cor.
 */
export const TABELA_CSS = `
.pf { --av: .45; --fio: 4px solid var(--d-text); }
.pf .pf-secao { padding-block: var(--d-sec-y); }
.pf .pf-titulo { font-size: calc(clamp(3.6rem, 18vw, 9rem) * var(--letra)); font-weight: 900; line-height: .84; letter-spacing: -.01em; text-transform: uppercase; }
.pf h3 { font-size: calc(2.1rem * var(--letra)); font-weight: 800; line-height: .95; }
.pf .pf-lide { margin-top: .7rem; font-size: 1.1rem; }

.pf .pf-hero { display: flex; flex-direction: column; min-height: 100svh; padding-bottom: 5.2rem; }
.pf .pf-hero > :not(.pf-topo, .pf-amostra) { margin-inline: var(--goteira); }
.pf .pf-nome { --base: min(33vw, 17rem); font-weight: 900; line-height: .8; text-transform: uppercase; letter-spacing: calc(-.01em + var(--d-hero-espaco)); }
.pf .pf-nome-caixa { margin-top: .3rem; }
.pf .pf-hero-texto { margin-top: .9rem; }
.pf .pf-slogan { font-size: 1.15rem; font-weight: 700; line-height: 1.3; }
.pf .pf-fatos { margin-top: .3rem; }
/* O cachorro fica de pé na linha grossa; as três linhas de preço, ao lado. */
.pf .pf-amostra { position: relative; flex: 1 1 auto; display: grid; grid-template-columns: 50% 1fr; min-height: 17rem; margin-top: 1rem; padding-left: var(--goteira); border-block: var(--fio); overflow: hidden; }
.pf .pf-amostra ul { display: grid; grid-auto-rows: 1fr; }
.pf .pf-amostra li { display: grid; align-content: center; }
.pf .pf-amostra li + li { border-top: 2px solid var(--d-text); }
.pf .pf-amostra li { font-family: var(--d-display); font-weight: 800; font-size: max(1.05rem, calc(1.55rem * var(--letra))); line-height: 1; }
.pf .pf-amostra li { position: relative; grid-template-columns: 1fr auto; column-gap: .5rem; margin-left: calc(-1 * var(--goteira)); padding-left: var(--goteira); transition: background .15s, color .15s; }
.pf .pf-amostra li > * { grid-column: 1; }
.pf .pf-amostra li > .pf-visto { grid-area: 1 / 2 / 3 / 3; width: 1.4rem; height: 1.4rem; margin-right: .5rem; }
.pf .pf-amostra li:has(:checked) { background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-amostra .pf-preco { display: block; margin-top: .2rem; font-family: var(--d-corpo); font-size: 1rem; font-weight: 600; }
.pf .pf-amostra .pf-recorte, .pf .pf-amostra .pf-emoldurada { align-self: stretch; }
.pf .pf-amostra .pf-recorte img { inset: 0 auto auto 50%; width: auto; max-width: none; height: 122%; transform: translateX(-51%); object-position: 50% 0; }
@keyframes pf-sobe { from { transform: translateY(100%); } to { transform: none; } }
@media (prefers-reduced-motion: no-preference) {
  .pf:not([data-d-anim="nenhuma"]) .pf-amostra .pf-salta { animation: pf-sobe .9s cubic-bezier(.2, 1.1, .3, 1) both; }
}
.pf .pf-hero > .pf-acoes { margin-top: .9rem; }
.pf .pf-hero .pf-botao { width: 100%; }
.pf .pf-botao { font-family: var(--d-display); font-size: max(1.05rem, calc(1.65rem * var(--letra))); font-weight: 800; letter-spacing: .005em; }

/* A tabela. */
.pf .pf-servicos { padding-bottom: 0; }
.pf .pf-servicos-topo { position: relative; display: grid; grid-template-columns: 1fr 8.2rem; align-items: end; }
.pf .pf-servicos-topo > * { grid-column: 1; }
.pf .pf-servicos-topo > .pf-lide { margin: .5rem 0 1rem; }
.pf .pf-servicos-topo > .pf-senta { grid-area: 1 / 2 / 3 / 3; height: 11.5rem; }
.pf .pf-servicos-lista { margin-inline: calc(50% - 50vw); border-top: var(--fio); }
.pf .pf-servicos-lista li { display: grid; grid-template-columns: 1fr auto; column-gap: .6rem; row-gap: .3rem; align-items: start; padding: .85rem max(var(--goteira), calc(50vw - 38rem)) .9rem; border-bottom: 2px solid var(--d-text); transition: background .15s, color .15s; }
.pf .pf-servico-texto { display: contents; }
.pf .pf-servico-texto p { grid-area: 2 / 1; }
.pf .pf-servico-texto h3 { grid-area: 1 / 1; font-size: calc(clamp(2.4rem, 11.8vw, 5.4rem) * var(--letra)); font-weight: 900; line-height: .86; text-transform: uppercase; }
.pf .pf-servico-texto p { line-height: 1.3; }
.pf .pf-preco { display: grid; justify-items: end; }
.pf .pf-servicos-lista .pf-preco { grid-area: 2 / 2; }
.pf .pf-servicos-lista .pf-preco b { font-family: var(--d-display); font-size: max(1.05rem, calc(2rem * var(--letra))); font-weight: 900; line-height: .95; }
.pf .pf-visto { grid-area: 1 / 2; justify-self: end; align-self: center; box-sizing: border-box; width: 1.7rem; height: 1.7rem; border: 3px solid currentColor; }
.pf li:has(:checked) > .pf-visto { background: currentColor; box-shadow: inset 0 0 0 .2rem var(--d-bloco); }
.pf .pf-servicos-lista li:has(:checked) { background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-servicos .pf-acoes { margin-top: 1.3rem; }
.pf .pf-servicos .pf-botao { width: 100%; }
.pf .pf-celulas { display: grid; grid-template-columns: repeat(4, 1fr); margin: 1.8rem calc(50% - 50vw) 0; border-block: var(--fio); }
.pf .pf-celulas .pf-quadro { height: clamp(7rem, 32vw, 20rem); border-radius: 0; }
.pf .pf-celulas .pf-quadro + .pf-quadro { border-left: 4px solid var(--d-text); }

.pf .pf-escolhas { margin: 1.4rem calc(50% - 50vw) 0; border-top: var(--fio); }
.pf .pf-grupo { display: grid; border-bottom: 2px solid var(--d-text); }
.pf .pf-grupo legend { float: left; padding: .7rem var(--goteira) .4rem; font-weight: 700; }
.pf .pf-grupo > div { clear: both; display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; }
.pf .pf-grupo-servicos > div { grid-auto-flow: row; grid-template-columns: 1fr 1fr; padding: 0; border-top: 2px solid var(--d-text); }
.pf .pf-grupo-servicos .pf-opcao:nth-child(even) .pf-opcao-nome { border-left: 2px solid var(--d-text); }
.pf .pf-grupo-servicos .pf-opcao:nth-child(n+3) .pf-opcao-nome { border-top: 2px solid var(--d-text); }
.pf .pf-grupo-servicos .pf-opcao-nome { padding-left: var(--goteira); }
.pf .pf-opcao-nome { display: grid; align-items: center; min-height: 3rem; padding: .3rem .8rem; font-family: var(--d-display); font-size: max(1.05rem, calc(1.55rem * var(--letra))); font-weight: 800; line-height: .95; transition: background .15s, color .15s; }
.pf .pf-grupo:not(.pf-grupo-servicos) .pf-opcao-nome { min-height: 4.2rem; justify-items: center; font-size: calc(2.3rem * var(--letra)); font-weight: 900; border-top: 2px solid var(--d-text); }
.pf .pf-grupo:not(.pf-grupo-servicos) .pf-opcao + .pf-opcao .pf-opcao-nome { border-left: 2px solid var(--d-text); }
.pf .pf-opcao :checked + label .pf-opcao-nome { background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-envio { margin-top: 1.5rem; }
.pf .pf-mensagem { margin-top: .3rem; font-family: var(--d-display); font-size: calc(2.3rem * var(--letra)); font-weight: 800; line-height: .98; }
.pf .pf-envio .pf-botao { width: 100%; margin-top: 1.1rem; }

.pf .pf-faixa { padding: 0; background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-faixa-lista { padding: 1.2rem var(--goteira); font-family: var(--d-display); font-size: calc(clamp(2.3rem, 11vw, 4rem) * var(--letra)); font-weight: 800; line-height: 1; }
.pf .pf-faixa-lista li + li { margin-top: .35rem; }

.pf .pf-etapas { margin-top: 1.4rem; border-top: var(--fio); }
.pf .pf-etapa-texto { display: grid; grid-template-columns: 3.4rem 1fr; padding-block: .9rem; border-bottom: 2px solid var(--d-text); }
.pf .pf-passo { font-family: var(--d-display); font-size: calc(4rem * var(--letra)); font-weight: 900; line-height: .8; }
.pf .pf-item-texto { margin-top: .3rem; }
.pf .pf-item-sub { font-weight: 700; }

/* Células de foto entre linhas grossas, três a três. */
.pf .pf-galeria { background: var(--d-bg-elev); }
.pf .pf-galeria-lista { display: grid; grid-template-columns: repeat(3, 1fr); margin: 1rem calc(50% - 50vw) 0; border-top: var(--fio); }
.pf .pf-galeria-lista li { display: grid; align-content: start; border-bottom: var(--fio); }
.pf .pf-galeria-lista li:not(:nth-child(3n)) { border-right: var(--fio); }
.pf .pf-galeria-lista .pf-quadro { height: 41vw; }
.pf .pf-legenda { padding: .5rem .9rem; border-top: 2px solid var(--d-text); font-weight: 600; }
.pf .pf-galeria { padding-bottom: 0; }

.pf .pf-equipe-lista { margin-top: 1.4rem; border-top: var(--fio); }
.pf .pf-equipe-lista li { display: grid; grid-template-columns: 7rem 1fr; gap: 1rem; border-bottom: 2px solid var(--d-text); }
.pf .pf-equipe-lista .pf-quadro { min-height: 7.4rem; border-radius: 0; }
.pf .pf-equipe-texto { align-self: center; padding-block: .7rem; }

.pf .pf-saber { margin-top: 1.2rem; display: grid; gap: 1.2rem; }

.pf .pf-numeros-lista { display: grid; gap: .8rem; }
.pf .pf-numeros-lista li { display: flex; align-items: baseline; gap: .8rem; border-bottom: 2px solid var(--d-text); }
.pf .pf-numeros-lista b { font-family: var(--d-display); font-size: calc(4.6rem * var(--letra)); font-weight: 900; line-height: .9; }
.pf .pf-falas { margin-top: 1.4rem; border-top: var(--fio); }
.pf .pf-falas li { padding-block: 1.1rem; border-bottom: 2px solid var(--d-text); }
.pf .pf-falas blockquote { font-size: 1.25rem; line-height: 1.35; }
.pf .pf-fala-autor { display: grid; margin-top: .6rem; }

.pf .pf-ctaFinal { background: var(--d-bloco); color: var(--d-bloco-ink); }
.pf .pf-ctaFinal .pf-titulo { font-size: calc(clamp(4.6rem, 25vw, 15rem) * var(--letra)); line-height: .94; }
.pf .pf-ctaFinal .pf-botao { width: 100%; margin-top: 1.3rem; background: var(--d-bg); color: var(--d-text); }

.pf .pf-contato { padding-bottom: 1.6rem; }
.pf .pf-dados { margin-top: 1.2rem; border-top: var(--fio); }
.pf .pf-dados > div { padding-block: .7rem; border-bottom: 2px solid var(--d-text); }
.pf .pf-dados dd { font-family: var(--d-display); font-size: calc(1.8rem * var(--letra)); font-weight: 800; line-height: 1.02; }
.pf .pf-contato .pf-acoes { margin-top: 1.3rem; }
.pf .pf-rodape { margin-top: 1.8rem; }

@media (min-width: 1000px) {
  .pf .pf-hero { display: grid; grid-template-columns: 1.1fr 1fr; grid-template-rows: auto 1fr auto auto; min-height: min(100svh, 58rem); padding-bottom: 2.5rem; border-bottom: var(--fio); }
  .pf .pf-hero > .pf-topo { padding-right: var(--goteira); }
  .pf .pf-topo { grid-area: 1 / 1 / 2 / 3; }
  .pf .pf-nome-caixa { grid-area: 2 / 1; align-self: end; }
  .pf .pf-nome { --base: 17vw; }
  .pf .pf-hero-texto { grid-area: 3 / 1; }
  .pf .pf-slogan { font-size: 1.5rem; }
  .pf .pf-hero > .pf-acoes { grid-area: 4 / 1; }
  .pf .pf-hero .pf-botao { width: auto; padding-inline: 2.6rem; }
  .pf .pf-amostra { grid-area: 1 / 2 / 5 / 3; grid-template-columns: 36% 1fr; margin: 3rem 0 -2.5rem; border-bottom: 0; border-left: var(--fio); padding-left: 2rem; }
  .pf .pf-amostra .pf-recorte img { height: 108%; }
  .pf .pf-amostra ul { padding-bottom: 2rem; }
  .pf .pf-amostra li { font-size: calc(2.2rem * var(--letra)); }
  .pf .pf-servicos-topo { grid-template-columns: 1fr 16rem; }
  .pf .pf-servicos-topo > .pf-senta { height: 20rem; }
  .pf .pf-servicos-lista li { grid-template-columns: 1.3fr 1fr 13.5rem 1.7rem; column-gap: 2rem; align-items: center; }
  .pf .pf-servico-texto p { grid-area: 1 / 2; }
  .pf .pf-servicos-lista .pf-preco { grid-area: 1 / 3; }
  .pf .pf-visto { grid-area: 1 / 4; }
  .pf .pf-servicos-lista .pf-preco b { font-size: calc(3.6rem * var(--letra)); }
  .pf .pf-servicos .pf-botao, .pf .pf-envio .pf-botao { width: auto; padding-inline: 2.6rem; }
  .pf .pf-ficha { display: grid; grid-template-columns: 1.3fr 1fr; gap: 4rem; align-items: end; }
  .pf .pf-escolhas { margin-inline: 0; }
  .pf .pf-grupo legend { padding-inline: 0; }
  .pf .pf-grupo-servicos > div { grid-template-columns: 1fr 1fr; }
  .pf .pf-grupo-servicos .pf-opcao-nome { padding-left: .8rem; }
  .pf .pf-mensagem { font-size: calc(3.4rem * var(--letra)); line-height: .95; }
  .pf .pf-faixa-lista { display: flex; justify-content: space-around; gap: 2rem; }
  .pf .pf-faixa-lista li + li { margin: 0; }
  .pf .pf-galeria-lista .pf-quadro { height: 26vw; }
  .pf .pf-etapas, .pf .pf-equipe-lista { display: grid; grid-template-columns: 1fr 1fr; column-gap: 3rem; }
  .pf .pf-equipe-lista li { grid-template-columns: 12rem 1fr; }
  .pf .pf-equipe-lista .pf-quadro { min-height: 12rem; }
  .pf .pf-saber { grid-template-columns: repeat(4, 1fr); gap: 2.5rem; }
  .pf .pf-numeros-lista, .pf .pf-falas { grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr)); gap: 0 3rem; }
  .pf .pf-falas { display: grid; }
  .pf .pf-ctaFinal .pf-caixa { display: flex; align-items: end; justify-content: space-between; gap: 3rem; }
  .pf .pf-ctaFinal .pf-botao { flex: none; width: auto; padding-inline: 3rem; }
  .pf .pf-dados { display: grid; grid-template-columns: 1fr 1fr; column-gap: 3rem; }
}
`;
