import type { AgendaDaVariante } from "@/lib/demos/types";

const CONTATO = ["contato.ctaSecundaria"];

/** Quando o cliente agenda pelo site: textos de cada uma e o botão que é do WhatsApp. */
export const BARBEARIA2_AGENDA: Record<string, AgendaDaVariante> = {
  parede: {
    botoesZap: CONTATO,
    secoes: {
      hero: { texto: "Escolha o corte pela foto, veja o preço e marque aqui mesmo." },
      ritual: { itens: { 1: { titulo: "Marque", texto: "Toque no dia e na hora que servem para você." } } },
      agendamento: { texto: "Escolha o serviço e o melhor horário para você.", cta: "Escolher horário" },
    },
  },
  risca: {
    botoesZap: CONTATO,
    secoes: {
      hero: { texto: "Corte masculino com hora marcada. Preço na tela, horário também." },
      ritual: { itens: { 1: { titulo: "Marca", texto: "O dia e a hora, aqui na tela." }, 2: { texto: "Na hora que você marcou." } } },
      agendamento: { texto: "Escolhe o serviço, o dia e a hora. É rápido.", cta: "Ver horários" },
    },
  },
  lateral: {
    secoes: {
      hero: { texto: "Escolha o serviço, a altura do corte e reserve o seu horário." },
      ritual: {
        itens: {
          0: { texto: "Traga uma foto do corte que você quer." },
          1: { texto: "Dia e hora você escolhe aqui, nos que estão livres." },
        },
      },
      agendamento: { texto: "Escolha o serviço, o dia e a hora.", cta: "Escolher horário" },
      contato: { ctaSecundaria: "Reservar horário" },
    },
  },
  pedido: {
    botoesZap: CONTATO,
    secoes: {
      hero: { texto: "Toque no serviço e escolha a hora." },
      manifesto: { texto: "Você marca o serviço aqui e já escolhe o dia e a hora." },
      ritual: {
        itens: {
          1: { titulo: "Escolha o dia", texto: "Só aparecem os dias em que a casa abre." },
          2: { titulo: "Escolha a hora", texto: "Toque no horário que serve para você." },
        },
      },
      agendamento: { texto: "O que você tocou já vai junto. Falta o dia e a hora.", cta: "Escolher horário" },
    },
  },
};
