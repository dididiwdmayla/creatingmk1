"use client";

import { useEffect, useRef } from "react";

import { contarAoEntrar } from "@/lib/demos/animacao/contagem";
import { formatarNumero, parseNumeroFormatado } from "./logic";

/**
 * Contador que sobe do zero até o valor alvo quando entra no viewport
 * (easing quártico, ~1.3s) — fiel ao `countTo` do material bruto. O texto
 * de entrada (`valor`, ex.: "+1.200", "15 anos") já carrega
 * prefixo/sufixo/casas decimais (ver parseNumeroFormatado); só o número
 * anima — prefixo/sufixo (`+`, " anos") ficam estáticos e podem ganhar
 * a cor de destaque via `corDestaque`, fiel ao material bruto.
 *
 * **O HTML do servidor traz o valor FINAL**, já formatado — nunca o zero
 * de partida. A contagem é a compartilhada (lib/demos/animacao/contagem.ts):
 * só é armada no cliente, só para o contador que está FORA da tela na
 * montagem, e escreve no nó de texto sem passar pelo React.
 */
export function StatCounter({
  valor,
  className,
  corDestaque,
  idioma,
}: {
  valor: string;
  className?: string;
  corDestaque?: string;
  /** Locale da demo: lê o separador do texto e formata a contagem com o dele. */
  idioma?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const parsed = parseNumeroFormatado(valor, idioma);
  const final = parsed ? formatarNumero(parsed.alvo, parsed.casas, idioma) : valor;

  useEffect(() => {
    const el = ref.current;
    if (!parsed || !el) return;
    const { alvo, casas } = parsed;
    return contarAoEntrar(el, final, (p) => formatarNumero(alvo * p, casas, idioma), {
      duracaoMs: 1300,
      limiar: 0.4,
      curva: (t) => 1 - (1 - t) ** 4,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor, idioma]);

  if (!parsed) {
    return (
      <span ref={ref} className={className}>
        {valor}
      </span>
    );
  }

  // Sem `corDestaque`, prefixo/sufixo saem como texto solto, sem `<span>`
  // ao redor: é o preço do carro (`CarCard.tsx`), onde o HTML precisa trazer
  // a MESMA string contígua que `formatarPrecoServico` devolve — um `<span>`
  // no meio quebraria a comparação por substring do teste genérico de preços
  // (`precos-locale.test.tsx`).
  return (
    <span ref={ref} className={className}>
      {parsed.prefixo && (corDestaque ? <span style={{ color: corDestaque }}>{parsed.prefixo}</span> : parsed.prefixo)}
      {final}
      {parsed.sufixo && (corDestaque ? <span style={{ color: corDestaque }}>{parsed.sufixo}</span> : parsed.sufixo)}
    </span>
  );
}
