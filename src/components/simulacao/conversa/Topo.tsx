"use client";

import { useEffect, useState, type ReactNode } from "react";

import { Marca } from "./icones";
import { ESTILO_CONVERSA } from "./estilo";

/** A moldura do aplicativo: nome, marca e a etiqueta, em qualquer tela dele. */
export function Aplicativo({
  nome,
  demonstracao,
  children,
}: {
  nome: string;
  demonstracao: string;
  children: ReactNode;
}) {
  const tela = useTelaVisivel();
  return (
    <div className="msg">
      <style dangerouslySetInnerHTML={{ __html: ESTILO_CONVERSA }} />
      <div className="msg-fundo" />
      <div className="msg-tela" ref={tela}>
        <FaixaDoAplicativo nome={nome} demonstracao={demonstracao} />
        {children}
      </div>
    </div>
  );
}

export function FaixaDoAplicativo({ nome, demonstracao }: { nome: string; demonstracao: string }) {
  return (
    <p className="msg-app">
      <Marca />
      <b>{nome}</b>
      <span className="msg-demo">{demonstracao}</span>
    </p>
  );
}

/**
 * O teclado do celular cobre a página em vez de encolhê-la. Aqui a tela do
 * aplicativo segue a área que SOBRA, e a barra de escrever fica em cima dele.
 */
function useTelaVisivel() {
  const [el, ref] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv || !el) return;
    const medir = () => {
      el.style.setProperty("--vv-altura", `${Math.round(vv.height)}px`);
      el.style.setProperty("--vv-topo", `${Math.round(vv.offsetTop)}px`);
    };
    medir();
    vv.addEventListener("resize", medir);
    vv.addEventListener("scroll", medir);
    return () => {
      vv.removeEventListener("resize", medir);
      vv.removeEventListener("scroll", medir);
    };
  }, [el]);
  return ref;
}

export function FotoDoContato({ nome, foto, grande }: { nome: string; foto?: string; grande?: boolean }) {
  const props = { className: "msg-foto", "data-g": grande ? "" : undefined };
  // eslint-disable-next-line @next/next/no-img-element -- já veio com a página do site
  if (foto) return <img {...props} src={foto} alt="" draggable={false} />;
  return (
    <span {...props} aria-hidden="true">
      {nome.trim().charAt(0).toUpperCase()}
    </span>
  );
}
