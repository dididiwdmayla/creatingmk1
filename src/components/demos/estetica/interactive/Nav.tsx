"use client";

import { useRef } from "react";

/**
 * Cabeçalho fixo, em uma linha. O seletor de tema do original, que cobria o
 * conteúdo durante toda a rolagem no celular, não existe aqui: o tema é
 * escolhido no editor. Abaixo de 1024 px os links moram num `<details>`, que
 * abre sem JavaScript; o script só fecha o menu depois do toque num link.
 */
export function Nav({
  nome,
  links,
  menuTexto,
}: {
  nome: string;
  links: { href: string; label: string; slot?: string }[];
  menuTexto: string;
}) {
  const menu = useRef<HTMLDetailsElement>(null);

  return (
    <header className="es-nav">
      <div className="es-caixa es-nav-linha">
        <a href="#topo" className="es-nav-nome">
          {nome}
        </a>
        {links.length > 0 && (
          <>
            <nav className="es-nav-links">
              {links.map((link) => (
                <a key={link.href} href={link.href} data-demo-slot={link.slot}>
                  {link.label}
                </a>
              ))}
            </nav>
            <details ref={menu} className="es-nav-menu">
              <summary>
                {menuTexto}
                <span aria-hidden="true" className="es-nav-icone" />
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
