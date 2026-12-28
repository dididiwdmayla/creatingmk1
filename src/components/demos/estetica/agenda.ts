import type { AgendaDaVariante } from "@/lib/demos/types";

const CONTATO = ["contato.cta"];
/** A dúvida de saúde continua sendo assunto de conversa, antes do atendimento. */
const DUVIDAS = {
  itens: {
    0: { texto: "A avaliação acontece no início do primeiro horário. Casos específicos podem ser conversados com a equipe antes do agendamento." },
  },
};

/** Quando o cliente agenda pelo site: textos de cada uma e o botão que é do WhatsApp. */
export const ESTETICA_AGENDA: Record<string, AgendaDaVariante> = {
  dia: {
    botoesZap: CONTATO,
    secoes: {
      servicos: { cta: "Escolher um serviço" },
      duvidas: DUVIDAS,
      contato: {
        titulo: "Escolha o procedimento e o horário.",
        texto: "Se há alergia ou tratamento em andamento, avise no início do atendimento.",
      },
    },
  },
  leque: {
    botoesZap: CONTATO,
    secoes: {
      servicos: { cta: "Escolher um serviço" },
      duvidas: DUVIDAS,
      contato: { texto: "Escolha o serviço, o dia e a hora. Se há alergia ou tratamento em andamento, avise na chegada." },
    },
  },
  azulejo: {
    botoesZap: CONTATO,
    secoes: {
      servicos: { cta: "Escolher um serviço" },
      duvidas: DUVIDAS,
      contato: { texto: "Escolha o serviço e a hora. Se há alergia ou tratamento em andamento, avise na chegada." },
    },
  },
  toalha: {
    secoes: {
      servicos: { cta: "Escolher um serviço" },
      duvidas: DUVIDAS,
      contato: {
        texto: "Escolha o serviço, o dia e a hora. Se há alergia, gestação ou tratamento em andamento, avise na chegada.",
        cta: "Reservar horário",
      },
    },
  },
};
