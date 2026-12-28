"use client";

import { useEffect } from "react";

import type { CanalSimulacao } from "@/lib/simulacao/sincronia";
import type { EstadoPorModulo, UsoDaSessao } from "@/lib/simulacao/tipos";
import { totalDeToques } from "@/lib/simulacao/uso";

/**
 * Um celular só: a sessão mora no aparelho, e a ficha do lead não saberia que
 * houve apresentação. Ao guardar o celular (ou quando a rede volta), vai só a
 * contagem, e qual versão do site ele deixou escolhida. Sem rede não tenta, e nunca atrapalha a tela.
 */
export function useContarUsoLocal(canal: CanalSimulacao, segredo: string, um: boolean): void {
  useEffect(() => {
    if (!um) return;
    let contados = 0;
    const contar = () => {
      const { uso, modulos }: { uso?: UsoDaSessao; modulos: Partial<EstadoPorModulo> } = canal.ler().estado;
      if (!uso || navigator.onLine === false || !navigator.sendBeacon) return;
      const total = totalDeToques(uso);
      if (total === contados) return;
      const corpo = JSON.stringify({ segredo, duracaoMs: uso.ate - uso.de, toques: uso.toques, cara: modulos.site?.cara });
      if (navigator.sendBeacon("/api/demo-apresentacao/uso", corpo)) contados = total;
    };
    const escondeu = () => document.visibilityState === "hidden" && contar();
    document.addEventListener("visibilitychange", escondeu);
    window.addEventListener("pagehide", contar);
    window.addEventListener("online", contar);
    return () => {
      document.removeEventListener("visibilitychange", escondeu);
      window.removeEventListener("pagehide", contar);
      window.removeEventListener("online", contar);
    };
  }, [canal, segredo, um]);
}
