/**
 * Publicidade da advocacia (Provimento 205/2021 do CFOAB). Entram no prompt
 * da sugestão por IA e no da tradução (`SkinDefinition.regrasTexto`). A
 * última existe porque o prompt da sugestão recebe a nota do Google do lead.
 */
export const ADVOCACIA_REGRAS_TEXTO = [
  "Não citar valores, formas de pagamento, gratuidade ou desconto.",
  "Não prometer nem sugerir resultado.",
  "Não citar casos concretos nem clientes.",
  "Não usar superlativo nem se comparar a outros escritórios.",
  "Usar tom informativo e sóbrio.",
  "Não citar nota, estrelas nem avaliações do Google.",
] as const;
