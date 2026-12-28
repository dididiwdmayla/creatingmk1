import type { AgendaDaVariante } from "@/lib/demos/types";

/** Quando o cliente pede pelo site: textos de cada uma e o botão que é do WhatsApp. */
export const LANCHERIA_AGENDA: Record<string, AgendaDaVariante> = {
  balcao: { botoesZap: ["contato.cta"] },
  sala: {
    secoes: {
      hero: { texto: "Casa com mesa, serviço e carta de cerveja artesanal. Escolha no menu e peça daqui." },
      contato: { titulo: "Sua mesa fica aqui", cta: "Fazer pedido" },
    },
  },
  praca: { secoes: { contato: { cta: "Fazer pedido" } } },
};
