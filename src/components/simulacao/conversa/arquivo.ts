"use client";

import { useEffect, useState } from "react";

import type { ArquivosDoCanal } from "@/lib/simulacao/arquivos";

/** `undefined` = buscando; `null` = não existe mais. */
export function useArquivo(id: string, arquivos: ArquivosDoCanal): string | null | undefined {
  const [url, setUrl] = useState<string | null>();
  useEffect(() => {
    let vivo = true;
    void arquivos.abrir(id).then((u) => vivo && setUrl(u ?? null));
    return () => {
      vivo = false;
    };
  }, [id, arquivos]);
  return url;
}
