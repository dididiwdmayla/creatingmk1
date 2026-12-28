/** Nome de um campo de imagem como a aba Imagens mostra: "hero-1" vira "Hero 1". */
export function rotuloDoSlot(slot: string): string {
  return slot.replace(/-/g, " ").replace(/^./, (letra) => letra.toUpperCase());
}
