"use client";

import { useEffect, useRef, useState } from "react";

import { criarMola } from "@/lib/demos/animacao/mola";

/**
 * Cursor customizado — ponto sólido de pigmento, fiel ao
 * material bruto (`[data-cursor]`, 14px → 40px sobre link/botão, cor =
 * pigmento da seção atual via `--d-pigment`, escrita por PigmentTracker).
 * Some em touch devices, sem hover, e com prefers-reduced-motion.
 */
export function CustomCursor() {
  const [isVisible, setIsVisible] = useState(false);
  const [big, setBig] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    const t = setTimeout(() => setIsVisible(true), 0);
    document.body.style.cursor = "none";

    const mola = criarMola({ rigidez: 500, amortecimento: 34, massa: 0.4 }, (x, y) => {
      if (ref.current) ref.current.style.transform = `translate3d(${x}px,${y}px,0)`;
    });
    const handleMouseMove = (e: MouseEvent) => mola.seguir(e.clientX - 7, e.clientY - 7);
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      setBig(Boolean(target.closest("a, button")));
    };

    window.addEventListener("pointermove", handleMouseMove);
    document.addEventListener("pointerover", handleMouseOver, true);
    return () => {
      clearTimeout(t);
      mola.parar();
      window.removeEventListener("pointermove", handleMouseMove);
      document.removeEventListener("pointerover", handleMouseOver, true);
      document.body.style.cursor = "auto";
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[9999] hidden rounded-full md:block"
      style={{
        width: big ? 40 : 14,
        height: big ? 40 : 14,
        // Fora da tela até o primeiro movimento; daí em diante quem escreve é a mola.
        transform: "translate3d(-100px,-100px,0)",
        backgroundColor: "var(--d-pigment, var(--d-accent))",
        boxShadow: "0 0 0 1px color-mix(in srgb, var(--d-bg) 72%, transparent)",
        transition: "width 250ms, height 250ms, background-color 400ms",
      }}
    />
  );
}
