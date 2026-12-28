/**
 * Um formato é a mesma marcação com outra folha. `&` é a seção com o formato
 * em uso: a regra só existe em página com composição (`data-cp`) e pesa mais
 * do que qualquer regra das folhas de ../, inclusive as com
 * `:nth-child`.
 */
export const formato = (secao: string, id: string, css: string) =>
  css.replaceAll("&", `.bs[data-cp] .bs-${secao}[data-bs-f="${id}"]`);
