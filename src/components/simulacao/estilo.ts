import type { CSSProperties } from "react";

import type { AparenciaSimulacao } from "@/lib/simulacao/aparencia";

/**
 * A folha de estilo da camada. É texto num `<style>` próprio, e não Tailwind
 * nem CSS module, para o HTML e o CSS da demo COMUM não mudarem um byte: só
 * existe na página da apresentação e no painel.
 *
 * Data, hora e dinheiro saem sempre na fonte de texto da skin: há título escrito
 * à mão, e número de caixa tem de se ler de primeira. O título fica com os nomes.
 *
 * Regras da casa: os resets ficam em `:where()`, para qualquer classe os
 * vencer; nada de cor fixa (tudo sai das variáveis do tema), nada de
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
    "--peso": ap.pesoTitulo,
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
.apx{font-family:var(--corpo);font-synthesis:none;font-size:16px;font-weight:400;font-style:normal;line-height:1.4;letter-spacing:normal;text-align:start;text-transform:none;color:var(--t);-webkit-text-size-adjust:100%;-webkit-tap-highlight-color:transparent;--rc:min(var(--r),18px);--rb:var(--r)}
.apx[data-forma=redonda]{--rb:999px}
.apx :where(i){font-style:normal}
.apx :where(p,h1,h2,h3,ul){margin:0;padding:0;list-style:none}
.apx :where(h1,h2,h3){font:inherit;color:inherit;letter-spacing:inherit;text-transform:none}
.apx :where(button){font:inherit;color:inherit;letter-spacing:inherit;text-transform:none;text-align:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer;touch-action:manipulation}
.apx button:disabled{cursor:default;opacity:1}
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
.apx-tela-sobe{animation:apx-sobe .34s cubic-bezier(.2,.8,.2,1) both}
.apx-dialogo[data-saindo] .apx-tela-sobe{animation:apx-desce .18s ease-in both}
.apx-dialogo[data-saindo] .apx-tela:not(.apx-tela-sobe){animation:apx-desvira .18s ease-in both}

.apx-tarja{display:flex;height:4px;flex:none}
.apx-tarja i{flex:1;background:var(--t2)}
.apx-tarja i:first-child{flex:3;background:var(--t1)}
.apx-tarja i:last-child{background:var(--t3)}
.apx[data-topo=bloco] .apx-tarja i:first-child{display:none}

.apx-topo{flex:none;padding:12px 20px 16px;--ht:var(--t);--hs:var(--s);--hb:var(--b)}
.apx[data-topo=bloco] .apx-topo{background:var(--d);--ht:var(--i);--hs:var(--i);--hb:var(--i)}
.apx[data-topo=plano] .apx-topo{border-bottom:1px solid var(--b)}
.apx-topo{color:var(--ht)}
.apx-topo :focus-visible{outline-color:var(--ht)}
.apx-barra{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:40px}
.apx-etiqueta{display:inline-block;font-family:var(--medida);font-size:12px;line-height:1;color:var(--hs);border:1px solid var(--hb);border-radius:min(var(--r),999px);padding:6px 9px}
.apx-x{display:grid;place-items:center;width:44px;height:44px;margin-right:-10px;color:var(--ht)}
.apx-volta{min-height:44px;color:var(--ht);text-decoration:underline;text-underline-offset:4px;font-size:16px}
.apx-titulo{font-family:var(--titulo);font-weight:var(--peso);font-size:34px;line-height:1.08;letter-spacing:var(--espaco);margin-top:8px;overflow-wrap:anywhere;text-wrap:balance}
.apx[data-eixo=centro] .apx-titulo,.apx[data-eixo=centro] .apx-negocio{text-align:center}
.apx-negocio{font-size:14px;color:var(--hs);margin-top:6px;overflow-wrap:anywhere}

.apx-corpo{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:var(--ritmo) 20px;display:flex;flex-direction:column;gap:var(--ritmo)}
.apx-rotulo{font-size:14px;color:var(--s);margin-bottom:10px}
.apx-secao{min-width:0}

.apx-lista{display:flex;flex-direction:column}
.apx-item{display:flex;width:100%;align-items:baseline;justify-content:space-between;gap:16px;min-height:52px;padding:14px 0;border-top:1px solid var(--b)}
.apx-lista>li:last-child .apx-item{border-bottom:1px solid var(--b)}
.apx-item b{font-weight:500;min-width:0;overflow-wrap:anywhere}
.apx-item span{font-family:var(--medida);font-size:14px;color:var(--s);text-align:end;max-width:46%;min-width:min-content;overflow-wrap:break-word}
.apx[data-forma=suave] .apx-lista,.apx[data-forma=redonda] .apx-lista{gap:8px}
.apx[data-forma=suave] .apx-item,.apx[data-forma=redonda] .apx-item{background:var(--f-c);color:var(--t-c);border:1px solid var(--b-c);border-radius:var(--rc);padding:14px 16px}
.apx[data-forma=suave] .apx-item span,.apx[data-forma=redonda] .apx-item span{color:var(--s-c)}
.apx-item[data-escolhido]{background:var(--f-c);color:var(--t-c);border:0;border-inline-start:4px solid var(--c);padding:14px 16px}
.apx-item[data-escolhido] span{color:var(--s-c)}
.apx:not([data-forma=reta]) .apx-item[data-escolhido]{border:2px solid var(--c);padding:13px 15px}

.apx-trilho{display:flex;gap:8px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;margin:0 -20px;padding:2px 20px}
.apx-trilho::-webkit-scrollbar{display:none}
.apx-opcao{flex:none;min-height:44px;padding:0 16px;border:1px solid var(--b);border-radius:var(--rb);white-space:nowrap;transition:background-color .14s,color .14s}
.apx-opcao[aria-pressed=true],.apx-dia[aria-pressed=true],.apx-hora[aria-pressed=true]{background:var(--d);color:var(--i);border-color:var(--c)}
.apx-dia{flex:none;width:64px;min-height:70px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;border:1px solid var(--b);border-radius:var(--rc);transition:background-color .14s,color .14s}
.apx-dia span{font-size:13px}
.apx-dia b{font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:26px;line-height:1.05;font-variant-numeric:lining-nums}
.apx-horas{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:8px}
.apx-hora{min-height:46px;text-align:center;font-family:var(--medida);font-size:16px;font-variant-numeric:tabular-nums lining-nums;border:1px solid var(--b);border-radius:min(var(--rc),12px);transition:background-color .14s,color .14s}
.apx[data-forma=redonda] .apx-hora{border-radius:999px}
.apx-nota{font-size:15px;color:var(--s)}
.apx-alerta{font-size:15px;background:var(--f-c);color:var(--t-c);border-inline-start:4px solid var(--c);padding:12px 14px;margin-bottom:12px;animation:apx-chega .24s ease-out both}

.apx-pe{flex:none;padding:12px 20px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--b);background:var(--f)}
.apx-resumo{font-size:14px;color:var(--s);min-height:20px;margin-bottom:8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.apx-botao{display:flex;width:100%;min-height:52px;align-items:center;justify-content:center;gap:10px;padding:10px 20px;text-align:center;background:var(--d);color:var(--i);border:1px solid var(--c);border-radius:var(--rb);font-weight:600;font-size:17px;transition:transform .12s}
.apx-botao:active{transform:scale(.985)}
.apx-botao:disabled{background:transparent;color:var(--s);border-color:var(--b)}
.apx-botao[data-leve]{background:transparent;color:var(--t);border-color:var(--b);font-weight:500}
.apx-botoes{display:flex;gap:8px}
.apx-botoes .apx-botao{flex:1;padding:8px 10px;font-size:16px}

.apx-cartao{background:var(--f-c);--t:var(--t-c);--s:var(--s-c);--b:var(--b-c);--a:var(--a-c);color:var(--t);border-radius:var(--rc);border:1px solid var(--b);padding:18px;min-width:0}
.apx-bilhete{padding:0}
.apx-bilhete>div{padding:18px}
.apx-bilhete>div+div{border-top:1px dashed var(--b)}
.apx-quando{font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:28px;line-height:1.12;overflow-wrap:anywhere;font-variant-numeric:lining-nums}
.apx-oque{font-weight:500;overflow-wrap:anywhere}
.apx-det{font-size:14px;color:var(--s);overflow-wrap:anywhere;text-wrap:pretty}
.apx-recado{padding:12px 14px;font-size:15px;line-height:1.4;white-space:pre-line;overflow-wrap:anywhere}
.apx-centro{text-align:center}
.apx-status{display:flex;align-items:center;gap:10px;font-weight:600}
.apx-status i{flex:none;width:10px;height:10px;border-radius:50%;border:2px solid var(--a)}
.apx-status[data-s=confirmado] i,.apx-status[data-s=remarcado] i{background:var(--a)}
.apx-status[data-s=aguardando] i{animation:apx-pulsa 1.4s ease-in-out infinite}
.apx-status[data-s=recusado] i{border-radius:0;height:0;width:12px}
.apx-pilha{display:flex;flex-direction:column;gap:8px}
.apx-muda{animation:apx-chega .28s ease-out both}

.apx-aviso{position:fixed;left:12px;right:12px;top:calc(10px + env(safe-area-inset-top));max-width:480px;margin:0 auto;z-index:2147483647;display:block;text-align:start;background:var(--f-c);color:var(--t-c);border:1px solid var(--b-c);border-top:4px solid var(--c);border-radius:var(--rc);padding:12px 16px 14px;box-shadow:0 10px 30px rgba(0,0,0,.32);animation:apx-cai .46s cubic-bezier(.2,.9,.25,1.08) both}
.apx-aviso span{display:block}
.apx-aviso-q{font-size:13px;color:var(--s-c)}
.apx-aviso-t{font-weight:600;font-size:17px;margin-top:2px;overflow-wrap:anywhere}
.apx-aviso-d{font-size:15px;overflow-wrap:anywhere}
.apx-aviso-a{font-size:14px;color:var(--a-c);font-weight:600;margin-top:6px}

.apx-painel{display:flex;flex-direction:column;min-height:100vh;min-height:100dvh;background:var(--f)}
.apx-painel>.apx-miolo{flex:1;width:100%}
.apx-painel .apx-topo{padding-top:calc(8px + env(safe-area-inset-top));padding-bottom:14px}
.apx-painel .apx-topo>div,.apx-painel .apx-topo>h1,.apx-painel .apx-topo>p{max-width:520px;margin-inline:auto}
.apx-painel .apx-titulo{font-size:26px;margin-top:4px}
.apx-conexao{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--hs)}
.apx-conexao i{flex:none;width:9px;height:9px;border-radius:50%;border:2px solid currentColor}
.apx-conexao[data-on] i{background:currentColor}
.apx-faixa{position:sticky;top:0;z-index:2;background:var(--t);color:var(--f);padding:10px 20px;font-size:15px;animation:apx-chega .24s ease-out both}
.apx-faixa b{font-weight:600}
.apx-miolo{max-width:560px;margin:0 auto;padding:var(--ritmo) 20px calc(40px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:calc(var(--ritmo)*1.3)}
.apx-dia-de-hoje{display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:15px;color:var(--s)}
.apx-som{flex:none;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid var(--b);border-radius:var(--rb);color:var(--t);font-size:15px}
.apx-som[data-on]{color:var(--s);border-color:transparent;padding:0}
.apx-numero{display:flex;align-items:flex-end;gap:14px;border-bottom:1px solid var(--b);padding-bottom:var(--ritmo)}
.apx-numero b{font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:72px;line-height:.86;color:var(--c);font-variant-numeric:lining-nums}
.apx-numero span{font-size:17px;line-height:1.25;padding-bottom:4px;max-width:9em}
.apx-h2{font-family:var(--titulo);font-weight:var(--peso);font-size:24px;line-height:1.15;letter-spacing:var(--espaco);margin-bottom:14px}
.apx-novo{border:1px solid var(--c);border-top-width:5px;animation:apx-cai .46s cubic-bezier(.2,.9,.25,1.08) both}
.apx-acoes{display:flex;flex-direction:column;gap:8px;margin-top:10px}
.apx-pilha>.apx-oque,.apx-pilha>.apx-det{margin-top:-3px}
.apx-dia-titulo{font-size:14px;color:var(--s);margin:18px 0 0}
.apx-dia-titulo:first-child{margin-top:0}
.apx-linha{display:grid;grid-template-columns:68px 1fr;gap:4px 12px;padding:14px 0;border-bottom:1px solid var(--b)}
.apx-linha time{font-family:var(--medida);font-variant-numeric:tabular-nums lining-nums;font-size:17px}
.apx-linha>div{min-width:0}
.apx-linha[data-exemplo]{color:var(--s)}
.apx-links{display:flex;align-items:center;gap:20px;margin-top:2px}
.apx-links button{min-height:44px;font-size:15px;color:var(--a);text-decoration:underline;text-underline-offset:4px}
.apx-paga{display:flex;flex-direction:column;gap:14px}
.apx-paga-aviso{font-size:14px;font-weight:600;line-height:1.3;border-top:1px solid var(--b);padding-top:12px}
.apx-valor{font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:42px;line-height:1.1;overflow-wrap:anywhere;font-variant-numeric:lining-nums;margin:2px 0}
.apx-paga-linha{border-top:1px solid var(--b);padding-top:14px}
.apx-metade{flex:1 1 0;min-width:0;padding:8px 12px;white-space:normal;text-align:center;font-size:15px;line-height:1.25}
.apx-qr{align-self:center;width:min(100%,232px);aspect-ratio:1;background:#fff;border-radius:min(var(--rc),12px);overflow:hidden}
.apx-qr svg{display:block;width:100%;height:100%}
.apx-qr+p{text-align:center}
.apx-certo{width:64px;height:64px;animation:apx-marca .4s cubic-bezier(.2,.9,.25,1.2) both}
.apx-plastico{display:flex;flex-direction:column;justify-content:space-between;width:min(100%,290px);aspect-ratio:1.586;padding:16px 18px;border-radius:14px;background:var(--d);color:var(--i);border:1px solid var(--c);font-size:14px}
.apx-plastico i{width:36px;height:26px;border-radius:5px;border:1.5px solid currentColor;opacity:.7}
.apx-plastico b{font-family:var(--medida);font-weight:500;font-size:17px;letter-spacing:.06em;white-space:nowrap}
.apx-pagina .apx-miolo{gap:18px}
.apx-avanca{flex-direction:column;gap:1px}
.apx-avanca small{font-size:14px;font-weight:400}
.apx-passo{flex:none;display:flex;align-items:center;gap:2px}
.apx-passo button{width:44px;height:44px;display:grid;place-items:center;font-size:24px;line-height:1;border:1px solid var(--b);border-radius:min(var(--rb),22px)}
.apx-passo button:disabled{color:var(--s);opacity:.45}
.apx-passo b{min-width:30px;text-align:center;font-family:var(--medida);font-variant-numeric:tabular-nums lining-nums;font-size:18px}
.apx-cardapio li{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:12px 0;border-bottom:1px solid var(--b)}
.apx-cardapio li:first-child{padding-top:0}
.apx-cardapio li>div:first-child{min-width:0}
.apx-soma{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px;font-size:15px;color:var(--s)}
.apx-soma b{font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:26px;line-height:1.1;color:var(--t);font-variant-numeric:lining-nums}
.apx-conta li{display:flex;justify-content:space-between;gap:14px;padding:8px 0;border-top:1px solid var(--b)}
.apx-conta li:last-child{border-bottom:1px solid var(--b)}
.apx-conta span{min-width:0;overflow-wrap:anywhere}
.apx-conta b{font-weight:500;font-family:var(--medida);white-space:nowrap}
.apx-conta small,.apx-comanda small{display:block;font-size:14px;color:var(--s)}
.apx-comanda li{display:flex;gap:10px;padding:3px 0;font-size:18px;font-weight:500}
.apx-comanda b{font-family:var(--medida);min-width:2ch}
.apx-comanda span{min-width:0;overflow-wrap:anywhere}
.apx-etapas{list-style:none;margin:0;padding:0}
.apx-etapas li{position:relative;padding:0 0 18px 28px;color:var(--s)}
.apx-etapas li:last-child{padding-bottom:0}
.apx-etapas li::before{content:"";position:absolute;left:0;top:4px;width:14px;height:14px;border-radius:50%;border:2px solid var(--b);background:var(--f)}
.apx-etapas li:not(:last-child)::after{content:"";position:absolute;left:6px;top:21px;bottom:-1px;width:2px;background:var(--b)}
.apx-etapas li[data-feita]{color:var(--t)}
.apx-etapas li[data-feita]::before{background:var(--a);border-color:var(--a)}
.apx-etapas li[aria-current]{font-weight:600}
.apx-tres{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.apx-tres .apx-opcao{padding:6px;white-space:normal;line-height:1.2;text-align:center;overflow-wrap:anywhere}
.apx-valores{display:flex;flex-direction:column;gap:12px;text-align:center}
.apx-ajuste{display:flex;align-items:center;justify-content:space-between;gap:10px}
.apx-ajuste button{flex:none;width:52px;height:52px;display:grid;place-items:center;font-size:28px;line-height:1;border:1px solid var(--b);border-radius:min(var(--rb),26px)}
.apx-ajuste button:disabled{opacity:.45}
.apx-ajuste .apx-valor{min-width:0;font-size:32px;overflow-wrap:anywhere}
.apx-lances{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;align-items:flex-start}
.apx-lances li{max-width:82%;padding:10px 14px;border:1px solid var(--b);border-radius:min(var(--r),16px)}
.apx-lances li[data-meu]{align-self:flex-end;text-align:end}
.apx-lances li[data-mesa]{border-color:var(--a);border-width:2px}
.apx-lances li:not([data-mesa]) b{color:var(--s);font-weight:500}
.apx-lances span{display:block;font-size:14px;color:var(--s)}
.apx-lances b{font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:22px;line-height:1.2;font-variant-numeric:lining-nums}
.apx-passos{display:flex;gap:6px}
.apx-passos i{flex:1;height:4px;border-radius:2px;background:var(--b)}
.apx-passos i[data-feito]{background:var(--a)}
.apx-foto{display:block;width:100%;padding:0;aspect-ratio:4/3;overflow:hidden;border:1px solid var(--b);border-radius:min(var(--r),14px);background:var(--b)}
.apx-foto img{display:block;width:100%;height:100%;object-fit:cover}
.apx-foto[data-inteira] img{object-fit:contain}
.apx-atalhos{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.apx-atalhos .apx-botao{font-size:15px;line-height:1.2;padding-inline:10px}
.apx-tela-sobe>header{position:sticky;top:0;z-index:2;background:var(--f)}
.apx-tempo-total{border-bottom:1px solid var(--b);padding-bottom:var(--ritmo)}
.apx-tempo-total b{display:block;font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:64px;line-height:1;color:var(--c);font-variant-numeric:lining-nums}
.apx-tempo-total span{display:block;margin-top:8px;color:var(--s)}
.apx-contas{margin:0}
.apx-contas>div{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:11px 0;border-bottom:1px solid var(--b)}
.apx-contas dt{font-size:17px;line-height:1.3}
.apx-contas dd{margin:0;font-family:var(--medida);font-size:22px;white-space:nowrap;font-variant-numeric:tabular-nums lining-nums}
.apx-vistos{list-style:none;margin:0;padding:0}
.apx-vistos li{padding:13px 0;border-bottom:1px solid var(--b)}
.apx-vistos p{font-size:17px;line-height:1.35;text-wrap:pretty}
.apx-vistos span{display:block;margin-top:4px;font-size:14px;color:var(--s)}
.apx-vistos span[data-rotulo=incluido]{color:var(--c);font-weight:600}
.apx-campo{display:block;width:100%;min-height:52px;padding:10px 14px;font:inherit;font-size:17px;color:var(--t);background:var(--f);border:1px solid var(--s);border-radius:min(var(--rb),18px);-webkit-appearance:none;appearance:none}
.apx-campo::placeholder{color:var(--s);opacity:1}
.apx-campo[aria-invalid=true]{border-color:var(--c);border-width:2px}
.apx-editar{display:flex;flex-direction:column;gap:12px;padding:14px 0 20px;animation:apx-chega .24s ease-out both}
.apx-editar .apx-rotulo{display:block;margin-bottom:6px}
.apx-item small{display:block;margin-top:2px;font-size:14px;font-weight:400;opacity:.8}
.apx-anuncio{position:fixed;left:0;right:0;top:0;z-index:2147483646;padding:calc(9px + env(safe-area-inset-top)) 18px 10px;text-align:center;font-size:15px;line-height:1.3;font-weight:500;background:var(--d);color:var(--i);border-bottom:1px solid var(--c);animation:apx-anuncia .28s ease-out both}
.apx-bloco{display:block}
.apx-fotos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.apx-miniatura{position:relative;display:block;width:100%;aspect-ratio:1;overflow:hidden;border-radius:min(var(--rc),12px);background:var(--f-c);border:1px solid var(--b)}
.apx-miniatura img{width:100%;height:100%;object-fit:cover}
.apx-miniatura[data-nova]{border:2px solid var(--c)}
.apx-miniatura span{position:absolute;left:0;right:0;bottom:0;padding:5px 6px;background:var(--d);color:var(--i);font-size:13px;line-height:1.2;text-align:center}
.apx-arquivo{position:relative;cursor:pointer}
.apx-arquivo input{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer}
.apx-arquivo:focus-within{outline:2px solid var(--c);outline-offset:3px}
.apx-arquivo[data-desligado]{opacity:.5}
.apx-quadro{position:relative;margin:0 auto;overflow:hidden;background:var(--f-c);border:1px solid var(--b);touch-action:none;cursor:grab;user-select:none}
.apx-quadro canvas{position:absolute;max-width:none;width:var(--l);height:var(--a);left:var(--x);top:var(--y);pointer-events:none}
.apx-zoom{display:block}
.apx-zoom input{width:100%;height:44px;accent-color:var(--c)}
.apx-novo-item{min-height:60px;font-size:18px}
.apx-agora{display:flex;flex-direction:column;gap:18px}
.apx-agora>.apx-h2{margin:0}
textarea.apx-campo{resize:vertical;min-height:96px}
.apx-dica{padding:12px 14px;background:var(--f-c);color:var(--t-c);border-inline-start:4px solid var(--c);border-radius:min(var(--rc),10px)}
.apx-a-caminho{display:flex;align-items:center;gap:12px}
.apx-a-caminho img{width:56px;height:56px;object-fit:cover;border-radius:min(var(--rc),10px)}
.apx-a-caminho p{display:flex;flex-direction:column;align-items:flex-start;min-width:0;overflow-wrap:anywhere}
.apx-a-caminho span{font-size:14px;color:var(--s)}
.apx-a-caminho button{min-height:44px;color:var(--a);text-decoration:underline;text-underline-offset:4px}
.apx-form-novo{gap:16px}
.apx-form-novo .apx-rotulo{display:block;margin-bottom:6px}
.apx-escolhida{display:flex;flex-direction:column;align-items:center;gap:4px}
.apx-escolhida img{max-width:100%;max-height:34vh;border-radius:min(var(--rc),12px)}
.apx-escolhida button{min-height:44px;color:var(--a);text-decoration:underline;text-underline-offset:4px}
.apx-duas{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.apx-mudancas li{display:flex;align-items:center;justify-content:space-between;gap:14px;min-height:52px;padding:6px 0;border-top:1px solid var(--b)}
.apx-mudancas li:last-child{border-bottom:1px solid var(--b)}
.apx-mudancas span{min-width:0;overflow-wrap:anywhere}
.apx-mudancas button{flex:none;min-height:44px;padding:0 4px;color:var(--a);font-weight:600;text-decoration:underline;text-underline-offset:4px}
.apx-do-dono{font-size:18px;font-weight:600;line-height:1.35}
.apx s{opacity:.7;font-weight:400}
.apx-vitrine{display:block;width:100%;border:1px solid var(--b);border-radius:min(var(--r),18px);overflow:hidden}
.apx-vitrine-tela{position:relative;display:flex;align-items:flex-end;height:120px;background:var(--f-c);color:var(--t-c);overflow:hidden}
.apx-vitrine-tela img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.apx-vitrine-tela small{position:absolute;left:0;right:0;top:0;padding:6px 12px;background:var(--d);color:var(--i);font-size:13px;font-weight:500;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.apx-vitrine-tela b{position:relative;width:100%;padding:10px 14px;background:var(--f);color:var(--t);font-family:var(--titulo);font-weight:var(--peso);letter-spacing:var(--espaco);font-size:22px;line-height:1.15;overflow-wrap:anywhere}
.apx-vitrine-ver{display:flex;align-items:center;justify-content:center;min-height:48px;padding:8px 14px;border-top:1px solid var(--b);font-weight:600}
.apx-caras{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
.apx-caras button{display:block;width:100%;padding-bottom:8px;border:1px solid var(--b);border-radius:min(var(--rc),14px);overflow:hidden;text-align:center}
.apx-caras button[aria-pressed=true]{border:3px solid var(--c);margin:-2px;width:calc(100% + 4px)}
.apx-cara-tela{position:relative;display:block;aspect-ratio:390/760;overflow:hidden;background:var(--f-c);border-bottom:1px solid var(--b)}
.apx-cara-tela iframe{position:absolute;left:0;top:0;width:390px;height:760px;border:0;transform-origin:0 0;pointer-events:none;opacity:0;transition:opacity .2s}
.apx-cara-tela[data-pronta] iframe{opacity:1}
.apx-caras b{display:block;margin-top:8px;font-weight:600;font-size:15px;line-height:1.25}
.apx-caras small{display:block;padding:0 4px;font-size:13px;line-height:1.3;color:var(--s)}
.apx-caras button[aria-pressed=true] small{color:var(--t);font-weight:600}
.apx-olhar{display:flex;flex-direction:column;overflow:hidden}
.apx-olhar .apx-barra{flex:none;padding:calc(2px + env(safe-area-inset-top)) 16px 2px;border-bottom:1px solid var(--b);--hs:var(--s);--hb:var(--b);--ht:var(--t)}
.apx-olhar iframe{flex:1;width:100%;border:0;background:var(--f)}
.apx-erro{margin-top:8px;font-size:14px;font-weight:600;color:var(--t);border-inline-start:3px solid var(--c);padding-inline-start:10px}
.apx-selos{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.apx-selo{flex:none;display:inline-flex;align-items:center;font-size:12.5px;font-weight:600;line-height:1.2;padding:4px 9px;border-radius:min(var(--rb),999px);border:1px solid var(--b);color:var(--s)}
.apx-selo[data-tom=certo]{border-color:var(--a);color:var(--a)}
.apx-selo[data-tom=espera]{background:var(--d);color:var(--i);border-color:var(--c)}
.apx-selo[data-tom=fim]{text-decoration:line-through}
.apx-rosto{flex:none;display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--d);color:var(--i);font-weight:600;font-size:15px;letter-spacing:.02em}
.apx-rosto[data-g]{width:60px;height:60px;font-size:20px}
.apx-nome{display:block;font-weight:600;font-size:19px;line-height:1.25;overflow-wrap:anywhere}
.apx-pessoa{display:flex;align-items:center;gap:14px}
.apx-pessoa>div{min-width:0}
.apx-numeros{display:flex;gap:12px;border-bottom:1px solid var(--b);padding-bottom:var(--ritmo)}
.apx-numeros p{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:6px}
.apx-numeros b{font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:44px;line-height:1;color:var(--c);font-variant-numeric:lining-nums;overflow-wrap:anywhere}
.apx-numeros p+p b{font-size:30px;line-height:44px}
.apx-numeros span{font-size:14px;color:var(--s)}
.apx-abre{display:flex;flex-direction:column;gap:3px;width:100%}
.apx-abre .apx-quando{font-size:24px}
.apx-proximo{display:flex;flex-direction:column;gap:3px;width:100%}
.apx-proximo>span:first-child{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:4px}
.apx-proximo time{font-family:var(--corpo);font-weight:700;letter-spacing:-.01em;font-size:28px;line-height:1.1;font-variant-numeric:lining-nums}
.apx-proximo small{font-size:14px;color:var(--a);font-weight:600;white-space:nowrap}
.apx-dia small{font-size:11px;line-height:1;opacity:.8}
.apx-cabeca{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:2px 14px;margin-bottom:6px}
.apx-cabeca .apx-h2{margin-bottom:0}
.apx-compromisso{display:grid;grid-template-columns:62px 1fr;gap:12px;width:100%;padding:15px 0;border-bottom:1px solid var(--b)}
.apx-compromisso time{font-family:var(--medida);font-variant-numeric:tabular-nums lining-nums;font-size:17px;line-height:1.4}
.apx-compromisso>span{min-width:0;display:block}
.apx-compromisso b{display:block;font-weight:600;font-size:17px;overflow-wrap:anywhere}
.apx-compromisso .apx-det{display:block}
.apx-compromissos[data-datas] .apx-compromisso{grid-template-columns:1fr;gap:2px}
.apx-clientes button{display:flex;align-items:center;gap:12px;width:100%;min-height:68px;padding:11px 0;border-bottom:1px solid var(--b)}
.apx-clientes button>span:nth-child(2){flex:1;min-width:0}
.apx-clientes b{display:block;font-weight:600;overflow-wrap:anywhere}
.apx-clientes .apx-det{display:block}
.apx-extrato li{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;padding:13px 0;border-bottom:1px solid var(--b)}
.apx-extrato li>span{min-width:0}
.apx-extrato b{font-weight:600}
.apx-extrato li>b{font-family:var(--medida);white-space:nowrap}
.apx-extrato .apx-det{display:block}
.apx-escolhas{display:flex;flex-direction:column;gap:10px}
.apx-escolhas button{display:flex;gap:14px;width:100%;padding:15px 16px;border:1px solid var(--b);border-radius:var(--rc)}
.apx-escolhas i{flex:none;width:22px;height:22px;margin-top:1px;border-radius:50%;border:2px solid var(--s)}
.apx-escolhas b{display:block;font-weight:600;font-size:17px;line-height:1.3}
.apx-escolhas small{display:block;margin-top:3px;font-size:14px;line-height:1.35;color:var(--s)}
.apx-escolhas button[aria-checked=true]{background:var(--f-c);color:var(--t-c);--s:var(--s-c);border:2px solid var(--c);padding:14px 15px}
.apx-escolhas button[aria-checked=true] i{border:7px solid var(--a-c)}
.apx-tres[data-quatro]{grid-template-columns:repeat(auto-fit,minmax(64px,1fr))}
.apx-sob{margin:-6px 0 12px}
.apx-abas{position:sticky;bottom:0;z-index:3;display:flex;width:100%;max-width:560px;margin:0 auto;background:var(--f);border-top:1px solid var(--b);padding:4px 4px calc(4px + env(safe-area-inset-bottom))}
.apx-abas button{flex:1 1 0;min-width:0;min-height:56px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;line-height:1.1;color:var(--s);text-align:center}
.apx-abas button>span{position:relative;display:block;height:24px}
.apx-abas button[aria-current]{color:var(--t);font-weight:600}
.apx-abas button[aria-current] svg{stroke-width:2.3;color:var(--a)}
.apx-abas i{position:absolute;top:-5px;left:15px;min-width:18px;height:18px;padding:0 5px;border-radius:9px;display:grid;place-items:center;background:var(--d);color:var(--i);border:1px solid var(--f);font-size:11px;font-weight:700}
.apx-fim{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:32px 24px}
.apx-aquece{position:fixed;left:0;top:0;width:1px;height:1px;overflow:hidden;visibility:hidden;pointer-events:none}

@keyframes apx-surge{from{opacity:0}}
@keyframes apx-some{to{opacity:0}}
@keyframes apx-sobe{from{transform:translateY(100%)}}
@keyframes apx-desce{to{transform:translateY(100%)}}
@keyframes apx-cai{from{transform:translateY(-130%);opacity:0}}
@keyframes apx-anuncia{from{transform:translateY(-100%)}}
@keyframes apx-chega{from{transform:translateY(8px);opacity:0}}
@keyframes apx-vira{from{transform:perspective(1200px) rotateY(82deg);opacity:0}}
@keyframes apx-desvira{to{transform:perspective(1200px) rotateY(-82deg);opacity:0}}
@keyframes apx-marca{from{transform:scale(.5);opacity:0}}
@keyframes apx-pulsa{50%{opacity:.25}}
.apx[data-parado] *{animation-duration:1ms!important;animation-iteration-count:1!important;transition:none!important}
@media (prefers-reduced-motion:reduce){.apx *{animation-duration:1ms!important;animation-iteration-count:1!important;transition:none!important}}
@media (max-width:350px){.apx-titulo{font-size:28px}.apx-numero b{font-size:84px}}
`;
