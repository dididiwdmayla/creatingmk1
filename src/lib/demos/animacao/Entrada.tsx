"use client";

import { useRef, type ReactNode } from "react";

import type { Animacao } from "../types";
import { estiloDaAbertura, type Movimento } from "./abertura";
import { useEntrada } from "./useEntrada";

/** Direção da entrada de uma seção (`DemoSecao.animacaoEntrada`). */
export type RevealTipo = "padrao" | "fade" | "esquerda" | "direita";

/**
 * Bloco com entrada. `abertura` = já está na tela na chegada: anima em CSS,
 * sem esperar script. Sem ela, espera o visitante rolar até o bloco.
 */
export function Entrada({
  ativa = true,
  abertura = false,
  className,
  children,
  "aria-hidden": ariaHidden,
  ...movimento
}: Movimento & {
  ativa?: boolean;
  abertura?: boolean;
  className?: string;
  children?: ReactNode;
  "aria-hidden"?: "true";
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEntrada(ref, ativa && !abertura, movimento);
  return (
    <div
      ref={ref}
      className={className}
      style={ativa && abertura ? estiloDaAbertura(movimento) : undefined}
      aria-hidden={ariaHidden}
    >
      {children}
    </div>
  );
}

/** `transform` de partida de cada direção. */
export function partidaDaEntrada(tipo: RevealTipo, distanciaPx: number): string | undefined {
  if (tipo === "fade") return undefined;
  if (tipo === "esquerda") return `translateX(${-distanciaPx}px)`;
  if (tipo === "direita") return `translateX(${distanciaPx}px)`;
  return `translateY(${distanciaPx}px)`;
}

const PRESETS: Record<"sutil" | "marcante", { dist: number; duracaoMs: number }> = {
  sutil: { dist: 20, duracaoMs: 500 },
  marcante: { dist: 56, duracaoMs: 800 },
};

/**
 * Entrada de SEÇÃO, com a intensidade de `theme.animacao` e a direção do
 * override por seção. `className` vai para o invólucro porque às vezes ele É
 * o item da grade (o cartão do bento da imobiliária carrega `col-span`).
 */
export function EntradaDeSecao({
  animacao,
  tipo = "padrao",
  abertura,
  className,
  children,
}: {
  animacao: Animacao;
  tipo?: RevealTipo;
  /** A seção que abre a página — ver `Entrada`. */
  abertura?: boolean;
  className?: string;
  children: ReactNode;
}) {
  if (!children) return null;
  if (animacao === "nenhuma") {
    return className ? <div className={className}>{children}</div> : <>{children}</>;
  }
  const { dist, duracaoMs } = PRESETS[animacao];
  return (
    <Entrada
      de={partidaDaEntrada(tipo, dist)}
      duracaoMs={duracaoMs}
      curva="cubic-bezier(0.16,1,0.3,1)"
      abertura={abertura}
      className={className}
    >
      {children}
    </Entrada>
  );
}
