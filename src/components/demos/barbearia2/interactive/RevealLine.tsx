import { Entrada } from "@/lib/demos/animacao/Entrada";
import type { Animacao } from "@/lib/demos/types";

/**
 * Linha divisória que "abre" da esquerda pra direita (scaleX 0 → 1) — o
 * `data-reveal="line"` do material bruto, usado antes da etiqueta de toda
 * seção não-fixa. Curva distinta do resto das entradas (fiel ao original),
 * duração escala com `theme.animacao`. `delay` em segundos; `abertura` =
 * a linha do hero, que anima em CSS desde o primeiro quadro.
 */
const DURACAO_MS: Record<"sutil" | "marcante", number> = { sutil: 700, marcante: 1200 };

export function RevealLine({
  animacao,
  delay = 0,
  abertura,
  className = "",
}: {
  animacao: Animacao;
  delay?: number;
  abertura?: boolean;
  className?: string;
}) {
  if (animacao === "nenhuma") return <div className={className} aria-hidden="true" />;
  return (
    <Entrada
      de="scaleX(0)"
      semFade
      duracaoMs={DURACAO_MS[animacao]}
      atrasoMs={delay * 1000}
      curva="cubic-bezier(0.83,0,0.17,1)"
      abertura={abertura}
      className={`origin-left ${className}`}
      aria-hidden="true"
    />
  );
}
