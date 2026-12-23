/** "1.234,50", "1234.5", "R$ 45": o último separador com até dois dígitos é o decimal. */
export function lerValor(texto: string): number | undefined {
  const limpo = texto.replace(/[^\d.,]/g, "");
  const [, inteiro, decimal = ""] = /^(.*?)(?:[.,](\d{1,2}))?$/.exec(limpo) ?? [];
  const digitos = (inteiro ?? "").replace(/\D/g, "");
  if (!digitos && !decimal) return undefined;
  return Number(digitos || "0") * 100 + Number(decimal.padEnd(2, "0"));
}

/** Como se digita, sem o símbolo da moeda. */
export function valorParaDigitar(cent: number, idioma: string): string {
  return new Intl.NumberFormat(idioma, {
    minimumFractionDigits: cent % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(cent / 100);
}
