import type { AgendaDaVariante } from "@/lib/demos/types";

const CONTATO = ["contato.cta"];
const ESCOLHER = "Escolher dia e hora";

/** Quando o cliente agenda pelo site: textos de cada uma e o botão que é do WhatsApp. */
export const PETSHOP_AGENDA: Record<string, AgendaDaVariante> = {
  escolha: {
    botoesZap: CONTATO,
    secoes: {
      pedido: {
        titulo: "Confira e marque",
        texto: "O que você já marcou está aqui. Diga o porte e escolha o dia e a hora.",
        cta: ESCOLHER,
      },
      diferenciais: {
        itens: {
          0: { texto: "De água, de secador ou de estranhos: conte na chegada." },
          1: { texto: "O nó muda o tempo e o tipo de tosa. Avise na chegada." },
        },
      },
      ctaFinal: { texto: "Escolha o dia e a hora que ficam bons para vocês." },
    },
  },
  olhar: {
    botoesZap: CONTATO,
    secoes: {
      hero: { texto: "Para cachorro e gato, com hora marcada aqui mesmo." },
      pedido: { texto: "Toque no que ele precisa e escolha o dia e a hora.", cta: ESCOLHER },
      ctaFinal: { texto: "Escolha o dia e a hora aqui mesmo." },
    },
  },
  visita: {
    botoesZap: CONTATO,
    secoes: {
      pedido: { texto: "Marque os quadrados e escolha o dia e a hora.", cta: ESCOLHER },
      diferenciais: { itens: { 0: { texto: "Avise na chegada, antes do banho." } } },
      ctaFinal: { texto: "Escolha o dia que fica bom." },
    },
  },
  tabela: {
    botoesZap: CONTATO,
    secoes: {
      pedido: { texto: "Toque para escolher. Depois, o dia e a hora.", cta: ESCOLHER },
      diferenciais: { itens: { 1: { texto: "Mostre na chegada: o nó muda a tosa." } } },
      ctaFinal: { texto: "O dia e a hora, em dois toques." },
    },
  },
};
