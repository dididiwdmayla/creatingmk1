"use client";

import { type RefObject, useEffect } from "react";

import { assinarRolagem } from "./rolagem";

/**
 * Paralaxe vertical: o `alvo` desliza de `de` a `ate` (px) enquanto a
 * `caixa` atravessa a tela — do instante em que a borda de cima dela entra
 * por baixo até a borda de baixo sair por cima. É o
 * `useScroll({ offset: ["start end", "end start"] })` + `useTransform` que
 * as skins usavam.
 *
 * Só trabalha enquanto a caixa está perto da tela: um observador liga e
 * desliga a assinatura da rolagem, então uma página com oito fotos em
 * paralaxe paga pelas duas que aparecem, não pelas oito.
 */
export function useParalaxe(
  caixa: RefObject<HTMLElement | null>,
  alvo: RefObject<HTMLElement | null>,
  de: number,
  ate: number,
  ativa = true,
) {
  useEffect(() => {
    const el = caixa.current;
    const movel = alvo.current;
    if (!el || !movel || !ativa || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let y = 0;
    const ler = () => {
      const r = el.getBoundingClientRect();
      const p = (innerHeight - r.top) / (innerHeight + r.height);
      y = de + (ate - de) * Math.min(1, Math.max(0, p));
    };
    const escrever = () => {
      movel.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    };

    let desligar: (() => void) | undefined;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting && !desligar) {
          ler();
          escrever();
          desligar = assinarRolagem({ ler, escrever });
        } else if (!entrada.isIntersecting && desligar) {
          desligar();
          desligar = undefined;
        }
      },
      { rootMargin: "20% 0px" },
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      desligar?.();
      movel.style.transform = "";
    };
  }, [caixa, alvo, de, ate, ativa]);
}
