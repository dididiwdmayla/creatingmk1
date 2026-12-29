import type { AgendaDaVariante, SecaoNoSite } from "@/lib/demos/types";

/**
 * Anunciar um imóvel e pedir ajuda na procura não são visita nem proposta: não
 * há o que abrir no site, e o botão diz que leva ao WhatsApp. "Visitar" abre a agenda de visitas; o
 * resto, a primeira ferramenta da demo.
 */
const COMUM: Pick<AgendaDaVariante, "botoesZap" | "abre"> = {
  botoesZap: ["imoveis.cta", "anunciar.cta", "contato.cta"],
  abre: { "imoveis.ctaSecundaria": "agendamento", bairros: "agendamento" },
};
const ANUNCIAR = "Anunciar pelo WhatsApp";
const PROCURAR: SecaoNoSite = { cta: "Procurar pelo WhatsApp" };

export const IMOBILIARIA_AGENDA: Record<string, AgendaDaVariante> = {
  busca: {
    ...COMUM,
    secoes: {
      imoveis: PROCURAR,
      como: {
        itens: {
          0: { texto: "Toque no imóvel que gostou. Ele já vai junto." },
          1: { titulo: "Você marca", texto: "Escolha o dia e a hora da visita, aqui mesmo." },
        },
      },
      anunciar: { texto: "Conte onde fica e como ele é. Os contatos estão logo abaixo.", cta: ANUNCIAR },
      contato: { texto: "Pergunte de um imóvel ou tire uma dúvida. A visita você marca no próprio imóvel." },
    },
  },
  catalogo: {
    ...COMUM,
    secoes: {
      imoveis: PROCURAR,
      como: {
        itens: {
          0: { titulo: "Escolha", texto: "Veja o preço, as fotos e o que não pode faltar." },
          1: { texto: "Marque o dia e a hora no site. A gente abre a porta." },
        },
      },
      anunciar: { texto: "Para vender ou para alugar. Separe umas fotos e o endereço.", cta: ANUNCIAR },
      contato: { titulo: "Fale com a gente" },
    },
  },
  preco: {
    ...COMUM,
    secoes: {
      imoveis: PROCURAR,
      como: { itens: { 1: { texto: "Dia e hora escolhidos aqui, já no imóvel certo." } } },
      anunciar: {
        texto: "Separe o endereço e umas fotos. A gente conversa sobre o preço, para vender ou para alugar.",
        cta: ANUNCIAR,
      },
    },
  },
  lados: {
    ...COMUM,
    secoes: {
      imoveis: PROCURAR,
      como: {
        itens: {
          0: { texto: "Toque no imóvel e ele já vai junto." },
          1: { texto: "Você marca o dia aqui, e a gente vai junto." },
        },
      },
      anunciar: { texto: "Venda ou alugue com a gente. Comece separando umas fotos.", cta: ANUNCIAR },
    },
  },
};
