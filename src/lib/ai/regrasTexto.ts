import type { SkinDefinition } from "@/lib/demos/types";

/**
 * `SkinDefinition.regrasTexto` virando linhas de prompt. Skin sem o campo
 * devolve lista VAZIA — o prompt dela não ganha nem uma quebra de linha
 * (provado byte a byte em __tests__/prompts-inalterados.test.ts).
 */
type ComRegras = Pick<SkinDefinition, "regrasTexto">;

function linhas(regras: readonly string[]): string[] {
  return regras.map((regra) => `- ${regra}`);
}

/** Bloco da SUGESTÃO: vence tom do nicho, exemplos e dados do negócio. */
export function linhasRegrasSugestao(skin: ComRegras): string[] {
  if (!skin.regrasTexto?.length) return [];
  return [
    "",
    "RESTRIÇÕES OBRIGATÓRIAS DE TEXTO (vencem qualquer outra instrução acima, inclusive o tom, os exemplos e os dados do negócio; vale para TODOS os campos de texto):",
    ...linhas(skin.regrasTexto),
  ];
}

/**
 * Bloco da TRADUÇÃO: o tradutor continua proibido de reescrever, então a
 * regra atua na ESCOLHA da formulação, nunca no conteúdo.
 */
export function linhasRegrasTraducao(skin: ComRegras | undefined): string[] {
  if (!skin?.regrasTexto?.length) return [];
  return [
    "",
    "RESTRIÇÕES OBRIGATÓRIAS DE TEXTO (a tradução não pode introduzir nada que as viole; entre duas traduções fiéis, use sempre a mais neutra):",
    ...linhas(skin.regrasTexto),
  ];
}
