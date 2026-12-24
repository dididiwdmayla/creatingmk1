"use client";

import { useEffect, useEffectEvent } from "react";

import { agoraDaSessao } from "@/lib/simulacao/relogio";
import type { CanalSimulacao } from "@/lib/simulacao/sincronia";
import type { ConfigPorModulo, EstadoApresentacao, EstadoPorModulo, ModuloId } from "@/lib/simulacao/tipos";

import type { ContextoRecado, Recado, TelaModulo } from "./comum";
import { TELAS } from "./telas";

function comparar<Id extends ModuloId>(
  id: Id,
  oQue: "chegou" | "respondeu",
  antes: EstadoApresentacao,
  depois: EstadoApresentacao,
  contexto: ContextoRecado,
): Recado | undefined {
  const tela: TelaModulo<Id> = TELAS[id];
  const config = depois.config[id] as ConfigPorModulo[Id] | undefined;
  const velho = antes.modulos[id] as EstadoPorModulo[Id] | undefined;
  const novo = depois.modulos[id] as EstadoPorModulo[Id] | undefined;
  if (!config || !velho || !novo || velho === novo) return undefined;
  return tela[oQue]({ config, estado: velho }, { config, estado: novo }, contexto);
}

/**
 * Avisa quando algo NOVO acontece na sessão, vindo do cliente (`chegou`) ou
 * do dono (`respondeu`). O que já estava lá ao abrir a tela não é novidade.
 */
export function useRecados(
  canal: CanalSimulacao,
  oQue: "chegou" | "respondeu",
  { textos, idioma }: Pick<ContextoRecado, "textos" | "idioma">,
  aoRecado: (recado: Recado, modulo: ModuloId) => void,
): void {
  const avisar = useEffectEvent((antes: EstadoApresentacao, depois: EstadoApresentacao) => {
    for (const id of depois.config.modulos) {
      const recado = comparar(id, oQue, antes, depois, {
        textos,
        idioma,
        agora: agoraDaSessao(depois, Date.now()),
        sessao: depois,
      });
      if (recado) aoRecado(recado, id);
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
