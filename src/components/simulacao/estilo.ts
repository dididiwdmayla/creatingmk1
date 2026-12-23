import type { CSSProperties } from "react";

import type { AparenciaSimulacao } from "@/lib/simulacao/aparencia";

/**
 * A folha de estilo da camada. É texto num `<style>` próprio, e não Tailwind
 * nem CSS module, para o HTML e o CSS da demo COMUM não mudarem um byte: só
 * existe na página da apresentação e no painel.
 *
 * Regras da casa: nada de cor fixa (tudo sai das variáveis do tema), nada de
 * `backdrop-filter`, e animação só em `transform` e `opacity` — por baixo
 * da folha há skin que já usa o orçamento inteiro de quadro.
 */

export function variaveisDaAparencia(ap: AparenciaSimulacao): CSSProperties {
  const { cores, fontes } = ap;
  return {
    "--f": cores.fundo,
    "--t": cores.texto,
    "--s": cores.suave,
    "--b": cores.borda,
    "--a": cores.acento,
    "--f-c": cores.cartao,
    "--t-c": cores.textoCartao,
    "--s-c": cores.suaveCartao,
    "--b-c": cores.bordaCartao,
    "--a-c": cores.acentoCartao,
    "--d": cores.destaque,
    "--i": cores.tinta,
    "--c": cores.contorno,
    "--t1": cores.tarja[0],
    "--t2": cores.tarja[1],
    "--t3": cores.tarja[2],
    "--titulo": fontes.titulo,
    "--corpo": fontes.corpo,
    "--medida": fontes.medida,
    "--espaco": `${ap.espacamento}em`,
    "--r": ap.raio,
    "--ritmo": { compacta: "18px", confortavel: "22px", arejada: "28px" }[ap.densidade],
    colorScheme: ap.escuro ? "dark" : "light",
  } as CSSProperties;
}

/** Atributos que escolhem o DESENHO (ver `forma` e `topo` em aparencia.ts). */
export function atributosDaAparencia(ap: AparenciaSimulacao) {
  return {
    "data-forma": ap.forma,
    "data-topo": ap.topo,
    "data-eixo": ap.alinhamento === "centro" ? "centro" : "inicio",
    "data-parado": ap.animacao === "nenhuma" ? "" : undefined,
  };
}

export const ESTILO_SIMULACAO = `
.apx,.apx *,.apx *::before,.apx *::after{box-sizing:border-box}
.apx{font-family:var(--corpo);font-size:16px;font-weight:400;font-style:normal;line-height:1.4;letter-spacing:normal;text-align:start;text-transform:none;color:var(--t);-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;--rc:min(var(--r),18px);--rb:var(--r)}
.apx[data-forma=redonda]{--rb:999px}
.apx p,.apx h1,.apx h2,.apx h3,.apx ul,.apx ol,.apx dl,.apx dd{margin:0;padding:0;list-style:none}
.apx h1,.apx h2,.apx h3{font-weight:inherit;font-size:inherit}
.apx button{font:inherit;color:inherit;letter-spacing:inherit;text-transform:none;text-align:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer;touch-action:manipulation}
.apx button:disabled{cursor:default}
.apx :focus-visible{outline:2px solid var(--a);outline-offset:2px}

.apx-dialogo{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;color:inherit;overflow:hidden}
.apx-dialogo:not([open]){display:none}
.apx-dialogo::backdrop{background:transparent}
.apx-veu{position:absolute;inset:0;background:rgba(0,0,0,.58);touch-action:none;animation:apx-surge .2s ease-out both}
.apx-folha{position:absolute;left:0;right:0;bottom:0;margin:0 auto;max-width:520px;height:min(94%,760px);display:flex;flex-direction:column;background:var(--f);border-radius:var(--r) var(--r) 0 0;overflow:hidden;animation:apx-sobe .34s cubic-bezier(.2,.8,.2,1) both}
.apx-folha[data-curta]{height:auto;max-height:94%}
.apx-dialogo[data-saindo] .apx-veu{animation:apx-some .18s ease-in both}
.apx-dialogo[data-saindo] .apx-folha{animation:apx-desce .18s ease-in both}
.apx-tela{position:absolute;inset:0;background:var(--f);overflow-y:auto;overscroll-behavior:contain;animation:apx-vira .42s cubic-bezier(.2,.8,.2,1) both}
.apx-dialogo[data-saindo] .apx-tela{animation:apx-desvira .18s ease-in both}

.apx-tarja{display:flex;height:4px;flex:none}
.apx-tarja i{flex:1;background:var(--t2)}
.apx-tarja i:first-child{flex:3;background:var(--t1)}
.apx-tarja i:last-child{background:var(--t3)}

.apx-topo{flex:none;padding:12px 20px 16px;--ht:var(--t);--hs:var(--s);--hb:var(--b)}
.apx[data-topo=bloco] .apx-topo{background:var(--d);--ht:var(--i);--hs:var(--i);--hb:var(--i)}
.apx[data-topo=plano] .apx-topo{border-bottom:1px solid var(--b)}
.apx-topo{color:var(--ht)}
.apx-topo :focus-visible{outline-color:var(--ht)}
.apx-barra{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:40px}
.apx-etiqueta{display:inline-block;font-family:var(--medida);font-size:12px;line-height:1;color:var(--hs);border:1px solid var(--hb);border-radius:min(var(--r),999px);padding:6px 9px}
.apx-x{display:grid;place-items:center;width:44px;height:44px;margin-right:-10px!important;color:var(--ht)}
.apx-volta{min-height:44px;color:var(--ht)!important;text-decoration:underline!important;text-underline-offset:4px;font-size:16px!important}
.apx-titulo{font-family:var(--titulo);font-size:34px;line-height:1.08;letter-spacing:var(--espaco);margin-top:8px!important;overflow-wrap:anywhere;text-wrap:balance}
.apx[data-eixo=centro] .apx-titulo,.apx[data-eixo=centro] .apx-negocio{text-align:center}
.apx-negocio{font-size:14px;color:var(--hs);margin-top:6px!important;overflow-wrap:anywhere}

.apx-corpo{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:var(--ritmo) 20px;display:flex;flex-direction:column;gap:var(--ritmo)}
.apx-rotulo{font-size:14px;color:var(--s);margin-bottom:10px!important}
.apx-secao{min-width:0}

.apx-lista{display:flex;flex-direction:column}
.apx-item{display:flex;width:100%;align-items:baseline;justify-content:space-between;gap:16px;min-height:52px;padding:14px 0!important;border-top:1px solid var(--b)!important}
.apx-lista>li:last-child .apx-item{border-bottom:1px solid var(--b)!important}
.apx-item b{font-weight:500;min-width:0;overflow-wrap:anywhere}
.apx-item span{font-family:var(--medida);font-size:14px;color:var(--s);text-align:end;max-width:46%;overflow-wrap:anywhere}
.apx[data-forma=suave] .apx-lista,.apx[data-forma=redonda] .apx-lista{gap:8px}
.apx[data-forma=suave] .apx-item,.apx[data-forma=redonda] .apx-item{background:var(--f-c);color:var(--t-c);border:1px solid var(--b-c)!important;border-radius:var(--rc);padding:14px 16px!important}
.apx[data-forma=suave] .apx-item span,.apx[data-forma=redonda] .apx-item span{color:var(--s-c)}
.apx-item[data-escolhido]{background:var(--f-c);color:var(--t-c);border:0!important;border-inline-start:4px solid var(--c)!important;padding:14px 16px!important}
.apx-item[data-escolhido] span{color:var(--s-c)}

.apx-trilho{display:flex;gap:8px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -20px!important;padding:2px 20px!important}
.apx-trilho::-webkit-scrollbar{display:none}
.apx-opcao{flex:none;min-height:44px;padding:0 16px!important;border:1px solid var(--b)!important;border-radius:var(--rb)!important;white-space:nowrap;transition:background-color .14s,color .14s}
.apx-opcao[aria-pressed=true],.apx-dia[aria-pressed=true],.apx-hora[aria-pressed=true]{background:var(--d);color:var(--i);border-color:var(--c)!important}
.apx-dia{flex:none;width:64px;min-height:70px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:1px solid var(--b)!important;border-radius:var(--rc)!important;transition:background-color .14s,color .14s}
.apx-dia span{font-size:13px}
.apx-dia b{font-family:var(--titulo);font-weight:inherit;font-size:26px;line-height:1.05;font-variant-numeric:lining-nums}
.apx-horas{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px}
.apx-hora{min-height:46px;text-align:center!important;font-family:var(--medida)!important;font-size:16px!important;font-variant-numeric:tabular-nums lining-nums;border:1px solid var(--b)!important;border-radius:min(var(--rc),12px)!important;transition:background-color .14s,color .14s}
.apx[data-forma=redonda] .apx-hora{border-radius:999px!important}
.apx-nota{font-size:15px;color:var(--s)}
.apx-alerta{font-size:15px;background:var(--f-c);color:var(--t-c);border-inline-start:4px solid var(--c);padding:12px 14px!important;margin-bottom:12px!important;animation:apx-chega .24s ease-out both}

.apx-pe{flex:none;padding:12px 20px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--b);background:var(--f)}
.apx-resumo{font-size:14px;color:var(--s);min-height:20px;margin-bottom:8px!important;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.apx-botao{display:flex;width:100%;min-height:52px;align-items:center;justify-content:center;gap:10px;padding:10px 20px!important;text-align:center!important;background:var(--d)!important;color:var(--i)!important;border:1px solid var(--c)!important;border-radius:var(--rb)!important;font-weight:600!important;font-size:17px!important;transition:transform .12s}
.apx-botao:active{transform:scale(.985)}
.apx-botao:disabled{background:transparent!important;color:var(--s)!important;border-color:var(--b)!important}
.apx-botao[data-leve]{background:transparent!important;color:var(--t)!important;border-color:var(--b)!important;font-weight:500!important}
.apx-botoes{display:flex;gap:8px}
.apx-botoes .apx-botao{flex:1;padding:8px 10px!important;font-size:16px!important}

.apx-cartao{background:var(--f-c);--t:var(--t-c);--s:var(--s-c);--b:var(--b-c);--a:var(--a-c);color:var(--t);border-radius:var(--rc);border:1px solid var(--b);padding:18px;min-width:0}
.apx-bilhete{padding:0}
.apx-bilhete>div{padding:18px}
.apx-bilhete>div+div{border-top:1px dashed var(--b)}
.apx-quando{font-family:var(--titulo);font-size:28px;line-height:1.12;letter-spacing:var(--espaco);overflow-wrap:anywhere;font-variant-numeric:lining-nums}
.apx-oque{font-weight:500;overflow-wrap:anywhere}
.apx-det{font-size:14px;color:var(--s);overflow-wrap:anywhere}
.apx-status{display:flex;align-items:center;gap:10px;font-weight:600}
.apx-status i{flex:none;width:10px;height:10px;border-radius:50%;border:2px solid var(--a)}
.apx-status[data-s=confirmado] i,.apx-status[data-s=remarcado] i{background:var(--a)}
.apx-status[data-s=aguardando] i{animation:apx-pulsa 1.4s ease-in-out infinite}
.apx-status[data-s=recusado] i{border-radius:0;height:0;width:12px}
.apx-pilha{display:flex;flex-direction:column;gap:8px}
.apx-muda{animation:apx-chega .28s ease-out both}

.apx-aviso{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));max-width:480px;margin:0 auto!important;z-index:2147483647;display:block;text-align:start!important;background:var(--f-c)!important;color:var(--t-c)!important;border:1px solid var(--b-c)!important;border-top:4px solid var(--c)!important;border-radius:var(--rc)!important;padding:12px 16px 14px!important;box-shadow:0 10px 30px rgba(0,0,0,.32);animation:apx-cai .46s cubic-bezier(.2,.9,.25,1.08) both}
.apx-aviso span{display:block}
.apx-aviso-q{font-size:13px;color:var(--s-c)}
.apx-aviso-t{font-weight:600;font-size:17px;margin-top:2px;overflow-wrap:anywhere}
.apx-aviso-d{font-size:15px;overflow-wrap:anywhere}
.apx-aviso-a{font-size:14px;color:var(--a-c);font-weight:600;margin-top:6px}

.apx-painel{min-height:100%;background:var(--f)}
.apx-painel .apx-topo{padding-top:calc(12px + env(safe-area-inset-top));padding-bottom:20px}
.apx-painel .apx-topo>div,.apx-painel .apx-topo>h1,.apx-painel .apx-topo>p{max-width:520px;margin-inline:auto!important}
.apx-painel .apx-titulo{font-size:30px}
.apx-conexao{display:flex;align-items:center;gap:8px;font-size:14px;color:var(--hs);margin-top:12px!important}
.apx[data-eixo=centro] .apx-conexao{justify-content:center}
.apx-conexao i{flex:none;width:9px;height:9px;border-radius:50%;border:2px solid currentColor}
.apx-conexao[data-on] i{background:currentColor}
.apx-faixa{position:sticky;top:0;z-index:2;background:var(--t);color:var(--f);padding:10px 20px!important;font-size:15px;animation:apx-chega .24s ease-out both}
.apx-faixa b{font-weight:600}
.apx-miolo{max-width:560px;margin:0 auto;padding:var(--ritmo) 20px calc(40px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:calc(var(--ritmo)*1.3)}
.apx-dia-de-hoje{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:15px;color:var(--s)}
.apx-som{flex:none;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px!important;border:1px solid var(--b)!important;border-radius:var(--rb)!important;color:var(--t);font-size:15px!important}
.apx-som[data-on]{color:var(--s);border-color:transparent!important;padding:0!important}
.apx-numero{display:flex;align-items:flex-end;gap:14px;border-bottom:1px solid var(--b);padding-bottom:var(--ritmo)!important}
.apx-numero b{font-family:var(--titulo);font-weight:inherit;font-size:104px;line-height:.86;letter-spacing:var(--espaco);color:var(--a);font-variant-numeric:lining-nums}
.apx-numero span{font-size:17px;line-height:1.25;padding-bottom:4px;max-width:9em}
.apx-h2{font-family:var(--titulo);font-size:24px;line-height:1.15;letter-spacing:var(--espaco);margin-bottom:14px!important}
.apx-novo{border:1px solid var(--c);border-top-width:5px;animation:apx-cai .46s cubic-bezier(.2,.9,.25,1.08) both}
.apx-acoes{display:flex;flex-direction:column;gap:8px;margin-top:16px}
.apx-dia-titulo{font-size:14px;color:var(--s);margin:18px 0 0!important}
.apx-dia-titulo:first-child{margin-top:0!important}
.apx-linha{display:grid;grid-template-columns:68px 1fr;gap:4px 12px;padding:14px 0;border-bottom:1px solid var(--b)}
.apx-linha time{font-family:var(--medida);font-variant-numeric:tabular-nums lining-nums;font-size:17px}
.apx-linha>div{min-width:0}
.apx-linha[data-exemplo]{color:var(--s)}
.apx-links{display:flex;gap:20px;margin-top:2px}
.apx-links button{min-height:44px;font-size:15px!important;color:var(--a)!important;text-decoration:underline!important;text-underline-offset:4px}
.apx-fim{min-height:100%;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:32px 24px}
.apx-aquece{position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none}

@keyframes apx-surge{from{opacity:0}}
@keyframes apx-some{to{opacity:0}}
@keyframes apx-sobe{from{transform:translateY(100%)}}
@keyframes apx-desce{to{transform:translateY(100%)}}
@keyframes apx-cai{from{transform:translateY(-130%);opacity:0}}
@keyframes apx-chega{from{transform:translateY(8px);opacity:0}}
@keyframes apx-vira{from{transform:perspective(1200px) rotateY(82deg);opacity:0}}
@keyframes apx-desvira{to{transform:perspective(1200px) rotateY(-82deg);opacity:0}}
@keyframes apx-pulsa{50%{opacity:.25}}
.apx[data-parado] *{animation-duration:1ms!important;animation-iteration-count:1!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.apx *{animation-duration:1ms!important;animation-iteration-count:1!important;transition:none!important}}
@media (max-width:350px){.apx-titulo{font-size:28px}.apx-numero b{font-size:84px}}
`;
