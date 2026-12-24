"use client";

import { type CSSProperties, type ReactNode, useEffect, useState } from "react";

/** Atributo no `<html>` que apaga a splash antes do primeiro quadro. */
const ATRIBUTO = "data-d-splash-vista";

/**
 * SPLASH DE ABERTURA (`Theme.intro`) que se desmonta SOZINHA.
 *
 * A camada sai no HTML do servidor, cobrindo a página desde o primeiro
 * quadro (sem isso o visitante via a página, depois a splash, depois a
 * página de novo), e quem a tira da frente é a própria animação CSS: ao fim
 * dela a camada fica `visibility: hidden`. Antes ela só saía quando o
 * JavaScript hidratava e um timer do React a desmontava — sem JavaScript, a
 * demo inteira ficava atrás de uma cortina colorida para sempre, e num
 * celular lento a cortina ficava o tempo do download a mais.
 *
 * Uma vez por sessão: o script mínimo ao lado lê a marca do
 * `sessionStorage` antes de a camada ser pintada. Na navegação feita pelo
 * cliente (a prévia do editor) o React não executa script nenhum, e aí é o
 * efeito que desmonta.
 */
export function Splash({
  chave,
  ativa,
  permanenciaMs,
  saidaMs,
  saida,
  className,
  style,
  children,
}: {
  /** Chave do `sessionStorage`. */
  chave: string;
  ativa: boolean;
  /** Quanto a camada fica antes de começar a sair. */
  permanenciaMs: number;
  saidaMs: number;
  /** Como ela sai: dissolvendo, ou subindo como cortina. */
  saida: "dissolve" | "sobe";
  className: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const [montada, setMontada] = useState(ativa);

  useEffect(() => {
    if (!ativa) return;
    const pular =
      sessionStorage.getItem(chave) !== null ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    sessionStorage.setItem(chave, "1");
    const t = setTimeout(() => setMontada(false), pular ? 0 : permanenciaMs + saidaMs);
    return () => clearTimeout(t);
  }, [ativa, chave, permanenciaMs, saidaMs]);

  if (!ativa || !montada) return null;

  return (
    <>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem(${JSON.stringify(chave)}))document.documentElement.setAttribute("${ATRIBUTO}","")}catch(e){}`,
        }}
      />
      <div
        className={`d-splash ${className}`}
        style={{
          ...style,
          animation:
            saida === "sobe"
              ? `d-splash-sobe ${saidaMs}ms cubic-bezier(0.7,0,0.2,1) ${permanenciaMs}ms forwards`
              : `d-splash-dissolve ${saidaMs}ms ease-in-out ${permanenciaMs}ms forwards`,
        }}
        aria-hidden="true"
      >
        {children}
      </div>
    </>
  );
}
