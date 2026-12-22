"use client";

import { useEffect, useRef } from "react";

const INTERVALO = 1000 / 30;
const ESCALA_MAXIMA = 1.5;

/**
 * A pauta que deriva por cima da figura do hero (variante `dia`), portada do
 * canvas do material bruto. O original lia o tema de `document.documentElement`;
 * a skin não manda na raiz da página, então as cores saem das variáveis
 * herdadas pelo PRÓPRIO canvas.
 *
 * Mantém os limites do original: 30 fps, resolução até 1,5x e laço parado
 * fora da tela, em aba oculta e com movimento reduzido. `cores` só existe
 * para redesenhar quando o operador troca a paleta com o laço parado.
 */
export function CanvasPauta({ animado, cores }: { animado: boolean; cores: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const contexto = canvas?.getContext("2d");
    if (!canvas || !contexto) return;

    const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visivel = true;
    let quadro = 0;
    let ultimo = 0;
    let largura = 1;
    let altura = 1;
    let linha = "";
    let acento = "";
    let tinta = "";

    const medir = () => {
      const escala = Math.min(window.devicePixelRatio || 1, ESCALA_MAXIMA);
      largura = Math.max(1, canvas.clientWidth);
      altura = Math.max(1, canvas.clientHeight);
      canvas.width = Math.round(largura * escala);
      canvas.height = Math.round(altura * escala);
      contexto.setTransform(escala, 0, 0, escala, 0, 0);
      const estilo = getComputedStyle(canvas);
      linha = estilo.getPropertyValue("--d-border").trim();
      acento = estilo.getPropertyValue("--d-accent").trim();
      tinta = estilo.getPropertyValue("--d-muted").trim();
    };

    const traco = (cor: string, alfa: number, x1: number, x2: number, y: number) => {
      contexto.globalAlpha = alfa;
      contexto.strokeStyle = cor;
      contexto.beginPath();
      contexto.moveTo(x1, y);
      contexto.lineTo(x2, y);
      contexto.stroke();
    };

    const desenhar = (segundos: number) => {
      contexto.clearRect(0, 0, largura, altura);
      contexto.lineWidth = 1;
      const deriva = (segundos * 2) % 32;
      for (let y = 24 - 32; y < altura; y += 32) traco(linha, 0.72, 0, largura, y + deriva);
      traco(acento, 0.82, largura * 0.12, largura * 0.88, altura * 0.5);
      contexto.globalAlpha = 0.55;
      contexto.fillStyle = tinta;
      contexto.fillRect(largura * 0.5 - 1, altura * 0.12, 2, altura * 0.76);
      contexto.globalAlpha = 1;
    };

    const pode = () => animado && !reduzido.matches && visivel && !document.hidden;

    const animar = (tempo: number) => {
      quadro = 0;
      if (!pode()) return;
      if (tempo - ultimo >= INTERVALO) {
        desenhar(tempo / 1000);
        ultimo = tempo;
      }
      quadro = requestAnimationFrame(animar);
    };

    const sincronizar = () => {
      cancelAnimationFrame(quadro);
      quadro = 0;
      if (pode()) quadro = requestAnimationFrame(animar);
    };

    const redimensionar = () => {
      medir();
      desenhar(ultimo / 1000);
      sincronizar();
    };

    const tamanho = new ResizeObserver(redimensionar);
    const visibilidade = new IntersectionObserver(([entrada]) => {
      visivel = Boolean(entrada?.isIntersecting);
      sincronizar();
    });
    tamanho.observe(canvas);
    visibilidade.observe(canvas);
    document.addEventListener("visibilitychange", sincronizar);
    reduzido.addEventListener("change", sincronizar);

    return () => {
      cancelAnimationFrame(quadro);
      tamanho.disconnect();
      visibilidade.disconnect();
      document.removeEventListener("visibilitychange", sincronizar);
      reduzido.removeEventListener("change", sincronizar);
    };
  }, [animado, cores]);

  return <canvas ref={ref} aria-hidden="true" className="es-canvas" />;
}
