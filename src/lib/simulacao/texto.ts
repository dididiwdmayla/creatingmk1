/**
 * Texto que entra na sessão (nome de serviço, profissional): uma linha, sem
 * caractere de controle nem marca de direção, sem `<`/`>`, com teto. O React
 * já escapa na hora de desenhar; isto impede que o DADO carregue marcação
 * ou quebre a linha da folha.
 */
export function textoSeguro(valor: string, max: number): string {
  return valor
    .replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, " ")
    .replace(/[<>]/g, "")
    // O espaço que não quebra fica: é ele que segura "R$" junto do valor.
    .replace(/[^\S\u00a0\u202f]+/g, " ")
    .trim()
    .slice(0, max)
    .trim();
}

/** Troca `{chave}` pelo valor — a microcópia da simulação viaja como texto puro. */
export function preencher(modelo: string, valores: Record<string, string | number>): string {
  return modelo.replace(/\{(\w+)\}/g, (inteiro, chave: string) =>
    Object.hasOwn(valores, chave) ? String(valores[chave]) : inteiro,
  );
}
