/** WhatsApp com a mensagem pronta e, no fim, o que a pessoa escolheu na página. */
export function linkDoWhatsapp(digitos: string, mensagem: string, escolha?: string): string {
  const cru = escolha?.trim() ?? "";
  const fim = cru.charAt(0).toLocaleUpperCase("pt-BR") + cru.slice(1);
  return `https://wa.me/${digitos}?text=${encodeURIComponent(fim ? `${mensagem} ${fim.replace(/[.!?]+$/, "")}.` : mensagem)}`;
}
