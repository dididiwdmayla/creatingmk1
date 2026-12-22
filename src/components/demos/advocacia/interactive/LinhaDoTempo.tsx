"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * A assinatura da skin: a linha do tempo se preenche com a rolagem e o
 * lacre de cada etapa carimba quando ela entra na tela. Limiares, curvas e
 * durações são os do material bruto.
 *
 * O HTML servido sai COMPLETO e visível (linha cheia, lacres no lugar): a
 * animação só é armada no cliente, e só nas etapas que ainda estão abaixo
 * da dobra — ninguém depende de JavaScript para ler o método.
 */
const CARIMBO: Keyframe[] = [
  { opacity: 0, transform: "scale(1.35) translateY(-7px) rotate(-6deg)" },
  { opacity: 1, transform: "scale(.93) rotate(1deg)", offset: 0.55 },
  { opacity: 1, transform: "none" },
];

export function LinhaDoTempo({ ativa, children }: { ativa: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !ativa || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const linha = el.querySelector<HTMLElement>(".ad-metodo-progresso");
    let raf = 0;
    const medir = () => {
      raf = 0;
      if (!linha) return;
      const r = el.getBoundingClientRect();
      const p = (innerHeight * 0.72 - r.top) / Math.max(1, r.height * 0.92);
      linha.style.transform = `scaleY(${Math.min(1, Math.max(0, p))})`;
    };
    const agendar = () => {
      if (!raf) raf = requestAnimationFrame(medir);
    };
    medir();
    addEventListener("scroll", agendar, { passive: true });
    addEventListener("resize", agendar);

    const animacoes: Animation[] = [];
    const etapas = [...el.querySelectorAll<HTMLElement>("[data-etapa]")].filter(
      (etapa) => etapa.getBoundingClientRect().top >= innerHeight,
    );
    const partes = (etapa: HTMLElement) =>
      [...etapa.querySelectorAll<HTMLElement>(".ad-lacre, .ad-etapa-texto")];
    for (const etapa of etapas) for (const parte of partes(etapa)) parte.style.opacity = "0";
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          observador.unobserve(entrada.target);
          for (const parte of partes(entrada.target as HTMLElement)) {
            parte.style.opacity = "";
            if (parte.classList.contains("ad-lacre")) {
              animacoes.push(parte.animate(CARIMBO, { duration: 500, easing: "cubic-bezier(.2,.9,.25,1)", fill: "backwards" }));
            } else {
              animacoes.push(
                parte.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: "ease" }),
                parte.animate([{ transform: "translateY(16px)" }, { transform: "none" }], {
                  duration: 800,
                  easing: "cubic-bezier(.2,.8,.2,1)",
                }),
              );
            }
          }
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    );
    for (const etapa of etapas) observador.observe(etapa);

    return () => {
      removeEventListener("scroll", agendar);
      removeEventListener("resize", agendar);
      if (raf) cancelAnimationFrame(raf);
      observador.disconnect();
      for (const animacao of animacoes) animacao.cancel();
      for (const etapa of etapas) for (const parte of partes(etapa)) parte.style.opacity = "";
      if (linha) linha.style.transform = "";
    };
  }, [ativa]);

  return (
    <div ref={ref} className="ad-metodo-trilho">
      <span className="ad-metodo-fio" aria-hidden="true">
        <span className="ad-metodo-progresso" />
      </span>
      {children}
    </div>
  );
}
