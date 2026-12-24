import { textoSeguro } from "./texto";

/** Cabe um nome completo comprido; não cabe um recado. */
export const MAX_NOME_CLIENTE = 60;

/**
 * O nome que alguém digitou, pronto para guardar e mostrar. `undefined`: não
 * disse. `null`: veio algo que não é nome, e quem chamou recusa o evento.
 */
export function nomeDigitado(valor: unknown): string | undefined | null {
  if (valor === undefined) return undefined;
  if (typeof valor !== "string" || valor.length > MAX_NOME_CLIENTE * 4) return null;
  const nome = textoSeguro(valor, MAX_NOME_CLIENTE);
  // Tem de ter letra: número de telefone no campo do nome não é nome.
  return /\p{L}{2}/u.test(nome) ? nome : null;
}

/** Tem cara de nome, numa conversa? Curto, só letras, sem pergunta. */
export function pareceNome(texto: string): boolean {
  const limpo = texto.trim();
  return limpo.length <= MAX_NOME_CLIENTE && /^[\p{L}][\p{L}'’.-]*(\s+[\p{L}][\p{L}'’.-]*){0,6}$/u.test(limpo);
}

/** "Marina Duarte Alves" vira "MA". */
export function iniciais(nome: string): string {
  const partes = nome.split(/\s+/).filter((p) => /\p{L}/u.test(p));
  const letra = (p: string | undefined) => (p ? [...p][0].toLocaleUpperCase() : "");
  return partes.length > 1 ? letra(partes[0]) + letra(partes.at(-1)) : letra(partes[0]);
}
