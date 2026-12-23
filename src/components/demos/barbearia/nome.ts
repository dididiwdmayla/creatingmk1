/**
 * O nome do negócio é o desenho da primeira tela, então o corpo dele é
 * calculado, não chutado: aqui ele é quebrado em linhas equilibradas e cada
 * linha é medida. A folha divide o espaço que tem pela linha mais larga.
 */
export interface NomeMedido {
  linhas: string[];
  /** Largura da linha mais larga, em letras médias (1 = um "a"). */
  maior: number;
}

const ESTREITAS = /[iljtfrI1.,'’´`|!:; -]/;
const LARGAS = /[mwMW@%&]/;

/** Largura estimada, em letras minúsculas médias. */
export function larguraDe(texto: string): number {
  let soma = 0;
  for (const letra of texto) {
    if (ESTREITAS.test(letra)) soma += 0.62;
    else if (LARGAS.test(letra)) soma += 1.62;
    else if (letra !== letra.toLowerCase() || /\d/.test(letra)) soma += 1.24;
    else soma += 1;
  }
  return soma;
}

const medida = (n: number) => Math.max(1, Math.round(n * 100) / 100);

/** Todas as formas de partir `palavras` em exatamente `n` linhas, sem partir palavra. */
function particoes(palavras: string[], n: number): string[][] {
  if (n === 1) return [[palavras.join(" ")]];
  const saida: string[][] = [];
  for (let i = 1; i <= palavras.length - n + 1; i++) {
    const cabeca = palavras.slice(0, i).join(" ");
    for (const resto of particoes(palavras.slice(i), n - 1)) saida.push([cabeca, ...resto]);
  }
  return saida;
}

/**
 * `limites`: até quantos caracteres o nome cabe em uma e em duas linhas. A
 * tira de couro é comprida e pede linhas longas; as outras peças, curtas. `largura` troca a
 * régua quando a folha põe o nome em caixa-alta.
 */
export function medirNome(
  nome: string,
  limites: readonly [number, number] = [10, 22],
  largura: (texto: string) => number = larguraDe,
): NomeMedido {
  const palavras = nome.trim().split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return { linhas: [], maior: 1 };
  const total = palavras.join(" ").length;
  const pedidas = total <= limites[0] ? 1 : total <= limites[1] ? 2 : 3;
  // Mais de 12 palavras não é nome de barbearia; junta o excesso para não explodir as combinações.
  const lista = palavras.length > 12 ? [...palavras.slice(0, 11), palavras.slice(11).join(" ")] : palavras;
  const n = Math.min(pedidas, lista.length);
  let melhor = { linhas: [nome], maior: Infinity };
  for (const linhas of particoes(lista, n)) {
    const maior = Math.max(...linhas.map(largura));
    if (maior < melhor.maior) melhor = { linhas, maior };
  }
  return { linhas: melhor.linhas, maior: medida(melhor.maior) };
}
