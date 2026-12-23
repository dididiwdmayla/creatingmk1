import type { MotivoRecusa } from "../tipos";

/** O que os módulos usam para ler o que chegou do aparelho, sem confiar nele. */

export const recusa = (motivo: MotivoRecusa) => ({ ok: false as const, motivo });

/** Chave a mais é erro, nunca silêncio. */
export function soTemChaves(dados: Record<string, unknown>, chaves: readonly string[]): boolean {
  return Object.keys(dados).every((chave) => chaves.includes(chave));
}

export function inteiro(valor: unknown, min: number, max: number): valor is number {
  return Number.isInteger(valor) && (valor as number) >= min && (valor as number) <= max;
}

export function indiceDe(valor: unknown, tamanho: number): valor is number {
  return inteiro(valor, 0, tamanho - 1);
}

export function umDe<T extends string>(valor: unknown, opcoes: readonly T[]): T | undefined {
  return opcoes.find((o) => o === valor);
}
