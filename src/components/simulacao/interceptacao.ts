import { ATRIBUTO_ABRE, ATRIBUTO_AGENDA, ATRIBUTO_MINUTO, SELETOR_ZAP } from "@/lib/demos/marcaAgenda";
import type { ToqueNoSite } from "@/lib/simulacao/itens";

/**
 * Os botões de ação do site, desviados por fora: links de WhatsApp, envio de
 * formulário e `window.open` para o WhatsApp. A skin só diz se o botão é de
 * agendar ou do WhatsApp (`data-ag`).
 *
 * É um script inline (só existe na página da apresentação) e não um efeito
 * do React porque o toque pode vir ANTES de a página hidratar, e um toque
 * perdido viraria o WhatsApp abrindo com um número que não existe. O que
 * chega cedo espera, e a camada recebe quando se liga.
 *
 * Telefone, mapa, Instagram e âncoras não casam com nada aqui e seguem o
 * caminho normal. Formulário não chega a validar: pedir nome e telefone de
 * verdade é o que a apresentação não pode fazer.
 */

declare global {
  interface Window {
    /** Liga (ou desliga, com `null`) quem recebe os toques. */
    __radarAp?: (receber: ((toque: ToqueNoSite) => void) | null) => void;
    /** O `window.open` de antes do desvio: o WhatsApp de verdade abre por ele. */
    __radarAbrir?: typeof window.open;
  }
}

/** Marca do que é da própria camada: toque ali dentro nunca é desviado. */
export const ATRIBUTO_CAMADA = "data-apx";

export const SCRIPT_INTERCEPTACAO = `(function(w){
if(w.__radarAp)return;
var espera=null,receber=null,abrir=w.open;
var zap=/^\\s*(https?:\\/\\/(wa\\.me|(api|web)\\.whatsapp\\.com)([\\/?#]|$)|whatsapp:)/i;
w.__radarAbrir=abrir&&abrir.bind(w);
w.__radarAp=function(f){receber=f;if(f&&espera){var t=espera;espera=null;f(t)}};
function texto(url){var m=/[?&]text=([^&#]*)/.exec(url);if(!m)return "";
try{return decodeURIComponent(m[1].replace(/\\+/g," "))}catch(e){return ""}}
function radios(f){return [].map.call(f.querySelectorAll("input[type=radio]:checked"),function(r){return String(r.value).slice(0,60)}).slice(0,8)}
function classe(n,t){var a=n&&n.closest("[${ATRIBUTO_AGENDA}]");
if(n&&n.closest(${JSON.stringify(SELETOR_ZAP)}))t.botao="zap";
var m=a&&a.getAttribute("${ATRIBUTO_MINUTO}");if(m)t.minuto=Number(m);
var q=a&&a.getAttribute("${ATRIBUTO_ABRE}");if(q)t.abre=q}
function chegou(mensagem,perto,pronta,marcados,form){
var c=perto&&perto.closest("li,article");
var t={mensagem:String(mensagem||"").slice(0,4000),entorno:c?String(c.textContent||"").slice(0,2000):""};
classe(perto||form,t);
if(pronta===null){t.formulario=true;if(marcados&&marcados.length)t.marcados=marcados}else t.pronta=String(pronta||"").slice(0,1000);
if(receber)receber(t);else espera=t}
w.addEventListener("click",function(e){
var n=e.target;if(!n||!n.closest||n.closest("[${ATRIBUTO_CAMADA}]"))return;
var a=n.closest("a[href]");
if(a){var u=a.getAttribute("href")||"";if(zap.test(u)){e.preventDefault();chegou(texto(u)+" "+a.textContent,a,texto(u))}return}
var b=n.closest("button,input");
if(b&&b.form&&!b.disabled&&(b.type==="submit"||b.type==="image")){
e.preventDefault();e.stopImmediatePropagation();chegou(b.form.textContent,null,null,radios(b.form),b.form)}
},true);
w.addEventListener("submit",function(e){
var f=e.target;if(!f||!f.closest||f.closest("[${ATRIBUTO_CAMADA}]"))return;
e.preventDefault();e.stopImmediatePropagation();chegou(f.textContent,null,null,radios(f),f)},true);
w.open=function(u){if(zap.test(String(u||""))){chegou(texto(String(u)),null,texto(String(u)));return null}
return abrir.apply(w,arguments)}
})(window)`;
