import type { AgendaDaVariante } from "@/lib/demos/types";

/**
 * Avaliar o usado não é visita nem proposta: o link diz que leva ao WhatsApp.
 * (No formulário da troca, que já é do site, o botão diz para onde o pedido
 * vai.) Visita e test drive abrem a agenda; interesse e parcela, a proposta.
 */
const AVALIAR = "Avaliar pelo WhatsApp";

export const MULTIMARCAS_AGENDA: Record<string, AgendaDaVariante> = {
  vortice: {
    botoesZap: ["hero.ctaSecundaria", "avaliacao.cta", "contato.cta"],
    abre: { "simulador.cta": "proposta" },
    secoes: { avaliacao: { cta: AVALIAR } },
  },
  patio: {
    botoesZap: ["avaliacao.cta", "contato.cta"],
    abre: { "hero.ctaSecundaria": "proposta", "simulador.cta": "proposta" },
    secoes: { hero: { ctaSecundaria: "Fazer uma proposta" }, avaliacao: { cta: AVALIAR } },
  },
  garagem: {
    botoesZap: ["avaliacao.cta"],
    abre: {
      "hero.ctaSecundaria": "agendamento",
      "destaque.cta": "agendamento",
      "contato.cta": "agendamento",
      "simulador.cta": "proposta",
    },
    secoes: { avaliacao: { cta: AVALIAR } },
  },
  campo: {
    botoesZap: ["hero.ctaSecundaria", "avaliacao.cta", "contato.cta"],
    abre: { "simulador.cta": "proposta" },
    secoes: {
      avaliacao: { texto: "Traga a sua e saia sabendo o valor da troca, sem compromisso.", cta: AVALIAR },
    },
  },
};
