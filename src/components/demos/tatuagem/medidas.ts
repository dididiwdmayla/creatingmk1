import type { TatuagemComposicao, Theme } from "@/lib/demos/types";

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

/**
 * Quem mede: a fonte da identidade, ou `editor` quando o operador trocou a
 * fonte. `editor` é o PIOR caso das 24 fontes curadas, letra a letra (a mais
 * larga de cada uma, em negrito): fonte estreita sobra um pouco, nenhuma
 * parte uma palavra nem passa da borda.
 */
export type Medida = TatuagemComposicao["identidade"] | "editor";

const AVANCOS: Record<Medida, Avancos> = {
  editor: {
    maiusculas: [81, 80, 83, 92, 77, 69, 88, 95, 44, 72, 84, 76, 115, 94, 95, 75, 95, 82, 73, 83, 88, 82, 123, 85, 78, 80],
    minusculas: [69, 74, 69, 75, 67, 54, 73, 76, 39, 40, 68, 55, 111, 78, 78, 74, 77, 66, 62, 60, 73, 64, 95, 67, 65, 61],
    digitos: [76, 67, 67, 67, 73, 67, 69, 67, 68, 68],
    espaco: 34,
  },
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
    maiusculas: [43, 43, 39, 41, 41, 38, 38, 46, 25, 32, 43, 39, 58, 46, 39, 41, 38, 43, 38, 35, 47, 47, 53, 46, 45, 39],
    minusculas: [41, 38, 35, 41, 36, 24, 40, 45, 22, 21, 46, 22, 59, 45, 35, 41, 40, 35, 34, 30, 45, 40, 50, 44, 40, 37],
    digitos: [35, 30, 33, 33, 38, 33, 33, 32, 35, 33],
    espaco: 20,
  },
  xilogravura: {
    maiusculas: [43, 48, 49, 48, 48, 49, 48, 50, 26, 46, 46, 46, 50, 50, 48, 50, 50, 52, 48, 44, 50, 44, 46, 44, 44, 47],
    minusculas: [48, 46, 44, 46, 44, 38, 47, 45, 21, 20, 44, 21, 68, 45, 45, 46, 46, 37, 45, 39, 45, 43, 68, 41, 45, 46],
    digitos: [51, 37, 50, 49, 47, 50, 50, 48, 49, 51],
    espaco: 20,
  },
};

/** Avanço de quem não está na tabela: letra de outro alfabeto, símbolo. */
const AVANCO_DESCONHECIDO = 68;
const AVANCO_PONTUACAO = { propria: 28, editor: 41 };

/**
 * Tabela que vale para o papel. O NOME usa a fonte da identidade mesmo quando
 * a dos títulos foi trocada: só a escolha própria dele o tira dela.
 */
export function medidaDe(theme: Theme, identidade: TatuagemComposicao["identidade"], papel: "nome" | "titulos"): Medida {
  const trocada = papel === "nome" ? theme.heroTitulo.fonte !== "" : !theme.fontes.display.includes("--font-ts-display");
  return trocada ? "editor" : identidade;
}

/** Largura do texto em `em`. */
export function larguraEm(texto: string, medida: Medida, entreLetras = 0): number {
  const a = AVANCOS[medida];
  let total = 0;
  const letras = [...texto.normalize("NFD").replace(/\p{M}/gu, "")];
  for (const c of letras) {
    const n = c.codePointAt(0)!;
    if (n >= 65 && n <= 90) total += a.maiusculas[n - 65];
    else if (n >= 97 && n <= 122) total += a.minusculas[n - 97];
    else if (n >= 48 && n <= 57) total += a.digitos[n - 48];
    else if (c === " " || c === "\u00a0") total += a.espaco;
    else if (/[.,'’:;!|]/.test(c)) total += medida === "editor" ? AVANCO_PONTUACAO.editor : AVANCO_PONTUACAO.propria;
    else total += medida === "editor" ? 100 : AVANCO_DESCONHECIDO;
  }
  return Math.max(0.5, total / 100 + letras.length * entreLetras);
}

/** Largura da palavra mais larga: é ela que decide o maior corpo possível. */
export function palavraMaisLarga(texto: string, medida: Medida, entreLetras = 0): number {
  return Math.max(...texto.trim().split(/[ \n]+/).map((p) => larguraEm(p, medida, entreLetras)));
}

/**
 * Parte o texto em linhas de largura parecida, para o cartaz em que cada
 * linha é composta no tamanho que enche a coluna.
 */
export function linhasDeCartaz(texto: string, medida: Medida, alvo: number): string[] {
  const linhas: string[] = [];
  for (const palavra of texto.trim().split(/\s+/)) {
    const ultima = linhas[linhas.length - 1];
    if (ultima && larguraEm(`${ultima} ${palavra}`, medida) <= alvo) linhas[linhas.length - 1] = `${ultima} ${palavra}`;
    else linhas.push(palavra);
  }
  return linhas;
}
