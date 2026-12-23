import type { TatuagemComposicao } from "@/lib/demos/types";

/**
 * Largura real das letras das quatro fontes de título, em centésimos de `em`
 * (tabela `hmtx` de cada WOFF2). É o que deixa a palavra mais larga do nome
 * encostar na borda da coluna sem passar dela, em vez de chutar um corpo por
 * número de caracteres: "Mamamia" e "Lilith" têm o mesmo tamanho e metade da
 * largura uma da outra.
 */
interface Avancos {
  maiusculas: readonly number[];
  minusculas: readonly number[];
  digitos: readonly number[];
  espaco: number;
}

const AVANCOS: Record<TatuagemComposicao["identidade"], Avancos> = {
  vitral: {
    maiusculas: [63, 60, 48, 61, 55, 53, 55, 65, 39, 40, 62, 49, 92, 64, 59, 57, 59, 63, 56, 49, 63, 56, 77, 51, 52, 59],
    minusculas: [46, 48, 38, 48, 43, 30, 45, 48, 26, 25, 48, 25, 73, 50, 49, 49, 48, 36, 39, 33, 50, 45, 69, 47, 45, 41],
    digitos: [51, 37, 44, 41, 48, 39, 46, 43, 46, 46],
    espaco: 16,
  },
  decalque: {
    maiusculas: [75, 79, 54, 83, 69, 63, 67, 87, 48, 48, 82, 65, 100, 81, 72, 71, 72, 79, 51, 58, 84, 74, 105, 65, 60, 58],
    minusculas: [50, 52, 46, 51, 46, 33, 51, 53, 28, 28, 53, 27, 81, 54, 51, 54, 51, 40, 38, 34, 56, 48, 75, 48, 48, 43],
    digitos: [57, 33, 46, 45, 52, 47, 54, 45, 51, 53],
    espaco: 23,
  },
  botica: {
    maiusculas: [62, 56, 54, 59, 53, 48, 55, 65, 32, 39, 66, 43, 73, 65, 61, 52, 61, 59, 51, 46, 63, 62, 92, 58, 60, 55],
    minusculas: [55, 58, 49, 58, 51, 37, 57, 61, 30, 41, 61, 30, 88, 61, 56, 57, 57, 45, 48, 46, 59, 54, 87, 54, 55, 48],
    digitos: [62, 32, 57, 56, 61, 55, 57, 55, 54, 57],
    espaco: 22,
  },
  xilogravura: {
    maiusculas: [43, 48, 49, 48, 48, 49, 48, 50, 26, 46, 46, 46, 50, 50, 48, 50, 50, 52, 48, 44, 50, 44, 46, 44, 44, 47],
    minusculas: [48, 46, 44, 46, 44, 38, 47, 45, 21, 20, 44, 21, 68, 45, 45, 46, 46, 37, 45, 39, 45, 43, 68, 41, 45, 46],
    digitos: [51, 37, 50, 49, 47, 50, 50, 48, 49, 51],
    espaco: 20,
  },
};

/** Avanço de quem não está na tabela: fonte escolhida no editor, letra de outro alfabeto. */
const AVANCO_DESCONHECIDO = 68;

/** Largura do texto em `em`. `medida` ausente = fonte que a tabela não conhece. */
export function larguraEm(texto: string, medida: TatuagemComposicao["identidade"] | undefined, entreLetras = 0): number {
  const a = medida && AVANCOS[medida];
  let total = 0;
  const letras = [...texto.normalize("NFD").replace(/\p{M}/gu, "")];
  for (const c of letras) {
    const n = c.codePointAt(0)!;
    if (!a) total += c === " " || c === "\u00a0" ? 30 : AVANCO_DESCONHECIDO;
    else if (n >= 65 && n <= 90) total += a.maiusculas[n - 65];
    else if (n >= 97 && n <= 122) total += a.minusculas[n - 97];
    else if (n >= 48 && n <= 57) total += a.digitos[n - 48];
    else if (c === " " || c === "\u00a0") total += a.espaco;
    else total += /[.,'’:;!|]/.test(c) ? 28 : AVANCO_DESCONHECIDO;
  }
  return Math.max(0.5, total / 100 + letras.length * entreLetras);
}

/** Largura da palavra mais larga: é ela que decide o maior corpo possível. */
export function palavraMaisLarga(texto: string, medida: TatuagemComposicao["identidade"] | undefined, entreLetras = 0): number {
  return Math.max(...texto.trim().split(/[ \n]+/).map((p) => larguraEm(p, medida, entreLetras)));
}

/**
 * Parte o texto em linhas de largura parecida, para o cartaz em que cada
 * linha é composta no tamanho que enche a coluna.
 */
export function linhasDeCartaz(texto: string, medida: TatuagemComposicao["identidade"] | undefined, alvo: number): string[] {
  const linhas: string[] = [];
  for (const palavra of texto.trim().split(/\s+/)) {
    const ultima = linhas[linhas.length - 1];
    if (ultima && larguraEm(`${ultima} ${palavra}`, medida) <= alvo) linhas[linhas.length - 1] = `${ultima} ${palavra}`;
    else linhas.push(palavra);
  }
  return linhas;
}
