/**
 * "Nenhum objeto desenhado em tamanho grande" (ver CLAUDE.md): quem a
 * medição de `scripts/qa-visual.mjs --so=desenho` reprova e quem ela só lista.
 */

/** Maior lado permitido para um `<svg>` sem `<text>`, em px, na tela de 390. */
export const LADO_MAXIMO_DO_DESENHO = 96;

/**
 * Skins publicadas antes da regra: só entram na lista. NÃO acrescente skin
 * nova aqui: fora desta lista, a medição reprova.
 */
const ANTES_DA_REGRA = new Set([
  "advocacia-acervo",
  "automotiva-reflexo",
  "barbearia-brasileira",
  "barbearia2-sul",
  "estetica-estudio-nove",
  "imobiliaria-curada",
  "lancheria-2",
  "lancheria-chapa-burger",
  "multimarcas-vortice",
  "petshop-focinho-feliz",
  "tatuagem-editorial",
  "tatuagem-pigmento-vivo",
]);

/** Exceção aprovada: as ferramentas da `rolo`. */
const VARIANTES_LIBERADAS = new Set(["barbearia-editorial--rolo"]);

/** @param {string} skinId @param {string} preset */
export function desenhoGrandeReprova(skinId, preset) {
  return !ANTES_DA_REGRA.has(skinId) && !VARIANTES_LIBERADAS.has(`${skinId}--${preset}`);
}
