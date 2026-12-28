import type { AgendaDaVariante } from "@/lib/demos/types";

/**
 * Quando o cliente agenda pelo site: os dois botões do fim deixam de mandar
 * mensagem. Um abre a agenda, o outro o orçamento, que o ramo já tem.
 */
const noTom = (hero: string, agendar: string): AgendaDaVariante => ({
  abre: { "agendar.ctaSecundaria": "orcamento" },
  secoes: { hero: { cta: hero }, agendar: { cta: agendar, ctaSecundaria: "Pedir orçamento" } },
});

const boreal = noTom("Marcar uma leitura", "Marcar a leitura");
export const TATUAGEM2_AGENDA: Record<string, AgendaDaVariante> = {
  aquarela: noTom("Escolher meu horário", "Escolher dia e hora"),
  boreal: {
    ...boreal,
    secoes: { ...boreal.secoes, agendar: { ...boreal.secoes?.agendar, titulo: "Traga a peça como ela está hoje." } },
  },
  "meia-noite": noTom("Marcar minha sessão", "Escolher dia e hora"),
  terra: noTom("Marcar uma sessão", "Escolher dia e hora"),
};
