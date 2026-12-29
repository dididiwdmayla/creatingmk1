"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Os horários à vista, nas skins em que a pessoa marca serviços na página: o
 * link de cada um acompanha a mensagem de agora. O HTML vem pronto do servidor
 * (`children`), para a peça não pesar em quem não a tem.
 */
export function SegueOPedido({ href, children }: { href: string | undefined; children: ReactNode }) {
  const caixa = useRef<HTMLDivElement>(null);
  const inicial = useRef(href);
  useEffect(() => {
    if (!href) return;
    for (const a of caixa.current!.querySelectorAll("a")) {
      // O que vem depois da mensagem da página é o horário deste botão.
      const fim = (a.dataset.fim ??= (a.getAttribute("href") ?? "").slice(inicial.current?.length));
      a.setAttribute("href", href + fim);
    }
  }, [href]);
  return (
    <div ref={caixa} style={{ display: "contents" }}>
      {children}
    </div>
  );
}
