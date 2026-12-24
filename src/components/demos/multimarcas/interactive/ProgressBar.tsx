"use client";

import { useEffect, useRef } from "react";

import { assinarRolagem } from "@/lib/demos/animacao/rolagem";

/** Barra fina no topo com o progresso de leitura da página — puro CSS/rAF, sem re-render por frame. */
export function ProgressBar({ accent }: { accent: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let pct = 0;
    const ler = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      pct = window.scrollY / max;
    };
    const escrever = () => {
      if (ref.current) ref.current.style.transform = `scaleX(${pct})`;
    };
    ler();
    escrever();
    return assinarRolagem({ ler, escrever });
  }, []);

  return (
    <div
      ref={ref}
      className="fixed left-0 right-0 top-0 z-[1200] h-[2px] origin-left"
      style={{ background: accent, transform: "scaleX(0)" }}
      aria-hidden="true"
    />
  );
}
