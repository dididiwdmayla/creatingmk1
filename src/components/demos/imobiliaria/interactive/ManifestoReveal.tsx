"use client";

import { useLayoutEffect, useRef } from "react";

import { assinarRolagem } from "@/lib/demos/animacao/rolagem";

/**
 * Manifesto que "acende" palavra a palavra conforme o progresso do scroll
 * pela seção — fiel ao original: `p = clamp((innerHeight*0.82 - top) /
 * (height*0.95), 0, 1)`, cada palavra some (opacidade 0.14) até o
 * progresso alcançá-la. No material bruto isso roda incondicionalmente,
 * FORA do bloco `if (anim)` que guarda o resto das animações — por isso,
 * ao contrário de CustomCursor/ParallaxHero, este componente NÃO é
 * gateado por `Theme.animacao` (mesma exceção do original), só por
 * `prefers-reduced-motion`.
 *
 * **O HTML servido sai ACESO** (mesmo desenho do manifesto da tatuagem2):
 * cada palavra nascia com `opacity: 0.14` no documento do servidor, e sem
 * JavaScript o manifesto ficava ilegível para sempre. Quem apaga é o
 * cliente, num `useLayoutEffect` — antes do primeiro quadro dele.
 */
export function ManifestoReveal({ texto, slot }: { texto: string; slot: string }) {
  const secaoRef = useRef<HTMLParagraphElement>(null);
  const palavras = texto.split(" ");

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const secao = secaoRef.current;
    if (!secao) return;
    const spans = [...secao.querySelectorAll<HTMLElement>("[data-mw]")];

    let acesas = 0;
    let escritas = -1;
    const ler = () => {
      const r = secao.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (window.innerHeight * 0.82 - r.top) / (r.height * 0.95)));
      acesas = Math.ceil(p * spans.length);
    };
    const escrever = () => {
      // Só as palavras que mudaram: fora da janela de leitura o número
      // satura, e reescrever todas a cada quadro repintava à toa.
      if (acesas === escritas) return;
      spans.forEach((span, i) => {
        const acesa = i < acesas;
        if (escritas >= 0 && acesa === i < escritas) return;
        span.style.opacity = acesa ? "1" : "0.14";
      });
      escritas = acesas;
    };
    ler();
    escrever();
    return assinarRolagem({ ler, escrever });
  }, [texto]);

  return (
    <p
      ref={secaoRef}
      data-demo-slot={slot}
      className="font-[family-name:var(--d-display)] text-[clamp(2rem,4.4vw,3.75rem)] font-normal leading-[1.22] tracking-[-0.015em]"
      style={{ color: "var(--d-bg)" }}
    >
      {palavras.map((palavra, i) => (
        <span
          key={i}
          data-mw
          style={{ transition: "opacity 0.4s linear" }}
        >
          {palavra}{" "}
        </span>
      ))}
    </p>
  );
}
