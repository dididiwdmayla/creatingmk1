"use client";

import { useRef } from "react";

/**
 * Menu da abertura. Rola junto com a página: o nome do negócio já é o
 * desenho da primeira tela, e uma barra fixa o repetiria o tempo todo. É um
 * `<details>`, que abre sem JavaScript; o script só fecha depois do toque.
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
    <header className="be-topo">
      {cidade && (
        <p data-demo-slot="cidade" className="be-topo-cidade">
          {cidade}
        </p>
      )}
      {links.length > 0 && (
        <details ref={menu} className="be-menu">
          <summary>
            {menuTexto}
            <span aria-hidden="true" className="be-menu-icone" />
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
