import type { AgendaDaVariante } from "@/lib/demos/types";

const CONTATO = ["contato.cta"];
/** Avaliação e visita têm dia e hora; "Pedir orçamento" abre o orçamento. */
const AGENDA: AgendaDaVariante["abre"] = { "hero.cta": "agendamento" };

/** Quando o cliente agenda pelo site: textos de cada uma e o botão que é do WhatsApp. */
export const AUTOMOTIVA_AGENDA: Record<string, AgendaDaVariante> = {
  farol: {
    botoesZap: CONTATO,
    abre: AGENDA,
    secoes: {
      contato: { texto: "Escolha o serviço, o dia e a hora. Na chegada, a pintura é vista sob a luz e o orçamento sai ali." },
    },
  },
  prancha: {
    abre: { "hero.cta": "orcamento", "contato.cta": "orcamento" },
    secoes: { contato: { texto: "Informe o serviço que procura e o tamanho do carro.", cta: "Pedir orçamento" } },
  },
  faixa: {
    botoesZap: CONTATO,
    abre: AGENDA,
    secoes: {
      processo: { itens: { 0: { texto: "Marca um horário e passa aqui. A gente fala o que o carro precisa e o que não precisa." } } },
      contato: { titulo: "Traz o carro pra gente ver", texto: "Escolhe o dia e a hora. O serviço e o valor a gente fala com o carro na frente." },
    },
  },
  gota: {
    botoesZap: CONTATO,
    abre: AGENDA,
    secoes: {
      contato: { texto: "Escolha o dia e a hora. Na visita, indicamos o serviço e informamos o valor inicial." },
    },
  },
};
