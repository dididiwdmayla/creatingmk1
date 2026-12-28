import type { AgendaDaVariante } from "@/lib/demos/types";

/** Quando o cliente agenda pelo site: os textos que falavam em mensagem, no tom de cada uma. */
export const BARBEARIA_AGENDA: Record<string, AgendaDaVariante> = {
  cadeira: {
    secoes: {
      agendamentoRapido: { texto: "Toque no serviço, no dia e na hora. A cadeira fica separada para você." },
      agendamento: {
        titulo: "Da tela à cadeira.",
        itens: {
          0: { texto: "Corte, barba ou os dois. Se tiver dúvida, decida na cadeira." },
          1: { titulo: "Marque", texto: "Dia e hora, aqui mesmo. O valor já está na lista." },
        },
      },
      contato: { ctaSecundaria: "Reservar horário" },
    },
  },
  fachada: {
    secoes: {
      hero: { texto: "Escolha o serviço, veja o preço e marque o dia e a hora aqui mesmo." },
      agendamentoRapido: { texto: "Os dias e os horários livres estão aqui. Toque no que serve para você." },
      servicos: { cta: "Escolher um serviço" },
      agendamento: { itens: { 1: { titulo: "Marque", texto: "Toque no dia e na hora, sem sair do site." } } },
      contato: { ctaSecundaria: "Agendar horário" },
    },
  },
  tabela: {
    secoes: {
      hero: { texto: "Corte, barba e acabamento com hora marcada. Escolha na tabela e agende aqui mesmo." },
      agendamentoRapido: { texto: "Falta o dia e a hora. São dois toques.", cta: "Ver os horários" },
      servicos: { cta: "Agendar um serviço" },
      agendamento: { itens: { 1: { titulo: "Marque", texto: "Dia e hora no site." } } },
      contato: { titulo: "Venha.", ctaSecundaria: "Agendar agora" },
    },
  },
  rolo: {
    secoes: {
      agendamentoRapido: { texto: "Se você só quer aparar, escolha o dia. É um horário curto e fácil de encaixar." },
      agendamento: {
        itens: {
          0: { titulo: "Escolha", texto: "O serviço e o dia que serve." },
          1: { texto: "Toque na hora livre. O valor já está na lista." },
        },
      },
      contato: { ctaSecundaria: "Marcar horário" },
    },
  },
};
