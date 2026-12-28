import {
  compor,
  composicaoOriginal,
  fatosDoComercio,
  imagensOcultasPor,
  impressaoDe,
  normalizarComposicao,
  type Composicao,
  type Direcao,
} from "@/lib/demos/composicao";
import type { DemoData, LeadDemo, SkinDefinition } from "@/lib/demos/types";
import { varianteEfetiva } from "@/lib/demos/variantes";

import type { CaraDoSite, EstadoSite } from "./modulos/site";

/**
 * "A CARA DO SEU SITE": as três versões que o dono compara. A primeira é o
 * site como a demo está; as outras duas saem do mesmo motor, longe dela e
 * longe uma da outra. Puro, e a mesma demo dá sempre as mesmas três: abrir a
 * apresentação duas vezes não muda o que ele viu.
 */
export function versoesDoSite({
  id,
  skin,
  demo,
  data,
  direcaoPadrao,
}: {
  id: string;
  skin: SkinDefinition;
  demo: Pick<LeadDemo, "themeId" | "composicao" | "dados">;
  /** O conteúdo efetivo: nome, serviços e fotos dele. */
  data: DemoData;
  direcaoPadrao: Direcao;
}): CaraDoSite | undefined {
  const decl = skin.composicao;
  if (!decl) return undefined;
  const personalidade = varianteEfetiva(skin, demo.themeId)?.id ?? demo.themeId;
  const atual = demo.composicao
    ? normalizarComposicao(decl, personalidade, demo.composicao)
    : composicaoOriginal(decl, personalidade, direcaoPadrao);
  const fatos = fatosDoComercio({
    decl,
    secoes: skin.secoes,
    data,
    ordemAMao: demo.dados.ordemSecoes !== undefined,
  });
  // Cada uma com o seu jeito: com uma direção só, a distância basta.
  const outras = decl.direcoes.filter((d) => d !== atual.direcao);
  const direcoes = [outras.at(-1) ?? atual.direcao, outras.length > 1 ? outras[0] : atual.direcao];

  const versoes = [atual];
  direcoes.forEach((direcao, i) => {
    versoes.push(
      compor({
        decl,
        personalidade,
        fatos,
        semente: `${id}:dono:${i + 1}`,
        direcao,
        historico: versoes.map((v) => impressaoDe(decl, personalidade, v)),
        // O que quem montou travou é decisão dele: vale nas três.
        atual: { formatos: atual.formatos, travas: atual.travas ?? [] },
      }).composicao,
    );
  });
  const semFoto = (c: Composicao) => Object.keys(imagensOcultasPor(decl, c.formatos));
  return {
    skinId: skin.id,
    themeId: demo.themeId,
    versoes: versoes.map((composicao, i) => ({
      // A primeira não leva arranjo: é a demo, do jeito que estiver.
      ...(i > 0 && { composicao }),
      ...(semFoto(composicao).length > 0 && { semFoto: semFoto(composicao) }),
    })),
  };
}

/** A composição que o dono escolheu na sessão; nada, se está na versão da demo. */
export function composicaoDaCara(
  cara: CaraDoSite | undefined,
  estado: Pick<EstadoSite, "cara"> | undefined,
): Composicao | undefined {
  return cara?.versoes[estado?.cara ?? 0]?.composicao;
}
