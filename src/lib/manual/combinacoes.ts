import {
  EIXOS_ACABAMENTO,
  NOME_DIRECAO,
  NOME_EIXO,
  NOME_VALOR,
  existeNa,
  motivoReprovado,
} from "@/lib/demos/composicao";
import type { ComposicaoDaSkin } from "@/lib/demos/composicao/types";
import { SKINS } from "@/lib/demos/registry";
import type { SkinDefinition } from "@/lib/demos/types";

import { COMO_FUNCIONA, QUANDO, SEM_COMBINACAO } from "./textos/combinacao";
import type { Bloco } from "./tipos";

/** Onde o formato vale: nada, se em todas; senão, os nomes das personalidades. */
function onde(skin: SkinDefinition, formato: ComposicaoDaSkin["secoes"][string]["formatos"][number]): string {
  const todas = skin.variantes ?? [];
  const nestas = todas.filter((v) => existeNa(formato, v.id) && !motivoReprovado(formato, v.id));
  return nestas.length === todas.length ? "" : ` (só em ${nestas.map((v) => v.nome).join(", ")})`;
}

function blocosDaSkin(skin: SkinDefinition, decl: ComposicaoDaSkin): Bloco[] {
  const acabamentos = EIXOS_ACABAMENTO.filter((eixo) => decl.acabamento[eixo]?.length).map(
    (eixo) => `${NOME_EIXO[eixo]}: ${decl.acabamento[eixo]!.map((v) => NOME_VALOR[eixo][v.id]).join(", ")}`,
  );
  return [
    {
      tipo: "titulo",
      id: `combinacao-${skin.id}`,
      texto: `${skin.nome}: os formatos`,
      nota: `Direções: ${decl.direcoes.map((d) => NOME_DIRECAO[d]).join(", ")}`,
    },
    {
      tipo: "lista",
      itens: [
        ...skin.secoes
          .filter(({ id }) => decl.secoes[id])
          .map(({ id, nome }) => `${nome}: ${decl.secoes[id].formatos.map((f) => f.nome + onde(skin, f)).join("; ")}.`),
        `Acabamento do site inteiro. ${acabamentos.join(". ")}.`,
      ],
    },
  ];
}

/** O capítulo de composição. Os formatos são os do registro: skin nova aparece sozinha. */
export function blocosDasCombinacoes(): Bloco[] {
  const com = SKINS.flatMap((skin) => (skin.composicao ? [{ skin, decl: skin.composicao }] : []));
  return [
    ...COMO_FUNCIONA.map((texto) => ({ tipo: "texto" as const, texto })),
    { tipo: "titulo", id: "combinacao-quando", texto: "Quando sortear, quando travar, quando voltar" },
    { tipo: "lista", itens: [...QUANDO] },
    { tipo: "titulo", id: "combinacao-quem-tem", texto: "Templates que têm combinação" },
    { tipo: "lista", itens: com.map(({ skin }) => `${skin.nome} (${skin.nicho})`) },
    { tipo: "texto", texto: SEM_COMBINACAO },
    ...com.flatMap(({ skin, decl }) => blocosDaSkin(skin, decl)),
  ];
}
