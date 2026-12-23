"use client";

import { useEffect, useState } from "react";

/** Margem branca em módulos: a norma pede 4, e sem ela a câmera não acha o código. */
const MARGEM = 4;

/** Um `d` de SVG com um retângulo por trecho escuro de cada linha. */
export function tracoDoQr(modulos: boolean[][]): string {
  let d = "";
  modulos.forEach((linha, y) => {
    for (let x = 0; x < linha.length; x += 1) {
      if (!linha[x]) continue;
      const inicio = x;
      while (linha[x + 1]) x += 1;
      d += `M${inicio} ${y}h${x - inicio + 1}v1H${inicio}z`;
    }
  });
  return d;
}

/**
 * QR desenhado NO APARELHO: o endereço carrega um segredo e não passa por
 * serviço nenhum. A biblioteca só é baixada quando a janela abre. Sempre
 * preto no branco, em qualquer tema: é o que câmera de celular lê.
 */
export function QrCode({
  texto,
  rotulo,
  className = "aspect-square w-full max-w-60 overflow-hidden rounded-lg bg-white",
}: {
  texto: string;
  rotulo: string;
  className?: string;
}) {
  const [modulos, setModulos] = useState<boolean[][] | null>(null);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    let ignore = false;
    import("uqr")
      .then(({ encode }) => {
        if (!ignore) setModulos(encode(texto, { ecc: "M", border: 0 }).data);
      })
      .catch(() => {
        if (!ignore) setFalhou(true);
      });
    return () => {
      ignore = true;
    };
  }, [texto]);

  if (falhou) {
    return <p className="text-xs text-ink-muted">O QR não carregou. Use o link abaixo.</p>;
  }
  const lado = (modulos?.length ?? 0) + 2 * MARGEM;
  return (
    <div className={className}>
      {modulos && (
        <svg
          role="img"
          aria-label={rotulo}
          viewBox={`${-MARGEM} ${-MARGEM} ${lado} ${lado}`}
          shapeRendering="crispEdges"
          className="block h-full w-full"
        >
          <path d={tracoDoQr(modulos)} fill="#000" />
        </svg>
      )}
    </div>
  );
}
