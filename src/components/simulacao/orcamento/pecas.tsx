"use client";

import { useState } from "react";

import type { ArquivosDoCanal } from "@/lib/simulacao/arquivos";
import type { Falas } from "@/lib/simulacao/falas";
import type { ConfigOrcamento, Porte } from "@/lib/simulacao/modulos/orcamento";

import { useArquivo } from "../conversa/arquivo";

export const nomeDoPorte = (porte: Porte, { medida }: Pick<ConfigOrcamento, "medida">, f: Falas["orc"]) =>
  f[`${medida}${porte}`];

/** A foto do pedido. Um toque a mostra inteira; outro volta ao recorte. */
export function Foto({ id, arquivos, falas }: { id: string; arquivos: ArquivosDoCanal; falas: Falas }) {
  const [inteira, setInteira] = useState(false);
  const url = useArquivo(id, arquivos);
  if (url === null) return <p className="apx-nota">{falas.app.arquivoSumiu}</p>;
  return (
    <button type="button" className="apx-foto" data-inteira={inteira ? "" : undefined} onClick={() => setInteira(!inteira)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- endereço local (blob:), sem otimizador */}
      {url && <img src={url} alt={falas.orc.foto} draggable={false} />}
    </button>
  );
}
