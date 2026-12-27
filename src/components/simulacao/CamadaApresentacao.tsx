import type { DadosDaApresentacao } from "@/lib/simulacao/pagina";
import { fotosNaPagina, lerAssinatura } from "@/lib/simulacao/site";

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
  const cortina = cortinaDasFotos(dados);
  return (
    <Ambiente aparencia={dados.aparencia} classeDeFontes={classeDeFontes}>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT_INTERCEPTACAO }} />
      {cortina && (
        // Com precedência, o React o põe no <head>: vale antes da primeira foto.
        <style href="ap-cortina" precedence="high">
          {cortina}
        </style>
      )}
      <CamadaSobDemanda dados={dados} />
    </Ambiente>
  );
}

/**
 * Página recarregada com foto do dono: ela só chega depois que a camada busca
 * com o segredo, e até lá a original apareceria e trocaria na frente do
 * cliente. O espaço espera vazio; se a camada não vier, a original aparece.
 */
function cortinaDasFotos({ estado: { config, modulos }, sitePintado }: DadosDaApresentacao): string | undefined {
  if (!config.site || !modulos.site) return undefined;
  const trocas = fotosNaPagina(config.site, modulos.site, lerAssinatura(sitePintado, config.site));
  if (trocas.length === 0) return undefined;
  const espacos = trocas.map(({ slot }) => `html:not([data-ap-fotos]) [data-demo-slot="imagens.${slot}"]:not([data-ap-foto])`).join();
  return `@keyframes ap-original{to{visibility:visible}}${espacos}{visibility:hidden;animation:ap-original 0s 4s forwards}`;
}
