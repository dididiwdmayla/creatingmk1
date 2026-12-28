/**
 * Texto para COMPARAR, nunca para mostrar: sem acento, sem caixa e com toda
 * pontuação virando um espaço só. "Barbearia do Zé — Centro" e "barbearia do
 * ze centro" são a mesma coisa para quem procura.
 */
export function textoDeBusca(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
