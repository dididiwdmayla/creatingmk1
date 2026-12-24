"use client";

import { useEffect, useRef } from "react";

import { contarAoEntrar } from "@/lib/demos/animacao/contagem";
import { formatarContador, parseContador } from "./contador";

const DURACAO_MS = 1700;

/**
 * Contagem animada ao entrar no viewport — fiel ao `data-count`/
 * `AumigoFX.counters()` do material bruto (uma vez só, easing cúbico). O
 * alvo/prefixo/sufixo são extraídos do próprio texto (ver ./contador.ts)
 * pra não precisar de campos novos no contrato: o editor continua editando
 * um `DemoItem.titulo` normal.
 *
 * O HTML do servidor traz o texto FINAL. Antes ele trazia o zero de
 * partida, e sem JavaScript a página dizia "0 pets atendidos".
 */
export function Counter({ texto }: { texto: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    const contador = parseContador(texto);
    if (!el || !contador) return;
    return contarAoEntrar(el, texto, (p) => formatarContador(contador.alvo * p, contador), {
      duracaoMs: DURACAO_MS,
      limiar: 0.5,
      curva: (t) => 1 - (1 - t) ** 3,
    });
  }, [texto]);

  return <span ref={ref}>{texto}</span>;
}
