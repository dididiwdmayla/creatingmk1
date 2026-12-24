"use client";

import { useRef } from "react";

import { useParalaxe } from "@/lib/demos/animacao/useParalaxe";
import { ImagemDemo } from "@/lib/demos/foto/ImagemDemo";
import type { DecorativeFloatDef } from "@/lib/demos/types";

/**
 * Imagem de comida flutuando na lateral de uma seção, com parallax sutil
 * no scroll — fiel ao `<DecorativeElement>` do original (tomate/queijo/
 * bacon caindo pela borda). Ancorada à BORDA INFERIOR da seção (fora do
 * fluxo, -z-10 pra ficar sempre atrás do conteúdo), igual ao spacer fino
 * entre seções do original, sem precisar de um wrapper dedicado que
 * quebraria ao reordenar seções no editor.
 *
 * Sangra pra fora da seção por design (translate-x-1/3) — contido pelo
 * `overflow-x-clip` da raiz da skin (ver Skin.tsx), que evita o vazamento
 * lateral vira scroll horizontal no mobile.
 */
export function DecorativeFloat({
  def,
  src,
  alt,
}: {
  def: DecorativeFloatDef;
  src: string;
  /**
   * Alt do slot, vindo de `DemoData.imagensAlt` — vazio por default, que é
   * o que diz "decoração" a um leitor de tela. O contêiner deixou de ser
   * `aria-hidden` justamente por causa dele: com `aria-hidden`, um alt
   * preenchido pelo operador não chegaria a ninguém, e o campo no editor
   * seria enfeite.
   */
  alt: string;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const alvo = useRef<HTMLDivElement>(null);
  useParalaxe(caixa, alvo, 24, -24);
  const sideClass = def.lado === "direita" ? "right-0 translate-x-1/3" : "left-0 -translate-x-1/3";

  return (
    <div
      ref={caixa}
      className={`pointer-events-none absolute -z-10 bottom-0 translate-y-1/2 select-none ${sideClass}`}
      style={{ width: `clamp(70px, 14vw, ${def.tamanho}px)`, height: `clamp(70px, 14vw, ${def.tamanho}px)` }}
    >
      {/* Dois invólucros: o deslocamento é vertical na TELA, e num elemento
          só o `rotate` giraria também o eixo dele. */}
      <div ref={alvo} className="h-full w-full">
        <div
          style={{ rotate: `${def.rotacao}deg`, filter: "drop-shadow(8px 8px 0px var(--d-bg))" }}
          className="relative h-full w-full"
        >
          <ImagemDemo
            src={src}
            alt={alt}
            fill
            data-demo-slot={`imagens.${def.slot}`}
            className="object-contain"
            sizes="220px"
          />
        </div>
      </div>
    </div>
  );
}
