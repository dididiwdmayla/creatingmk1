"use client";

import { useEffect } from "react";

import { api } from "@/lib/api-client";

/** Carimba a visita depois de a página abrir. Falhou, tenta na próxima. */
export function MarcarLido() {
  useEffect(() => {
    api.marcarManualLido().catch(() => {});
  }, []);
  return null;
}
