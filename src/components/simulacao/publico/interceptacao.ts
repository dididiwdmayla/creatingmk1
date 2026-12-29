import { ATRIBUTO_AGENDA } from "@/lib/demos/marcaAgenda";

/**
 * O toque nos botões de AGENDAR da página pública. Só eles: o link do
 * WhatsApp, o telefone, o mapa e as âncoras seguem o caminho normal.
 *
 * Script inline porque o toque pode vir antes de a página hidratar. O que
 * chega cedo espera a folha; se ela não vier (rede ruim, JavaScript barrado
 * no meio), o link faz o que sempre fez. Sem JavaScript, este script nem roda.
 */
declare global {
  interface Window {
    __radarAg?: (receber: ((link: HTMLAnchorElement) => void) | null) => void;
  }
}

/** Quanto o toque espera por quem abra a folha antes de seguir o link. */
const ESPERA_MS = 4_000;

export const SCRIPT_AGENDA = `(function(w){
if(w.__radarAg)return;var r=null,e=null;
w.__radarAg=function(f){r=f;if(f&&e){var t=e;e=null;f(t)}};
w.addEventListener("click",function(v){
if(v.button||v.metaKey||v.ctrlKey||v.shiftKey||v.altKey)return;
var a=v.target&&v.target.closest&&v.target.closest('a[${ATRIBUTO_AGENDA}="agendar"]');if(!a)return;
v.preventDefault();if(r)return r(a);
e=a;setTimeout(function(){if(e===a){e=null;w.location.href=a.href}},${ESPERA_MS})
},true)})(window)`;
