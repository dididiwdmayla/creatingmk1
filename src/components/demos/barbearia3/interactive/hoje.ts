"use client";

import { useSyncExternalStore } from "react";

import { diaCivil, FUSO_DA_FOLHA, type DiaIso } from "../calendario";

const semAviso = () => () => {};
const noCliente = () => diaCivil(new Date());
const verdadeiro = () => true;
const falso = () => false;

/** O dia de hoje: o do servidor no HTML, o de quem está vendo depois de hidratar. */
export function useHoje(doServidor: DiaIso): { hoje: DiaIso; fuso?: string } {
  const hoje = useSyncExternalStore(semAviso, noCliente, () => doServidor);
  const hidratado = useSyncExternalStore(semAviso, verdadeiro, falso);
  return { hoje, fuso: hidratado ? undefined : FUSO_DA_FOLHA };
}
