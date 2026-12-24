import type { ReactNode } from "react";

import { Entrada } from "@/lib/demos/animacao/Entrada";
import type { Animacao } from "@/lib/demos/types";

/**
 * Entrada fiel ao `data-reveal` do material bruto: fade + slide de baixo,
 * uma vez, com a curva do original. A intensidade (distância/duração)
 * escala com `theme.animacao`, igual ao SectionReveal.
 *
 * Usado para o escalonamento item a item que o original faz nos blocos de
 * texto (as duas linhas do Manifesto, os três pilares do Ritual).
 * `abertura` marca o que nasce na tela (o hero inteiro): ali a entrada é
 * CSS e começa no primeiro quadro, sem esperar o JavaScript.
 */
const PRESETS: Record<"sutil" | "marcante", { dist: number; duracaoMs: number }> = {
  sutil: { dist: 12, duracaoMs: 400 },
  marcante: { dist: 20, duracaoMs: 600 },
};

export function FadeUp({
  animacao,
  delay = 0,
  abertura,
  className,
  children,
}: {
  animacao: Animacao;
  /** Atraso da entrada, em segundos. */
  delay?: number;
  abertura?: boolean;
  className?: string;
  children: ReactNode;
}) {
  if (animacao === "nenhuma") return <div className={className}>{children}</div>;
  const { dist, duracaoMs } = PRESETS[animacao];
  return (
    <Entrada
      de={`translateY(${dist}px)`}
      duracaoMs={duracaoMs}
      atrasoMs={delay * 1000}
      curva="cubic-bezier(0.22,1,0.36,1)"
      abertura={abertura}
      className={className}
    >
      {children}
    </Entrada>
  );
}
