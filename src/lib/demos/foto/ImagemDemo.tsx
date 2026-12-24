import type { CSSProperties } from "react";

import { srcSetDaFoto } from "./variantes";

/**
 * A IMAGEM DE TODA SKIN. Substitui o `<Image unoptimized>` do Next, que
 * servia o arquivo original em qualquer tela: um retrato de 1600×2133 ia
 * inteiro para uma caixa de 340 px de celular.
 *
 * A foto de EXEMPLO tem versões menores no repositório (ver ./variantes.ts)
 * e sai com `srcSet`. A foto do LEAD — uma URL do Storage — não tem, e sai
 * como sempre saiu, com o `src` só: o componente não supõe variante nenhuma
 * sem ela estar no manifesto.
 *
 * É um `<img>` puro, sem fronteira de cliente: o `next/image` com
 * `unoptimized` só acrescentava o próprio JavaScript e uma hidratação por
 * foto. O otimizador do Next continua fora de propósito (cada tamanho
 * gerado lá é cobrado e a demo pública é a rota mais aberta do app).
 *
 * `eager` é para o que está na primeira tela, e só: a imagem ganha
 * prioridade alta e o React emite o `preload` dela no `<head>`. Todo o
 * resto espera a rolagem.
 */
export function ImagemDemo({
  src,
  alt,
  sizes = "100vw",
  fill = false,
  width,
  height,
  eager = false,
  className,
  style,
  "data-demo-slot": slot,
}: {
  src: string;
  alt: string;
  /**
   * Largura da CAIXA em cada tela — é por ela que o navegador escolhe. Num
   * recorte (`object-fit: cover`) que amplia a foto, é a largura ampliada.
   */
  sizes?: string;
  /** Preenche o pai posicionado (o `fill` do next/image). */
  fill?: boolean;
  width?: number;
  height?: number;
  eager?: boolean;
  className?: string;
  style?: CSSProperties;
  "data-demo-slot"?: string;
}) {
  const srcSet = srcSetDaFoto(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ver o comentário acima
    <img
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      data-demo-slot={slot}
      className={className}
      style={{ ...(fill && PREENCHE), color: "transparent", ...style }}
      sizes={srcSet && sizes}
      srcSet={srcSet}
      src={src}
    />
  );
}

const PREENCHE: CSSProperties = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
};
