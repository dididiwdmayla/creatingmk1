/**
 * "R$ 99,00" partido em símbolo, inteiro e centavos, para o número poder ser
 * a maior letra da linha. O texto continua o mesmo: juntar as partes dá o
 * preço de volta. Preço em texto livre ("Sob consulta", "A partir de…") não
 * tem partes e sai inteiro.
 */
export function partesDoPreco(preco: string): { antes: string; numero: string; depois: string } | undefined {
  const partes = /^(\D{0,5}?\s*)(\d[\d.\s’']*\d|\d)([.,]\d{2})?(\s*\D{0,5})$/.exec(preco);
  return partes ? { antes: partes[1], numero: partes[2], depois: `${partes[3] ?? ""}${partes[4]}` } : undefined;
}
