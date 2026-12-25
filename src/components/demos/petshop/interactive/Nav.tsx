"use client";

import { useRef } from "react";

/**
 * Faixa do alto: cidade (quando o lead tem) e menu. Rola com a página, porque
 * o nome já é a primeira tela. É um `<details>`, que abre sem JavaScript; o
 * script só fecha depois do toque.
 */
export function Nav({
  cidade,
  links,
  menuTexto,
}: {
  cidade?: string;
  links: { href: string; label: string }[];
  menuTexto: string;
}) {
  const menu = useRef<HTMLDetailsElement>(null);

  return (
    <header className="pf-topo">
      {cidade && (
        <p data-demo-slot="cidade" className="pf-topo-cidade">
          {cidade}
        </p>
      )}
      {links.length > 0 && (
        <details ref={menu} className="pf-menu">
          <summary>
            {menuTexto}
            <span aria-hidden="true" className="pf-menu-icone" />
          </summary>
          <nav>
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={() => menu.current?.removeAttribute("open")}>
                {link.label}
              </a>
            ))}
          </nav>
        </details>
      )}
    </header>
  );
}
