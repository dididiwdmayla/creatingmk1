"use client";

import { useEffect, useState } from "react";

import type { DadosDaCamada } from "@/lib/simulacao/pagina";
import { ambienteDoNavegador, criarCanalRemoto } from "@/lib/simulacao/sincronia";

import { Painel } from "./Painel";

/** O painel na página própria: o segundo celular, falando com o servidor. */
export default function PainelPagina({ dados }: { dados: DadosDaCamada }) {
  const [canal] = useState(() =>
    criarCanalRemoto({
      segredo: dados.segredo,
      papel: "painel",
      inicial: dados.estado,
      outro: dados.outro,
      ambiente: ambienteDoNavegador("localStorage"),
    }),
  );

  useEffect(() => {
    const parar = canal.iniciar();
    const tocou = () => canal.atividade();
    window.addEventListener("pointerdown", tocou, { passive: true });
    return () => {
      parar();
      window.removeEventListener("pointerdown", tocou);
    };
  }, [canal]);

  return <Painel canal={canal} ambientacao={dados} />;
}
