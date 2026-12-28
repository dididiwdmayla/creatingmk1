import type { DemoData, DemoServico } from "@/lib/demos/types";

/**
 * Conteúdo de exemplo da `automotiva-reflexo` (base = variante `farol`).
 *
 * Regras de cópia, valem aqui e em ./variantes.ts:
 *
 * 1. **Fala de quem trabalha com isso.** Problema que o cliente reconhece
 *    (chuva ácida, pó de freio, cheiro de cigarro, risco que engancha na
 *    unha) e nome certo de processo. Sem frase de efeito: se a linha serve
 *    para qualquer negócio, ela sai.
 * 2. **Nada que identifique** — sem nome, cidade, endereço, telefone, ano de
 *    fundação ou tamanho de equipe.
 * 3. **Nada que dependa do cliente** — sem "dura X anos", "9H", garantia,
 *    leva e traz, parcelamento ou marca de produto. Isso quem escreve é ele.
 *    E WhatsApp só no botão: há lead que tem apenas telefone fixo.
 * 4. **Nenhum depoimento de exemplo** — a lista nasce vazia. A skin só
 *    desenha avaliação que o operador cadastrar.
 *
 * Os preços são ponto de partida para o operador trocar.
 */
const CATALOGO: readonly (readonly [nome: string, precoValor?: number])[] = [
  ["Polimento técnico", 499],
  ["Vitrificação de pintura", 999],
  ["Higienização interna", 199],
  ["Lavagem detalhada", 99],
  ["Hidratação de couro", 199],
  ["Película PPF"],
];

/** O mesmo catálogo nas quatro variantes; a descrição é a voz de cada uma. */
export function servicos(descricoes: readonly string[]): DemoServico[] {
  return CATALOGO.map(([nome, precoValor], i) => ({
    nome,
    preco: "",
    ...(precoValor === undefined ? { precoPrefixo: "Sob consulta" } : { precoValor }),
    descricao: descricoes[i],
  }));
}

export const AUTOMOTIVA_EXEMPLO: DemoData = {
  nome: "Reflexo",
  slogan: "Polimento, vitrificação e higienização automotiva.",
  servicos: servicos([
    "Tira risco superficial, marca de lavagem e holograma deixado por polimento malfeito. O verniz é medido antes de começar.",
    "Proteção cerâmica aplicada sobre a pintura já polida. A água escorre, a sujeira gruda menos e a lavagem fica mais fácil.",
    "Bancos, teto, carpete, cintos e porta-malas. Para mancha de café, cheiro de cigarro, mofo e pelo de cachorro.",
    "Feita à mão, com caixas de roda, batentes de porta, grades e emblemas.",
    "Limpa e hidrata o couro, para o banco não ressecar nem ficar com aquele brilho de gordura.",
    "Filme transparente no capô, no para-choque e nos retrovisores, contra batida de pedra na estrada.",
  ]),
  depoimentos: [],
  secoes: {
    hero: {
      rotulo: "Estética automotiva",
      texto: "Polimento, vitrificação e higienização interna. Antes de fechar o serviço, você vê sob a luz o que a pintura tem e o que dá para tirar.",
      cta: "Agendar avaliação",
      itens: [
        { titulo: "Pintura", texto: "Risco, mancha e brilho" },
        { titulo: "Interior", texto: "Banco, teto e carpete" },
        { titulo: "Vidros", texto: "Chuva ácida" },
        { titulo: "Rodas", texto: "Pó de freio e piche" },
      ],
    },
    servicos: {
      rotulo: "Serviços",
      titulo: "Serviços e valores",
      texto: "Valores iniciais para hatch e sedã. SUV e picape são orçados na avaliação.",
    },
    resultado: {
      rotulo: "Trabalho",
      titulo: "O que conferimos antes de entregar",
      itens: [
        { titulo: "Pintura", texto: "O reflexo da lâmpada tem que aparecer inteiro no capô. Onde ainda há risco, ele embaça." },
        { titulo: "Rodas", texto: "Limpas também por dentro do aro, onde o pó de freio acumula." },
        { titulo: "Interior", texto: "Painel e volante com acabamento fosco, sem aquele melado de silicone." },
      ],
    },
    processo: {
      rotulo: "Como funciona",
      titulo: "Da avaliação à entrega",
      itens: [
        { titulo: "Avaliação", texto: "Olhamos a pintura e o interior com você e passamos o orçamento." },
        { titulo: "Preparação", texto: "Lavagem, descontaminação e fita nas borrachas, frisos e emblemas." },
        { titulo: "Serviço", texto: "Polimento, proteção ou higienização, conforme o que foi fechado." },
        { titulo: "Entrega", texto: "Você confere o carro sob a mesma luz da avaliação antes de levar." },
      ],
    },
    duvidas: {
      rotulo: "Dúvidas",
      titulo: "Perguntas frequentes",
      itens: [
        { titulo: "Preciso de polimento ou de vitrificação?", texto: "Pintura riscada ou opaca pede polimento. Se ela está boa e você quer manter assim, vitrificação. Em carro com mais tempo de rua, o comum é polir primeiro e vitrificar em seguida." },
        { titulo: "O polimento tira todo risco?", texto: "Tira os superficiais. Se a unha engancha no risco, ele está fundo demais para polir e vira caso de pintura. Isso é mostrado na avaliação, antes de você fechar." },
        { titulo: "Quanto tempo o carro fica na loja?", texto: "Lavagem detalhada costuma sair no mesmo dia. Polimento com vitrificação leva mais, porque o produto precisa curar antes de pegar água. O prazo vai junto com o orçamento." },
        { titulo: "Como lavar depois?", texto: "Xampu neutro, luva de microfibra e carro na sombra. Evite escova rotativa e pano seco por cima da poeira, que são os que mais riscam." },
      ],
    },
    contato: {
      rotulo: "Contato",
      titulo: "Agende uma avaliação",
      texto: "Mande o modelo, o ano e uma foto da pintura no sol. Já dá para adiantar o serviço indicado e uma faixa de valor.",
      cta: "Chamar no WhatsApp",
    },
  },
  imagens: {
    hero: "/demos/automotiva/hero.svg",
    pintura: "/demos/automotiva/pintura.svg",
    roda: "/demos/automotiva/roda.svg",
    interior: "/demos/automotiva/interior.svg",
  },
  imagensAlt: {
    hero: "Sedã preto visto de frente no escuro, com os faróis acesos",
    pintura: "Mão com luva iluminando os riscos do capô preto com uma lanterna",
    roda: "Roda de liga escura limpa, com disco e pinça de freio à mostra",
    interior: "Volante e painel vistos do banco do motorista",
  },
};
