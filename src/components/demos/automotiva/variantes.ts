import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { imagensPadraoDe } from "./artes";
import { AUTOMOTIVA_EXEMPLO, servicos } from "./exemplo";
import { AUTOMOTIVA_SECOES } from "./secoes";
import { FAIXA, FAROL, GOTA, PRANCHA } from "./themes";

/**
 * As quatro variantes da `automotiva-reflexo`: quatro casas de estética, não
 * quatro cores. Paleta, letra e composição moram em ./themes.ts; aqui ficam a
 * ordem das seções, a cópia própria e o texto alternativo da foto de cada uma.
 * As regras de texto estão em ./exemplo.ts. A `faixa` é a única informal ("a
 * gente", "pra"); as outras três usam tratamento profissional.
 *
 * A quantidade de itens por seção é a MESMA nas quatro: a IA valida a
 * sugestão contra o exemplo da variante padrão.
 */
interface Declaracao extends Pick<SkinVariante, "descricao" | "fundo" | "theme"> {
  nome: string;
  ordem: readonly string[];
  slogan?: string;
  /** Descrição dos serviços na voz da variante, na ordem do catálogo. */
  descricoes?: readonly string[];
  alt?: Record<string, string>;
  textos?: Record<string, Partial<DemoSecao>>;
}

const DECLARACOES: readonly Declaracao[] = [
  {
    theme: FAROL,
    nome: "Farol — Estúdio à Noite",
    descricao:
      "Tudo apagado, menos o que a luz toca: o carro de frente, com os faróis acesos, saindo do preto da página. Serviços em lista, fotos em cena de cinema. É o default.",
    fundo: "escuro",
    ordem: ["hero", "resultado", "servicos", "processo", "duvidas", "contato"],
  },
  {
    theme: PRANCHA,
    nome: "Prancha — Desenho Técnico",
    descricao:
      "Folha de projeto em grafite e vermelhão: o carro de lado, pousado na página, com linhas de cota e chamadas para cada parte, preço em tabela e carimbo de contato. Para quem vende precisão.",
    fundo: "claro",
    ordem: ["hero", "servicos", "resultado", "processo", "duvidas", "contato"],
    slogan: "Polimento, proteção de pintura e higienização interna.",
    descricoes: [
      "Corte, refino e lustro. Remove risco superficial, holograma e oxidação.",
      "Revestimento cerâmico sobre pintura polida e desengraxada.",
      "Extração em bancos e carpete, limpeza de teto, cintos e saídas de ar.",
      "Pré-lavagem, método dos dois baldes, caixas de roda, batentes e emblemas.",
      "Limpeza com pH neutro, hidratação e acabamento fosco.",
      "Película transparente em capô, para-choque, retrovisores e soleiras.",
    ],
    alt: {
      hero: "Cupê branco visto de lado, em estúdio cinza-claro",
      pintura: "Mão com luva cinza encostando um medidor de espessura na lateral de um carro branco",
      roda: "Roda de liga prateada de cinco raios, vista de frente",
      interior: "Volante e painel de um carro de interior escuro, limpos",
    },
    textos: {
      hero: {
        texto: "Polimento, proteção de pintura e higienização interna. O verniz é medido antes, e o orçamento descreve o que será feito em cada parte do carro.",
        cta: "Pedir orçamento",
      },
      servicos: {
        titulo: "Tabela de serviços",
        texto: "Valores iniciais para hatch e sedã. SUV, picape e pintura fosca são orçados à parte.",
      },
      resultado: {
        rotulo: "Detalhes",
        titulo: "O que é feito em cada parte",
        itens: [
          { titulo: "Pintura", texto: "Chapa, primer, cor, verniz e proteção. O polimento desgasta só o verniz, por isso a medição vem antes." },
          { titulo: "Rodas", texto: "Descontaminação ferrosa para o pó de freio e remoção de piche." },
          { titulo: "Interior", texto: "Plástico, couro e tecido recebem produtos diferentes. Sem silicone no painel." },
        ],
      },
      processo: {
        rotulo: "Etapas",
        titulo: "Etapas do serviço",
        itens: [
          { titulo: "Vistoria", texto: "Registro do estado do carro, medição do verniz e orçamento." },
          { titulo: "Preparação", texto: "Lavagem, descontaminação e isolamento de borrachas e plásticos." },
          { titulo: "Execução", texto: "Teste em uma área pequena e, com o resultado aprovado, o carro todo." },
          { titulo: "Entrega", texto: "Vistoria com o cliente e orientação de lavagem." },
        ],
      },
      duvidas: {
        itens: [
          { titulo: "Quantas vezes um carro pode ser polido?", texto: "Depende da espessura do verniz. Cada polimento com corte tira um pouco dele, e é a medição que diz se dá para corrigir, só refinar ou nem mexer." },
          { titulo: "Vitrificação evita risco?", texto: "Ajuda contra marca leve de lavagem, sol e sujeira ácida. Não segura pedra, chave nem encostão de portão. Para batida de pedra, o indicado é o PPF." },
          { titulo: "Pode pegar chuva depois de vitrificar?", texto: "Não nos primeiros dias, enquanto o produto cura. O prazo muda de um produto para outro e é informado na entrega." },
          { titulo: "Carro zero precisa de algum serviço?", texto: "Vale ao menos uma vistoria. Carro novo costuma chegar com marca de transporte e de lavagem de pátio, que nem sempre aparece na concessionária." },
        ],
      },
      contato: {
        titulo: "Orçamento",
        texto: "Informe modelo, ano, cor e o serviço que procura. Foto da pintura ajuda.",
        cta: "Enviar pelo WhatsApp",
      },
    },
  },
  {
    theme: FAIXA,
    nome: "Faixa — Clássico de Pista",
    descricao:
      "A página na cor do carro, visto de cima, e a faixa de competição dele descendo até o rodapé. Preço grande em placa. Para casa com personalidade e público que gosta de carro.",
    fundo: "claro",
    ordem: ["hero", "servicos", "resultado", "processo", "duvidas", "contato"],
    slogan: "Pra quem estaciona longe pra ninguém encostar a porta.",
    descricoes: [
      "Tira risco de lavagem e devolve o brilho. Risco fundo a gente avisa antes que não sai.",
      "A água escorre, a sujeira gruda menos e a lavagem de sábado acaba mais cedo.",
      "Banco, teto, carpete e porta-malas. Café, cachorro, criança e cigarro.",
      "À mão e com calma: caixa de roda, batente de porta, friso e emblema.",
      "Limpa, hidrata e tira aquele brilho de banco engordurado.",
      "Película transparente pra quem pega estrada e cansou de pedra no capô.",
    ],
    alt: {
      hero: "Carro antigo ocre visto de cima, com faixa marfim e filete bordô no comprimento",
      pintura: "Politriz de boina amarela sobre o capô ocre com faixa marfim e bordô",
      roda: "Roda cromada de cinco raios com pneu de faixa branca, em carro ocre molhado",
      interior: "Mão escovando um banco de couro caramelo com gomos",
    },
    textos: {
      hero: {
        texto: "Polimento, vitrificação e higienização. Pro carro de trabalho, pro da família e pro antigo que só sai no domingo.",
        cta: "Marcar um horário",
      },
      servicos: {
        rotulo: "Preços",
        titulo: "Quanto custa",
        texto: "Preço inicial pra hatch e sedã. SUV e picape, é só perguntar.",
      },
      resultado: {
        rotulo: "Capricho",
        titulo: "Onde a gente capricha",
        itens: [
          { titulo: "Pintura", texto: "Brilho de pintura polida, sem cera pra esconder risco." },
          { titulo: "Rodas", texto: "Lavadas por dentro do aro, que é onde o pó de freio junta." },
          { titulo: "Interior", texto: "Couro hidratado, costura limpa e nada de painel melado." },
        ],
      },
      processo: {
        titulo: "Do orçamento à retirada",
        itens: [
          { titulo: "Orçamento", texto: "Manda foto ou passa aqui. A gente fala o que o carro precisa e o que não precisa." },
          { titulo: "Lavagem", texto: "Antes da politriz, o carro é lavado e descontaminado. Polir sujo só risca mais." },
          { titulo: "Serviço", texto: "Só o que foi combinado. Se aparecer coisa nova, a gente liga antes de mexer." },
          { titulo: "Retirada", texto: "Você olha tudo com calma, no sol e na sombra, e já sai sabendo como lavar." },
        ],
      },
      duvidas: {
        titulo: "O que o pessoal mais pergunta",
        itens: [
          { titulo: "Meu carro é velho, compensa?", texto: "Compensa, e é onde mais se vê diferença. Só não dá pra deixar igual a zero um verniz que já queimou, e nesse caso a gente fala antes." },
          { titulo: "Sai todo risco?", texto: "Passa a unha. Se não engancha, costuma sair no polimento. Se engancha, é fundo demais e aí é serviço de pintura." },
          { titulo: "Quanto tempo o carro fica aí?", texto: "Lavagem detalhada, em geral, sai no mesmo dia. Polimento com vitrificação demora mais, porque o produto tem que curar." },
          { titulo: "Posso lavar em casa depois?", texto: "Pode. Xampu neutro, luva de microfibra e carro na sombra. Só não use detergente de louça nem passe pano seco na poeira." },
        ],
      },
      contato: {
        titulo: "Manda uma foto do carro",
        texto: "Modelo, ano e o que está te incomodando. A gente responde com o serviço e o valor.",
        cta: "Chamar no WhatsApp",
      },
    },
  },
  {
    theme: GOTA,
    nome: "Gota — Cosmética de Pintura",
    descricao:
      "Macro de água sobre pintura protegida, verde profundo e letra fina: a estética tratada como cuidado de pele. Fotos em círculo e processo em camadas. Para público premium.",
    fundo: "escuro",
    ordem: ["hero", "processo", "servicos", "resultado", "duvidas", "contato"],
    slogan: "Correção e proteção de pintura automotiva.",
    descricoes: [
      "Correção de riscos, marcas de lavagem e manchas de chuva ácida, dentro do que o verniz permite.",
      "Revestimento cerâmico que repele água, segura menos sujeira e ajuda a proteger do sol.",
      "Bancos, teto, carpetes e saídas de ar, com extração e secagem antes da entrega.",
      "Lavagem manual com xampu neutro e secagem sem atrito, indicada para carro vitrificado.",
      "Limpeza, hidratação e proteção contra ressecamento e tinta de calça jeans.",
      "Película transparente para capô, para-choque e áreas expostas a pedra e galho.",
    ],
    alt: {
      hero: "Gotas de água em pé sobre a pintura verde de um carro",
      pintura: "Mão com luva preta passando um aplicador sobre capô verde-escuro",
      roda: "Roda escura com gotas de água, em carro verde",
      interior: "Banco de couro preto com costura dupla clara, de perto",
    },
    textos: {
      hero: {
        texto: "Correção de pintura, vitrificação e cuidado de interiores, para quem quer manter o carro conservado por bastante tempo.",
        cta: "Agendar uma visita",
      },
      servicos: {
        texto: "Valores iniciais para hatch e sedã. SUVs, picapes e esportivos recebem orçamento próprio.",
      },
      resultado: {
        rotulo: "Resultado",
        titulo: "Pintura, rodas e couro",
        itens: [
          { titulo: "Pintura", texto: "Riscos circulares de lavagem corrigidos no polimento, sob a mesma luz." },
          { titulo: "Rodas", texto: "Com a proteção aplicada, o pó de freio sai na lavagem, sem ácido." },
          { titulo: "Interior", texto: "Couro limpo e hidratado, com o acabamento fosco de fábrica." },
        ],
      },
      processo: {
        rotulo: "Etapas",
        titulo: "Como a pintura é tratada",
        itens: [
          { titulo: "Inspeção", texto: "Avaliação sob luz de LED e medição do verniz, peça por peça." },
          { titulo: "Limpeza", texto: "Remoção de piche, resíduo ferroso e seiva que a lavagem comum deixa." },
          { titulo: "Correção", texto: "Polimento ajustado a cada peça, sem desgastar verniz além do necessário." },
          { titulo: "Proteção", texto: "Aplicação da vitrificação, respeitando o tempo de cura do produto." },
        ],
      },
      duvidas: {
        titulo: "Dúvidas comuns",
        itens: [
          { titulo: "Quanto tempo dura a vitrificação?", texto: "Depende do produto, de como o carro é lavado e de onde ele dorme. Na avaliação você recebe a durabilidade informada pelo fabricante de cada opção." },
          { titulo: "Vitrificação substitui o PPF?", texto: "Não. A vitrificação conserva o brilho e facilita a limpeza. O PPF é uma película física, que absorve batida de pedra. Em carro que roda muito na estrada, é comum usar PPF na frente e vitrificação no restante." },
          { titulo: "Vale a pena em carro zero?", texto: "Não é obrigatório. Faz sentido para quem pretende ficar bastante tempo com o carro, porque há menos o que corrigir antes de proteger." },
          { titulo: "Como é a manutenção?", texto: "Lavagem manual com xampu neutro e revisão da proteção no intervalo indicado para o produto aplicado." },
        ],
      },
      contato: {
        titulo: "Agende uma visita",
        texto: "Informe o modelo, o ano e se o carro já foi polido. Respondemos com o serviço indicado e o valor inicial.",
        cta: "Conversar no WhatsApp",
      },
    },
  },
];

export const AUTOMOTIVA_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...AUTOMOTIVA_EXEMPLO,
        ...(d.slogan && { slogan: d.slogan }),
        ...(d.descricoes && { servicos: servicos(d.descricoes) }),
        imagensAlt: { ...AUTOMOTIVA_EXEMPLO.imagensAlt, ...d.alt },
        secoes: Object.fromEntries(
          Object.entries(AUTOMOTIVA_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      imagensPadrao: imagensPadraoDe(d.theme.automotiva!.arte),
      thumbnail: `/demos/automotiva/${d.theme.id}.jpg`,
    },
    AUTOMOTIVA_SECOES,
  ),
);
