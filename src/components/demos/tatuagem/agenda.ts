import type { AgendaDaVariante, SecaoNoSite } from "@/lib/demos/types";

const HERO: SecaoNoSite = {
  texto: "Escolha o estilo, o dia e a hora. O desenho a gente faz junto.",
  cta: "Marcar minha sessão",
};
const PROCESSO: SecaoNoSite = {
  itens: {
    0: { titulo: "Você marca a hora", texto: "Estilo, dia e horário, aqui mesmo. Traga a ideia em foto ou rabisco." },
    1: { texto: "Ajustes de traço e posição antes de a sessão começar." },
  },
};
const TRES_COISAS = "Marque a sua hora e venha com três coisas: o desenho, o tamanho e o lugar do corpo.";
const noTom = (titulo: string): AgendaDaVariante => ({
  botoesZap: ["contato.cta"],
  secoes: { hero: HERO, processo: PROCESSO, contato: { titulo, texto: TRES_COISAS } },
});

/** Quando o cliente agenda pelo site: textos de cada uma e o botão que é do WhatsApp. */
export const TATUAGEM_AGENDA: Record<string, AgendaDaVariante> = {
  vitral: noTom("Escolha a sua hora"),
  decalque: noTom("Reserve a sua folha"),
  botica: noTom("Marque a sua dose"),
  xilogravura: noTom("Marque o seu corte"),
};
