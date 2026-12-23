"use client";

import { useRef } from "react";

/**
 * Menu do topo: um `<details>`, que abre sem JavaScript. O script só fecha
 * depois do toque num link.
 */
export function Menu({
  texto,
  links,
}: {
  texto: string;
  links: { href: string; label: string; slot?: string }[];
}) {
  const menu = useRef<HTMLDetailsElement>(null);
  if (links.length === 0) return null;
  return (
    <details ref={menu} className="ts-menu">
      <summary>{texto}</summary>
      <nav>
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            data-demo-slot={link.slot}
            onClick={() => menu.current?.removeAttribute("open")}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </details>
  );
}
