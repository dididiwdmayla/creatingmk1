import type { DadosPublicos } from "@/lib/simulacao/publico";

import { ATRIBUTO_CAMADA } from "../interceptacao";
import { Entrada } from "./Entrada";
import { SCRIPT_AGENDA } from "./interceptacao";

/**
 * O que a página pública tem a mais quando o cliente agenda pelo site: o
 * script que segura o toque e os dados da folha. A folha em si não vem com a
 * página (ver ./SobDemanda.tsx). Vai FORA da árvore da skin, como na
 * apresentação, com as mesmas classes de fonte.
 */
export function AgendaDaPagina({ dados, classeDeFontes }: { dados: DadosPublicos; classeDeFontes: string }) {
  return (
    <div className={classeDeFontes} {...{ [ATRIBUTO_CAMADA]: "" }}>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_AGENDA }} />
      <Entrada dados={dados} />
    </div>
  );
}
