"use client";

import { type RefObject, useEffect } from "react";

import type { Movimento } from "./abertura";

/**
 * ENTRADA DE CONTEÚDO: o desenho que a multimarcas, a tatuagem2 e a
 * barbearia brasileira já usavam (cada uma com a sua cópia), num lugar só.
 *
 * **O HTML servido é sempre visível.** Nada nasce com `opacity: 0`: sem
 * JavaScript, com o JavaScript atrasado ou com o observador falhando, o
 * texto está na página. A entrada só é ARMADA no cliente, e só para o que
 * ainda está abaixo da tela — o que já está à vista não pisca.
 *
 * O que está à vista na chegada (a abertura) tem a entrada dela em CSS puro
 * — `estiloDaAbertura` (./abertura.ts), que roda no primeiro quadro, antes de qualquer
 * script.
 */
export function useEntrada(
  ref: RefObject<HTMLElement | null>,
  ativa: boolean,
  { de, duracaoMs, atrasoMs = 0, curva, semFade = false }: Movimento,
) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !ativa || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let armada = false;
    let animacao: Animation | undefined;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!armada) {
          // Primeira resposta do observador = a posição na chegada. Vem
          // sem `getBoundingClientRect`: numa página com 30 entradas, ler e
          // escrever em cada uma recalculava o layout 30 vezes seguidas.
          if (entrada.isIntersecting || entrada.boundingClientRect.top < innerHeight) {
            observador.disconnect();
            return;
          }
          armada = true;
          el.style.opacity = "0";
          return;
        }
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        el.style.opacity = "";
        animacao = el.animate(
          semFade
            ? [{ transform: de ?? "none" }, { transform: "none" }]
            : [
                { opacity: 0, ...(de && { transform: de }) },
                { opacity: 1, ...(de && { transform: "none" }) },
              ],
          { duration: duracaoMs, delay: atrasoMs, easing: curva, fill: "backwards" },
        );
      },
      // Limiar 0: seção mais alta que a tela também entra.
      { threshold: 0 },
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      animacao?.cancel();
      el.style.opacity = "";
    };
  }, [ref, ativa, de, duracaoMs, atrasoMs, curva, semFade]);
}
