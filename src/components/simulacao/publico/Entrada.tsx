"use client";

import { useEffect, useState, type ComponentType } from "react";

import type { DadosPublicos } from "@/lib/simulacao/publico";

/**
 * A porta da agenda na página pública. Existe só para o resto não pesar em
 * demo que não usa: este arquivo vai no pacote de TODA demo, o que ele busca
 * não. Se a busca falhar, ninguém recebe o toque, e o script segue o link.
 */
export function Entrada({ dados }: { dados: DadosPublicos }) {
  const [Agenda, setAgenda] = useState<ComponentType<{ dados: DadosPublicos }>>();
  useEffect(() => {
    import("./SobDemanda").then(
      (m) => setAgenda(() => m.AgendaSobDemanda),
      () => {},
    );
  }, []);
  return Agenda ? <Agenda dados={dados} /> : null;
}
