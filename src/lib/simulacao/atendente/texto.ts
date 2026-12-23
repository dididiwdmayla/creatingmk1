/**
 * O texto do cliente em pedaços comparáveis: sem acento, sem caixa, sem
 * letra esticada ("oiii") e tolerante a um erro de digitação. Puro.
 */

export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/(\p{L})\1{2,}/gu, "$1")
    .replace(/(\d)\s*[:h]\s*(\d{2})(?!\d)/g, "$1:$2")
    .replace(/[^\p{L}\p{N}:]+/gu, " ")
    .replace(/:(?!\d)|(?<!\d):/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function palavras(texto: string): string[] {
  const limpo = normalizar(texto);
  return limpo ? limpo.split(" ") : [];
}

/** Distância de edição com troca de vizinhas, cortada em `teto + 1`. */
export function distancia(a: string, b: string, teto: number): number {
  if (Math.abs(a.length - b.length) > teto) return teto + 1;
  let anterior2: number[] = [];
  let anterior = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const linha = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const troca = a[i - 1] === b[j - 1] ? 0 : 1;
      let menor = Math.min(anterior[j] + 1, linha[j - 1] + 1, anterior[j - 1] + troca);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        menor = Math.min(menor, anterior2[j - 2] + 1);
      }
      linha.push(menor);
    }
    anterior2 = anterior;
    anterior = linha;
  }
  return anterior[b.length];
}

/** A palavra digitada é esta, ou esta com um dedo fora do lugar? */
export function parecida(digitada: string, certa: string): boolean {
  if (digitada === certa) return true;
  const teto = certa.length >= 9 ? 2 : certa.length >= 5 ? 1 : 0;
  // A primeira letra quase nunca é a que se erra, e ela separa "corte" de "forte".
  return teto > 0 && digitada[0] === certa[0] && distancia(digitada, certa, teto) <= teto;
}
