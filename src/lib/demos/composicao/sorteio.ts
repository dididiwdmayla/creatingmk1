/** Sorteio com semente: a mesma semente dá sempre a mesma sequência. */

export type Sorteio = () => number;

export function espalhar(texto: string): number {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) {
    h ^= texto.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  // Mistura final: sementes que só diferem no último caractere precisam
  // cair longe uma da outra.
  h ^= h >>> 16;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  h = Math.imul(h, 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

export function sorteioDe(semente: string): Sorteio {
  let estado = espalhar(semente);
  return () => {
    estado = (estado + 0x6d2b79f5) | 0;
    let t = Math.imul(estado ^ (estado >>> 15), 1 | estado);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sortear<T>(sorteio: Sorteio, lista: readonly T[]): T {
  return lista[Math.min(lista.length - 1, Math.floor(sorteio() * lista.length))];
}

/** Embaralha com peso: quem pesa mais tende a vir antes, sem garantia. */
export function embaralhar<T>(sorteio: Sorteio, lista: readonly T[], peso: (item: T) => number): T[] {
  return lista
    .map((item, i) => ({ item, i, chave: Math.pow(sorteio(), 1 / Math.max(0.05, peso(item))) }))
    .sort((a, b) => b.chave - a.chave || a.i - b.i)
    .map(({ item }) => item);
}
