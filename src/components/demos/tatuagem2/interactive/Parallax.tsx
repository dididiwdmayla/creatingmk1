"use client";

import { useRef, type ReactNode } from "react";

import { useParalaxe } from "@/lib/demos/animacao/useParalaxe";
import type { Animacao } from "@/lib/demos/types";

/**
 * Parallax vertical sutil em imagens, fiel ao `<Parallax>` do material
 * bruto. O deslocamento escala com `theme.animacao`; em "nenhuma"/
 * prefers-reduced-motion a imagem fica parada, sem custo de rolagem. A
 * medição é a compartilhada (lib/demos/animacao/useParalaxe.ts), que só
 * trabalha para a foto que está na tela.
 */
const OFFSET: Record<Animacao, number> = { nenhuma: 0, sutil: 20, marcante: 44 };

export function Parallax({
  animacao,
  className = "",
  children,
}: {
  animacao: Animacao;
  className?: string;
  children: ReactNode;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const alvo = useRef<HTMLDivElement>(null);
  const offset = OFFSET[animacao];
  useParalaxe(caixa, alvo, -offset, offset, offset > 0);

  return (
    <div ref={caixa} className={`relative overflow-hidden ${className}`}>
      <div ref={alvo} className="relative h-full w-full">
        {children}
      </div>
    </div>
  );
}
