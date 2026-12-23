"use client";

import { useEffect, useEffectEvent } from "react";

import type { CanalSimulacao } from "@/lib/simulacao/sincronia";
import type { EstadoApresentacao, ModuloId } from "@/lib/simulacao/tipos";

import type { ContextoRecado, Recado } from "./comum";
import { TELAS } from "./telas";

function comparar<Id extends ModuloId>(
  id: Id,
  oQue: "chegou" | "respondeu",
  antes: EstadoApresentacao,
  depois: EstadoApresentacao,
  contexto: ContextoRecado,
): Recado | undefined {
  const config = depois.config[id];
  const [velho, novo] = [antes.modulos[id], depois.modulos[id]];
  if (!config || !velho || !novo || velho === novo) return undefined;
  return TELAS[id][oQue]({ config, estado: velho }, { config, estado: novo }, contexto);
}

/**
 * Avisa quando algo NOVO acontece na sessão, vindo do cliente (`chegou`) ou
 * do dono (`respondeu`). O que já estava lá ao abrir a tela não é novidade.
 */
export function useRecados(
  canal: CanalSimulacao,
  oQue: "chegou" | "respondeu",
  { textos, idioma }: Pick<ContextoRecado, "textos" | "idioma">,
  aoRecado: (recado: Recado) => void,
): void {
  const avisar = useEffectEvent((antes: EstadoApresentacao, depois: EstadoApresentacao) => {
    for (const id of depois.config.modulos) {
      const recado = comparar(id, oQue, antes, depois, { textos, idioma, agora: Date.now() });
      if (recado) aoRecado(recado);
    }
  });
  useEffect(() => {
    let antes = canal.ler().estado;
    return canal.assinar(() => {
      const depois = canal.ler().estado;
      const anterior = antes;
      antes = depois;
      avisar(anterior, depois);
    });
  }, [canal]);
}
