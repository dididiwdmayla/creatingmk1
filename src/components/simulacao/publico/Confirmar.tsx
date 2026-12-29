"use client";

import { avisarAgenda } from "@/lib/demos/sinalAgenda";
import { falasDe } from "@/lib/simulacao/falas";
import type { SaidaPublica } from "@/lib/simulacao/publico";
import { preencher } from "@/lib/simulacao/texto";
import { linkWhatsApp } from "@/lib/wa";

/**
 * O ÚLTIMO BOTÃO da página pública. Nada foi marcado: ele abre a conversa (ou
 * a ligação) com o comércio de verdade, e a mensagem já vai escrita.
 *
 * É um link, e não um `window.open`: funciona em navegador que barra janela, e
 * segurar o dedo mostra para onde vai.
 */
export function Confirmar({
  saida,
  idioma,
  negocio,
  mensagem,
  conferir,
}: {
  saida: SaidaPublica;
  idioma: string;
  negocio: string;
  /** Ausente: ainda falta escolher alguma coisa. */
  mensagem: string | undefined;
  /** Falta o nome? Leva até o campo e segura o toque. */
  conferir(): boolean;
}) {
  const f = falasDe(idioma).pub;
  const zap = saida.por === "whatsapp";
  const rotulo = zap ? f.confirmarZap : f.ligar;
  // A nota fica desde o começo: aparecer no fim empurraria o que se está lendo.
  const nota = <p className="apx-det">{zap ? preencher(f.notaZap, { negocio }) : f.notaLigar}</p>;
  if (!mensagem) {
    return (
      <>
        {zap && nota}
        <button type="button" className="apx-botao" disabled>
          {rotulo}
        </button>
      </>
    );
  }
  return (
    <>
      {nota}
      {!zap && <p className="apx-cartao apx-recado">{mensagem}</p>}
      <a
        className="apx-botao"
        href={zap ? linkWhatsApp(mensagem, saida.numero) : `tel:${saida.numero}`}
        {...(zap && { target: "_blank", rel: "noopener noreferrer" })}
        onClick={(e) => {
          if (!conferir()) return e.preventDefault();
          avisarAgenda("confirmou");
        }}
      >
        {rotulo}
      </a>
      {!zap && saida.mostrar && <p className="apx-det apx-centro">{saida.mostrar}</p>}
    </>
  );
}
