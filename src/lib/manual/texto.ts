import { EFEITOS_DA_ACAO, type Bloco, type Capitulo } from "./tipos";

/** O manual em texto puro: o que o botão "Copiar manual inteiro" põe na área de transferência. */

function doBloco(bloco: Bloco): string {
  switch (bloco.tipo) {
    case "texto":
    case "versao":
      return bloco.texto;
    case "titulo":
      return `\n## ${bloco.texto}${bloco.nota ? ` (${bloco.nota})` : ""}`;
    case "lista":
      return bloco.itens.map((item, i) => `${bloco.numerada ? `${i + 1}.` : "-"} ${item}`).join("\n");
    case "acoes":
      return bloco.itens
        .map(({ nome, faz, efeitos = [] }) => {
          const etiquetas = efeitos.map((e) => ` [${EFEITOS_DA_ACAO[e]}]`).join("");
          return `- ${nome}${etiquetas}: ${faz}`;
        })
        .join("\n");
    case "personalidades":
      return bloco.itens
        .map(
          ({ nome, descricao, fundo }) =>
            `- ${nome}${fundo ? ` (fundo ${fundo})` : ""}${descricao ? `: ${descricao}` : ""}`,
        )
        .join("\n");
    case "mudancas":
      return bloco.itens
        .map(
          ({ data, titulo, texto, capitulo, nova }) =>
            `- ${data}${nova ? " (novo)" : ""} ${titulo}: ${texto} Veja: ${capitulo}.`,
        )
        .join("\n");
  }
}

export function manualEmTexto(capitulos: readonly Capitulo[]): string {
  return [
    "MANUAL DO RADAR",
    ...capitulos.map(
      ({ titulo, blocos }, i) => `\n# ${i + 1}. ${titulo}\n\n${blocos.map(doBloco).join("\n")}`,
    ),
  ].join("\n");
}

/** O capítulo do banco. Vazio, não existe. */
export function comCombinados(capitulos: readonly Capitulo[], combinados: string): Capitulo[] {
  if (!combinados) return [...capitulos];
  const [mudou, ...resto] = capitulos;
  return [
    mudou,
    { id: "combinados", titulo: "Combinados da equipe", blocos: [{ tipo: "texto", texto: combinados }] },
    ...resto,
  ];
}
