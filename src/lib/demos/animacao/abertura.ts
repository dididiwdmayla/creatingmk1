import type { CSSProperties } from "react";

/*
 * Fora de `useEntrada.ts` de propósito: aquele é um módulo de cliente, e uma
 * FUNÇÃO exportada de lá não pode ser chamada por um componente de servidor
 * (as skins são) — o build passa, o teste passa, e a rota quebra em runtime.
 */
export interface Movimento {
  /** `transform` de partida ("translateY(26px)"). Ausente = só o fade. */
  de?: string;
  duracaoMs: number;
  atrasoMs?: number;
  /** Curva CSS ("cubic-bezier(...)"). */
  curva: string;
  /** Sem fade: só o `transform` anima (ex.: o fio que se abre em `scaleX`). */
  semFade?: boolean;
}

/**
 * A mesma entrada para o que já nasce NA TELA, em CSS puro (`d-abertura`,
 * em globals.css). `backwards`, nunca `both`: terminada a animação não
 * sobra `transform`, que prenderia elemento fixo e grudado (`sticky`).
 */
export function estiloDaAbertura({
  de,
  duracaoMs,
  atrasoMs = 0,
  curva,
  semFade,
}: Movimento): CSSProperties {
  return {
    animation: `${semFade ? "d-abertura-mover" : "d-abertura"} ${duracaoMs}ms ${curva} ${atrasoMs}ms backwards`,
    ...(de && { "--d-abertura-de": de }),
  } as CSSProperties;
}
