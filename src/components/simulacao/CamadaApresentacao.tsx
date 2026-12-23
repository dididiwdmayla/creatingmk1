import type { DadosDaApresentacao } from "@/lib/simulacao/pagina";

import { CamadaSobDemanda } from "./CamadaSobDemanda";
import { atributosDaAparencia, ESTILO_SIMULACAO, variaveisDaAparencia } from "./estilo";
import { ATRIBUTO_CAMADA, SCRIPT_INTERCEPTACAO } from "./interceptacao";

/**
 * O que a página da apresentação tem a mais que a demo comum: o desvio dos
 * botões, o estilo e a camada, que só baixa no navegador. Vai FORA da árvore
 * da skin, com as mesmas classes de fonte, para as famílias do site valerem
 * aqui sem a camada herdar nada dela.
 */
export function CamadaApresentacao({
  dados,
  classeDeFontes,
}: {
  dados: DadosDaApresentacao;
  classeDeFontes: string;
}) {
  return (
    <div
      className={`apx ${classeDeFontes}`}
      {...{ [ATRIBUTO_CAMADA]: "" }}
      {...atributosDaAparencia(dados.aparencia)}
      style={variaveisDaAparencia(dados.aparencia)}
    >
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_INTERCEPTACAO }} />
      <style dangerouslySetInnerHTML={{ __html: ESTILO_SIMULACAO }} />
      <CamadaSobDemanda dados={dados} />
    </div>
  );
}
