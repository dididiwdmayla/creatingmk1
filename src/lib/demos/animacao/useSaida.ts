"use client";

import { useEffect, useState } from "react";

/**
 * Mantém montado, por `ms`, o que acabou de fechar — o tempo da animação de
 * saída em CSS. É o pedaço do `AnimatePresence` que as skins usavam (aviso
 * de botão, menu, frase da lente) sem o resto da biblioteca.
 */
export function useSaida(aberto: boolean, ms: number): { montado: boolean; saindo: boolean } {
  const [montado, setMontado] = useState(aberto);
  if (aberto && !montado) setMontado(true);
  useEffect(() => {
    if (aberto || !montado) return;
    const t = setTimeout(() => setMontado(false), ms);
    return () => clearTimeout(t);
  }, [aberto, montado, ms]);
  return { montado: aberto || montado, saindo: !aberto && montado };
}
