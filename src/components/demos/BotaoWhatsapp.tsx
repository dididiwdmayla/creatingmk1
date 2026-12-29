import type { CSSProperties } from "react";

import { marcaDoBotao, type AgendaNaSkin } from "@/lib/demos/marcaAgenda";
import { microcopiaDemo } from "@/lib/demos/microcopy";
import type { Theme } from "@/lib/demos/types";

/**
 * O BOTÃO DE WHATSAPP DE TODA DEMO, por cima de qualquer skin. Nasce ligado:
 * é a primeira coisa que o dono do comércio procura num site. "Esconder"
 * no editor grava `tema.botaoWhatsapp: false`.
 *
 * As skins já têm os próprios botões de contato, mas eles somem quando a demo
 * não tem número. Este fica: sem número, o WhatsApp abre com a mensagem
 * pronta para a pessoa escolher o contato. Na apresentação, é um dos toques
 * que abrem a simulação (o link é `wa.me`, ver simulacao/interceptacao.ts).
 *
 * Markup e estilo próprios, sem classe da skin: o reset de qualquer uma delas
 * não pode desmontá-lo. O verde tem contraste AA com o texto branco.
 */

/** Skins com um botão flutuante próprio, no desenho delas, que só existe com número. */
const COM_BOTAO_PROPRIO: ReadonlySet<string> = new Set(["multimarcas-vortice"]);

/**
 * Skins de pedido, com barra fixa embaixo e um "+" na ponta direita de cada
 * item: o botão sobe para não tapar a barra e vai para a esquerda, só com o
 * ícone, para nunca cair em cima do "+".
 */
const ALTURA_DA_BARRA: Record<string, number> = { "lancheria-2": 88 };

export function mostraBotaoWhatsapp(
  skinId: string,
  theme: Pick<Theme, "botaoWhatsapp">,
  whatsapp: string | undefined,
): boolean {
  if (theme.botaoWhatsapp === false) return false;
  return !(COM_BOTAO_PROPRIO.has(skinId) && (whatsapp ?? "").replace(/\D/g, ""));
}

const ESTILO = `
.d-zap{position:fixed;right:calc(14px + env(safe-area-inset-right));bottom:calc(var(--zap-base,14px) + env(safe-area-inset-bottom));z-index:90;display:inline-flex;align-items:center;height:52px;padding:0 14px;border-radius:26px;background:#0f7a45;color:#fff;font:600 16px/1 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",sans-serif;letter-spacing:0;text-transform:none;text-decoration:none;box-shadow:0 1px 2px rgba(0,0,0,.3),0 6px 18px rgba(0,0,0,.24);-webkit-tap-highlight-color:transparent}
.d-zap-pedido{right:auto;left:calc(14px + env(safe-area-inset-left))}
.d-zap:hover{background:#0c6a3b}
.d-zap:active{transform:scale(.97)}
.d-zap:focus-visible{outline:3px solid #fff;outline-offset:2px}
.d-zap svg{flex:none;display:block}
/* No alto, a palavra; descendo, só o ícone, para não tapar o conteúdo. */
.d-zap b{display:block;font:inherit;overflow:hidden;white-space:nowrap;max-width:110px;padding-inline:9px 5px}
@supports (animation-timeline:scroll()){.d-zap b{animation:d-zap-recolhe linear both;animation-timeline:scroll(root);animation-range:240px 420px}}
@keyframes d-zap-recolhe{to{max-width:0;padding-inline:0;opacity:0}}
@media print{.d-zap{display:none}}
`;

export function BotaoWhatsapp({
  skinId,
  theme,
  whatsapp,
  idioma,
  agenda,
}: {
  skinId: string;
  theme: Pick<Theme, "botaoWhatsapp">;
  whatsapp?: string;
  idioma?: string;
  /** Em "Pelo site" ele não existe. */
  agenda?: AgendaNaSkin;
}) {
  if (agenda?.modo === "site") return null;
  if (!mostraBotaoWhatsapp(skinId, theme, whatsapp)) return null;
  const m = microcopiaDemo(idioma);
  const digitos = (whatsapp ?? "").replace(/\D/g, "");
  const base = ALTURA_DA_BARRA[skinId];
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: ESTILO }} />
      <a
        className={base ? "d-zap d-zap-pedido" : "d-zap"}
        style={base ? ({ "--zap-base": `${base}px` } as CSSProperties) : undefined}
        href={`https://wa.me/${digitos}?text=${encodeURIComponent(m.maisInformacoes)}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={m.conversarNoWhatsapp}
        {...marcaDoBotao(agenda, "https://wa.me/", "zap")}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
          <path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zM8 11h.01M12 11h.01M16 11h.01" />
        </svg>
        {base ? null : <b>WhatsApp</b>}
      </a>
    </>
  );
}
