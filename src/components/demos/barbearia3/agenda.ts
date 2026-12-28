import type { AgendaDaVariante } from "@/lib/demos/types";

const CONTATO = ["contato.ctaSecundaria"];

/** Quando o cliente agenda pelo site: textos de cada uma e o botão que é do WhatsApp. */
export const BARBEARIA3_AGENDA: Record<string, AgendaDaVariante> = {
  couro: {
    secoes: {
      agendamentoRapido: { texto: "Escolha o período e, em seguida, a hora certa.", cta: "Escolher a hora" },
      servicos: { cta: "Escolher um serviço" },
      agendamento: { itens: { 1: { titulo: "Marque", texto: "Toque no dia e na hora que servem para você." } } },
      contato: { ctaSecundaria: "Marcar horário" },
    },
  },
  folhinha: {
    secoes: {
      hero: { texto: "Corte e barba com hora marcada. Toque num dia da folha e escolha a hora." },
      agendamentoRapido: { texto: "Escolha a parte do dia e, em seguida, a hora.", cta: "Ver os horários" },
      servicos: { cta: "Escolher um serviço" },
      agendamento: { itens: { 1: { titulo: "Escolha a hora", texto: "Toque na que der para você." } } },
      contato: { ctaSecundaria: "Marcar horário" },
    },
  },
  pente: {
    botoesZap: CONTATO,
    secoes: {
      agendamentoRapido: { texto: "Escolha o período e, em seguida, a hora certa.", cta: "Escolher a hora" },
      servicos: { cta: "Escolher um serviço" },
      agendamento: { itens: { 1: { titulo: "Marque", texto: "O dia e a hora, aqui mesmo." } } },
    },
  },
  degrade: {
    botoesZap: CONTATO,
    secoes: {
      agendamentoRapido: { texto: "Escolha o período e, em seguida, a hora.", cta: "Escolher a hora" },
      servicos: { cta: "Escolher um serviço" },
      agendamento: { itens: { 1: { titulo: "Escolha a hora", texto: "Dia e horário, aqui mesmo." } } },
    },
  },
};
