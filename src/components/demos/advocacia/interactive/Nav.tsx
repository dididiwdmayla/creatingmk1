"use client";

import { useEffect, useRef } from "react";

import { assinarRolagem } from "@/lib/demos/animacao/rolagem";

/**
 * Cabeçalho em UMA linha, preso no topo. No material bruto a navegação
 * quebrava em duas linhas no celular e ficava fixa por cima da página; aqui
 * os links cabem na linha a partir de 1024 px e, abaixo disso, moram num
 * `<details>` — abre e fecha sem JavaScript, e o script só fecha o menu
 * depois do toque num link.
 */
export function Nav({
  nome,
  rotulo,
  links,
  menuTexto,
}: {
  nome: string;
  rotulo?: string;
  links: { href: string; label: string }[];
  menuTexto: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    let rolou = false;
    const ler = () => {
      rolou = window.scrollY > 40;
    };
    const escrever = () => ref.current?.toggleAttribute("data-rolou", rolou);
    ler();
    escrever();
    return assinarRolagem({ ler, escrever });
  }, []);

  const itens = links.map((link) => (
    <a key={link.href} href={link.href} onClick={() => menu.current?.removeAttribute("open")}>
      {link.label}
    </a>
  ));

  return (
    <header ref={ref} className="ad-nav">
      <div className="ad-caixa ad-nav-linha">
        <a href="#topo" className="ad-nav-marca">
          <span className="ad-balanca" aria-hidden="true" />
          <span className="ad-nav-nome">{nome}</span>
          {rotulo && <span className="ad-nav-rotulo">{rotulo}</span>}
        </a>
        {itens.length > 0 && (
          <>
            <nav className="ad-nav-links">{itens}</nav>
            <details ref={menu} className="ad-nav-menu">
              <summary>
                {menuTexto}
                <span aria-hidden="true" className="ad-nav-icone" />
              </summary>
              <nav>{itens}</nav>
            </details>
          </>
        )}
      </div>
    </header>
  );
}
