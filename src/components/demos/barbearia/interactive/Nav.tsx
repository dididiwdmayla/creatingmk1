"use client";

import { useRef } from "react";

/**
 * Cabeçalho de uma linha. Os links moram num `<details>`, que abre sem
 * JavaScript; o script só fecha o menu depois do toque num link.
 */
export function Nav({
  nome,
  links,
  menuTexto,
}: {
  nome: string;
  links: { href: string; label: string; slot: string }[];
  menuTexto: string;
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  return (
    <header className="be-nav">
      <div className="be-caixa be-nav-linha">
        <a href="#topo" className="be-nav-nome">
          {nome}
        </a>
        {links.length > 0 && (
          <>
            <nav className="be-nav-links">
              {links.map((link) => (
                <a key={link.href} href={link.href} data-demo-slot={link.slot}>
                  {link.label}
                </a>
              ))}
            </nav>
            <details ref={menu} className="be-nav-menu">
              <summary>
                {menuTexto}
                <span aria-hidden="true" className="be-nav-icone" />
              </summary>
              <nav>
                {links.map((link) => (
                  <a key={link.href} href={link.href} onClick={() => menu.current?.removeAttribute("open")}>
                    {link.label}
                  </a>
                ))}
              </nav>
            </details>
          </>
        )}
      </div>
    </header>
  );
}
