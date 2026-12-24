import type { ReactNode } from "react";

import { Entrada } from "@/lib/demos/animacao/Entrada";
import type { Animacao } from "@/lib/demos/types";

/**
 * Entrada fiel ao `data-reveal` do material bruto: fade +
 * `translateY(26px)`, 900ms, `cubic-bezier(.22,.61,.21,1)`, com atraso
 * (`data-delay`) em ms. Diferente de `SectionReveal.tsx` (que embrulha
 * SEÇÕES inteiras e respeita o override `DemoSecao.animacaoEntrada`): este
 * é para o escalonamento FINO de elementos pequenos dentro de uma seção —
 * o original também só tinha um tipo (fade+sobe), nunca esquerda/direita.
 * `abertura` = o que nasce na tela (o hero), animado em CSS.
 */
export function Reveal({
  animacao,
  atraso = 0,
  abertura,
  children,
  className,
}: {
  animacao: Animacao;
  atraso?: number;
  abertura?: boolean;
  children: ReactNode;
  className?: string;
}) {
  if (animacao === "nenhuma") return <div className={className}>{children}</div>;
  return (
    <Entrada
      de="translateY(26px)"
      duracaoMs={900}
      atrasoMs={atraso}
      curva="cubic-bezier(0.22,0.61,0.21,1)"
      abertura={abertura}
      className={className}
    >
      {children}
    </Entrada>
  );
}
