"use client";

import { useEffect, useRef, useState } from "react";

import { criarMola } from "@/lib/demos/animacao/mola";

/** Até o primeiro movimento do mouse; daí em diante a posição é do script. */
const FORA_DA_TELA = "translate3d(-100px,-100px,0)";

/**
 * Cursor customizado — ponto exato + anel com leve atraso (mola), que
 * cresce e fica sólido sobre links/botões/inputs/cards de veículo. Fiel ao
 * material bruto (`setupCursor`): só em ponteiro fino (mouse), escondido em
 * touch/reduced-motion. Posição escrita direto no DOM; o estado do React só
 * muda quando o ponteiro entra ou sai de um alvo.
 */
export function CustomCursor({ accent }: { accent: string }) {
  const [visivel, setVisivel] = useState(false);
  const [hot, setHot] = useState(false);
  const ponto = useRef<HTMLDivElement>(null);
  const anel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const t = setTimeout(() => setVisivel(true), 0);
    const mola = criarMola({ rigidez: 260, amortecimento: 30, massa: 0.4 }, (x, y) => {
      if (anel.current) anel.current.style.transform = `translate3d(${x}px,${y}px,0)`;
    });

    const onMove = (e: MouseEvent) => {
      if (ponto.current) ponto.current.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      mola.seguir(e.clientX, e.clientY);
    };
    const onOver = (e: MouseEvent) => {
      const alvo = e.target as HTMLElement;
      setHot(Boolean(alvo.closest("a, button, input, [data-car]")));
    };

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    return () => {
      clearTimeout(t);
      mola.parar();
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
    };
  }, []);

  if (!visivel) return null;

  const tamanho = hot ? 58 : 36;

  return (
    <>
      <div
        ref={ponto}
        className="pointer-events-none fixed left-0 top-0 z-[10001] hidden h-[6px] w-[6px] -ml-[3px] -mt-[3px] rounded-full md:block"
        style={{ background: accent, transform: FORA_DA_TELA }}
        aria-hidden="true"
      />
      <div
        ref={anel}
        className="pointer-events-none fixed left-0 top-0 z-[10000] hidden rounded-full border-[1.5px] md:block"
        style={{
          transform: FORA_DA_TELA,
          width: tamanho,
          height: tamanho,
          marginLeft: -tamanho / 2,
          marginTop: -tamanho / 2,
          borderColor: hot ? accent : `color-mix(in srgb, ${accent} 55%, transparent)`,
          transition: "width .25s ease, height .25s ease, border-color .25s ease, margin .25s ease",
        }}
        aria-hidden="true"
      />
    </>
  );
}
