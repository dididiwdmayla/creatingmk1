"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { assinarRolagem } from "@/lib/demos/animacao/rolagem";
import type { Animacao } from "@/lib/demos/types";

/**
 * Parallax sutil da imagem do hero no scroll — fiel ao original
 * (`translateY(Math.min(90, scrollY * 0.07))`, sem lib, throttled por
 * rAF). O material bruto só liga isso quando `animacoes` está ativo
 * (`if (anim && this._hero)`), então aqui também gateamos por
 * `Theme.animacao !== "nenhuma"` — igual ao CustomCursor.tsx.
 */
export function ParallaxHero({
  animacao,
  children,
}: {
  animacao: Animacao;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (animacao === "nenhuma") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;

    // Passados os 90px o deslocamento satura; daí em diante (a página
    // inteira menos o começo) não há o que escrever.
    let y = 0;
    let escrito = -1;
    const ler = () => {
      y = Math.min(90, window.scrollY * 0.07);
    };
    const escrever = () => {
      if (y === escrito) return;
      escrito = y;
      el.style.transform = `translateY(${y}px)`;
    };
    ler();
    escrever();
    return assinarRolagem({ ler, escrever });
  }, [animacao]);

  return (
    <div ref={ref} className="will-change-transform">
      {children}
    </div>
  );
}
