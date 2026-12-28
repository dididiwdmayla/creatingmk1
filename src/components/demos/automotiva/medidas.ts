import { larguraEm } from "@/components/demos/tatuagem/medidas";
import type { AutomotivaComposicao, Theme } from "@/lib/demos/types";

import { DONA } from "./artes";

/**
 * Largura real das letras do nome no topo, em centésimos de `em`, para os
 * caracteres ASCII 32–126 (tabela `hmtx` do WOFF2 da variante, instanciado no
 * peso e na largura que o h1 usa): farol = Archivo 600/125%, prancha = Barlow
 * Condensed 600, faixa = Anybody 850/140% (o que vence na cascata), gota = Newsreader 300 (o maior
 * entre os eixos ópticos 36 e 72). Contar letras com uma média não serve: na
 * Anybody o "G" passa de 1em e "Garagem" saía partida no celular.
 */
type Arte = AutomotivaComposicao["arte"];

const AVANCOS: Record<Arte, readonly number[]> = {
  farol: [32, 32, 43, 74, 67, 109, 92, 22, 35, 35, 43, 72, 31, 42, 31, 31, 76, 67, 75, 76, 74, 76, 76, 69, 77, 76, 31, 31, 72, 72, 72, 68, 127, 91, 90, 95, 93, 87, 79, 101, 96, 35, 70, 91, 72, 111, 96, 102, 86, 102, 92, 85, 81, 94, 86, 119, 91, 86, 83, 32, 31, 32, 72, 63, 28, 74, 73, 72, 73, 74, 43, 73, 72, 28, 28, 69, 28, 112, 72, 75, 73, 73, 44, 67, 45, 72, 65, 97, 68, 65, 63, 33, 30, 33, 72],
  prancha: [20, 27, 31, 61, 43, 77, 58, 15, 28, 28, 36, 44, 20, 32, 21, 39, 45, 27, 42, 43, 46, 43, 43, 39, 43, 42, 25, 22, 44, 44, 44, 41, 76, 46, 46, 46, 47, 44, 42, 46, 48, 22, 44, 48, 42, 54, 51, 47, 46, 46, 46, 43, 45, 48, 47, 66, 46, 46, 41, 33, 39, 33, 41, 40, 21, 43, 44, 42, 44, 43, 29, 43, 44, 22, 21, 43, 20, 66, 44, 43, 44, 44, 31, 40, 28, 44, 42, 59, 42, 40, 37, 32, 17, 32, 48],
  faixa: [39, 36, 40, 107, 94, 109, 119, 26, 54, 55, 39, 39, 45, 69, 34, 75, 90, 86, 93, 92, 89, 91, 92, 83, 91, 93, 35, 43, 63, 40, 63, 92, 137, 110, 102, 101, 100, 89, 81, 105, 104, 47, 100, 95, 79, 131, 116, 105, 96, 105, 99, 102, 98, 105, 103, 149, 102, 106, 92, 55, 74, 55, 56, 99, 52, 99, 100, 92, 101, 99, 74, 101, 99, 44, 46, 93, 44, 144, 98, 100, 100, 100, 98, 98, 79, 98, 93, 136, 97, 91, 86, 58, 30, 57, 62],
  gota: [23, 24, 29, 60, 60, 78, 73, 16, 26, 26, 39, 58, 19, 31, 20, 39, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 23, 25, 58, 58, 58, 46, 89, 72, 62, 71, 76, 64, 58, 76, 79, 31, 36, 71, 60, 98, 77, 79, 60, 79, 65, 53, 68, 77, 70, 100, 72, 69, 63, 28, 39, 28, 58, 41, 50, 50, 56, 47, 58, 49, 35, 48, 57, 25, 22, 54, 24, 86, 58, 56, 58, 56, 36, 40, 33, 56, 56, 79, 54, 56, 46, 29, 23, 29, 58],
};

/** Entreletra do h1 de cada abertura, em `em` — o mesmo número de ./composicao.ts. */
const ENTRELETRA: Record<Arte, number> = { farol: -0.02, prancha: -0.022, faixa: -0.03, gota: -0.035 };

/** Sobra para arredondamento do navegador. */
const FOLGA = 1.02;

/**
 * Largura em `em` da palavra mais larga do nome: é ela que limita o corpo do
 * título. Com a fonte trocada no editor, vale o pior caso das fontes curadas
 * (a tabela "editor" de ../tatuagem/medidas.ts).
 */
export function larguraDaPalavra(
  nome: string,
  arte: Arte,
  theme: Theme,
  abertura: AutomotivaComposicao["abertura"],
): number {
  const trocada = theme.heroTitulo.fonte !== "" || !theme.fontes.display.includes("--font-ea-display");
  const entre = ENTRELETRA[DONA[abertura]] + theme.heroTitulo.espacamento;
  // O palco escreve o nome em caixa alta (text-transform).
  const texto = abertura === "palco" ? nome.toLocaleUpperCase("pt-BR") : nome;

  const largura = (palavra: string) => {
    if (trocada) return larguraEm(palavra, "editor", entre);
    const letras = [...palavra.normalize("NFD").replace(/\p{M}/gu, "")];
    return letras.reduce((soma, c) => soma + (AVANCOS[arte][c.charCodeAt(0) - 32] ?? 100) / 100 + entre, 0);
  };

  // De pé, o nome é uma linha só: vale ele inteiro ("n" é mais largo que o espaço).
  if (abertura === "vertical") return Math.max(1.2, largura(nome.trim().replace(/\s+/g, "n"))) * FOLGA;
  return Math.max(0.5, ...texto.split(/\s+/).filter(Boolean).map(largura)) * FOLGA;
}
