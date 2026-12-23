import type { ReactNode } from "react";

import type { AparenciaSimulacao } from "@/lib/simulacao/aparencia";

import { atributosDaAparencia, ESTILO_SIMULACAO, variaveisDaAparencia } from "./estilo";
import { ATRIBUTO_CAMADA } from "./interceptacao";

/** O invólucro da simulação: as fontes, as cores e o desenho do site. */
export function Ambiente({
  aparencia,
  classeDeFontes,
  children,
}: {
  aparencia: AparenciaSimulacao;
  classeDeFontes: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`apx ${classeDeFontes}`}
      {...{ [ATRIBUTO_CAMADA]: "" }}
      {...atributosDaAparencia(aparencia)}
      style={variaveisDaAparencia(aparencia)}
    >
      <style dangerouslySetInnerHTML={{ __html: ESTILO_SIMULACAO }} />
      {children}
    </div>
  );
}
