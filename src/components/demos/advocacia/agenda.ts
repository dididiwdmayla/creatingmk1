import type { AgendaDaVariante } from "@/lib/demos/types";

/** "Agendar consulta" abre a agenda; quem quer contar o caso, a triagem. Sem promessa nenhuma. */
const CONSULTA: AgendaDaVariante["abre"] = { "hero.cta": "agendamento" };

export const ADVOCACIA_AGENDA: Record<string, AgendaDaVariante> = {
  acervo: {
    botoesZap: ["contato.cta"],
    abre: CONSULTA,
    secoes: {
      contato: { texto: "A consulta tem dia e hora marcados, escolhidos aqui no site. O que for relatado é tratado com sigilo profissional." },
    },
  },
  gabinete: {
    abre: { ...CONSULTA, "contato.cta": "agendamento" },
    secoes: {
      contato: { texto: "Escolha o dia e a hora do atendimento. O que for relatado é tratado com sigilo profissional." },
    },
  },
  beca: {
    abre: { "hero.cta": "triagem", "contato.cta": "triagem" },
    secoes: {
      hero: { cta: "Contar sobre o caso" },
      contato: {
        texto: "Indique o assunto e o melhor horário para o retorno. O que for relatado é tratado com sigilo profissional.",
        cta: "Contar o assunto",
      },
    },
  },
  cartorio: {
    abre: { ...CONSULTA, "contato.cta": "triagem" },
    secoes: {
      contato: { texto: "Indique o assunto e o melhor horário para o retorno.", cta: "Indicar o assunto" },
    },
  },
};
