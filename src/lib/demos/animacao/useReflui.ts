"use client";

import { type RefObject, useLayoutEffect, useRef } from "react";

/**
 * Reacomodação animada (FLIP) dos filhos diretos de uma grade: quando a
 * lista muda, cada item que continua desliza da posição antiga para a nova,
 * e o que chega entra crescendo. É o `layout` do motion para o único lugar
 * que o usava (o filtro do estoque da multimarcas).
 *
 * A posição antiga é a do fim do último render — medida no próprio efeito,
 * nunca por quadro. `assinatura` diz quando a lista mudou; sem mudança não
 * há leitura de layout nenhuma.
 */
export function useReflui(grade: RefObject<HTMLElement | null>, assinatura: string) {
  const antes = useRef<Map<string, { x: number; y: number }> | null>(null);

  useLayoutEffect(() => {
    const el = grade.current;
    if (!el) return;
    const itens = [...el.children].filter((c): c is HTMLElement => c instanceof HTMLElement);
    const reduzida = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const agora = new Map<string, { x: number; y: number }>();
    for (const item of itens) {
      agora.set(item.dataset.reflui ?? "", { x: item.offsetLeft, y: item.offsetTop });
    }
    const anterior = antes.current;
    antes.current = agora;
    // Primeira montagem: o estoque veio pronto do servidor, nada entra.
    if (!anterior || reduzida) return;
    for (const item of itens) {
      const id = item.dataset.reflui ?? "";
      const de = anterior.get(id);
      const para = agora.get(id)!;
      const opcoes = { duration: 350, easing: "cubic-bezier(0.2,0.9,0.25,1)" };
      if (!de) {
        item.animate([{ opacity: 0, transform: "scale(0.86)" }, { opacity: 1, transform: "none" }], opcoes);
      } else if (de.x !== para.x || de.y !== para.y) {
        item.animate(
          [{ transform: `translate(${de.x - para.x}px,${de.y - para.y}px)` }, { transform: "none" }],
          opcoes,
        );
      }
    }
  }, [grade, assinatura]);
}
