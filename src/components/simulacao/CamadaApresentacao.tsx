import type { DadosDaApresentacao } from "@/lib/simulacao/pagina";

import { Ambiente } from "./Ambiente";
import { CamadaSobDemanda } from "./CamadaSobDemanda";
import { SCRIPT_INTERCEPTACAO } from "./interceptacao";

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
    <Ambiente aparencia={dados.aparencia} classeDeFontes={classeDeFontes}>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_INTERCEPTACAO }} />
      <CamadaSobDemanda dados={dados} />
    </Ambiente>
  );
}
