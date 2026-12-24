"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

import { assinarRolagem } from "@/lib/demos/animacao/rolagem";

/**
 * Galeria em trilha horizontal "pinada": a seção fica alta e, enquanto o
 * usuário rola verticalmente, a trilha desliza para a esquerda — fiel ao
 * `[data-gallery-wrap]`/`[data-track]` do material bruto (sticky +
 * `translateX` proporcional ao progresso do scroll). A altura do wrapper
 * é calculada a partir da largura real da trilha (não um "320vh" fixo do
 * original) para funcionar com qualquer número de itens do portfólio.
 *
 * Em ponteiro grosso (touch) — e em prefers-reduced-motion — cai para
 * scroll horizontal nativo, sem pin: mesmo comportamento do original, que
 * desliga a mecânica de scroll-driven em `coarse` pointers.
 */
export function ScrollGallery({ children, ativa = true }: { children: ReactNode; ativa?: boolean }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [pinar, setPinar] = useState(false);
  const [wrapperHeight, setWrapperHeight] = useState<number | null>(null);

  useEffect(() => {
    const fino =
      window.innerWidth >= 768 &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setPinar(ativa && fino), 0);
    return () => clearTimeout(t);
  }, [ativa]);

  useEffect(() => {
    if (!pinar) return;
    const track = trackRef.current;
    const wrapper = wrapperRef.current;
    if (!track || !wrapper) return;

    let max = 0;
    let x = 0;
    const ler = () => {
      // Progresso 0 = topo do wrapper no topo da tela; 1 = base com base.
      const p = max > 0 ? Math.min(1, Math.max(0, -wrapper.getBoundingClientRect().top / max)) : 0;
      x = -max * p;
    };
    const escrever = () => {
      track.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
    };
    const medir = () => {
      max = Math.max(0, track.scrollWidth - window.innerWidth);
      setWrapperHeight(window.innerHeight + max);
      ler();
      escrever();
    };
    medir();
    window.addEventListener("resize", medir);
    const desligar = assinarRolagem({ ler, escrever });
    return () => {
      window.removeEventListener("resize", medir);
      desligar();
      track.style.transform = "";
    };
  }, [pinar]);

  if (!pinar) {
    return (
      <div
        ref={trackRef}
        className="pv-portfolio-lista flex w-max gap-6 overflow-x-auto px-6 pb-6 [-webkit-overflow-scrolling:touch] md:px-[clamp(20px,5vw,72px)]"
      >
        {children}
      </div>
    );
  }

  return (
    <div ref={wrapperRef} style={{ height: wrapperHeight ?? "100vh" }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center overflow-hidden">
        <div ref={trackRef} className="pv-portfolio-lista flex w-max items-end gap-6 px-6 md:px-[clamp(20px,5vw,72px)]">
          {children}
        </div>
      </div>
    </div>
  );
}
