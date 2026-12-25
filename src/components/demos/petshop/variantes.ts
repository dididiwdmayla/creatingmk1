import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { PETSHOP_EXEMPLO, servicos } from "./exemplo";
import { PETSHOP_SECOES } from "./secoes";
import { ESCOLHA, OLHAR, TABELA, VISITA } from "./themes";

/**
 * As variantes da skin de pet shop: quatro estruturas de página, não quatro
 * cores. Paleta e fonte moram em ./themes.ts e o desenho em ./desenhos/; aqui
 * ficam a ordem das seções e a cópia própria, por cima do exemplo base.
 *
 * A quantidade de itens por seção e os slots são os MESMOS em todas, por
 * contrato. A cópia obedece às regras de ./exemplo.ts.
 */
interface Declaracao extends Pick<SkinVariante, "descricao" | "fundo" | "theme"> {
  nome: string;
  ordem: readonly string[];
  slogan?: string;
  /** Uma por serviço do catálogo, na ordem. */
  descricoes?: readonly string[];
  textos?: Record<string, Partial<DemoSecao>>;
}

const DECLARACOES: readonly Declaracao[] = [
  {
    theme: ESCOLHA,
    nome: "Escolha — Quem Vem Hoje",
    descricao:
      "As fotos são os botões: cachorro ou gato na abertura, os serviços respondem embaixo e o porte se escolhe em três fotos. Amarela, direta e fácil de usar.",
    fundo: "claro",
    ordem: [
      "hero", "servicos", "pedido", "faixa", "comoFunciona", "equipe",
      "galeria", "diferenciais", "numeros", "depoimentos", "ctaFinal", "contato",
    ],
  },
  {
    theme: OLHAR,
    nome: "Olhar — Olho no Olho",
    descricao:
      "Fatias de foto de borda a borda, cada uma com o olhar de um bicho, e cada olhar abre um serviço com preço e botão. Azul-cobalto com letra de livro. Escura e marcante.",
    fundo: "escuro",
    ordem: [
      "hero", "servicos", "faixa", "pedido", "galeria", "numeros",
      "comoFunciona", "equipe", "depoimentos", "diferenciais", "ctaFinal", "contato",
    ],
    slogan: "Banho e tosa para quem manda na casa.",
    descricoes: [
      "Lavado, seco e escovado.",
      "Aparo da barriga e da região íntima.",
      "O cuidado completo, com o corte combinado.",
      "Unhas aparadas e pelo limpo entre os dedos.",
      "Devolve maciez ao pelo ressecado.",
      "Sai o pelo solto, saem os nós.",
    ],
    textos: {
      hero: {
        texto: "Para cachorro e gato, com hora marcada pelo WhatsApp.",
        cta: "Marcar horário",
        ctaSecundaria: "Ver serviços",
      },
      servicos: { titulo: "O que a gente faz" },
      faixa: { itens: [{ titulo: "Cachorro e gato" }, { titulo: "Banho, tosa e escovação" }, { titulo: "Horário combinado com você" }] },
      pedido: { titulo: "É só tocar", texto: "A mensagem se escreve sozinha. Dia e hora a gente acerta na conversa." },
      comoFunciona: {
        titulo: "Do começo ao fim",
        itens: [
          { titulo: "Chegada", texto: "A conversa vem antes do banho: jeito, medos e corte." },
          { titulo: "Banho", texto: "Água, shampoo e enxágue, com cuidado perto dos olhos." },
          { titulo: "Secagem e tosa", texto: "Seca, escova e só então corta." },
          { titulo: "Saída", texto: "Você olha de perto e leva para casa." },
        ],
      },
      equipe: {
        titulo: "Do balcão à tesoura",
        itens: [
          { titulo: "Recepção", texto: "Conhece o bicho antes de começar." },
          { titulo: "Banho", texto: "Cuida da água e do shampoo." },
          { titulo: "Tosa", texto: "Tesoura, máquina e acabamento." },
          { titulo: "Entrega", texto: "Mostra o resultado para você." },
        ],
      },
      diferenciais: {
        titulo: "Conte para a gente",
        itens: [
          { titulo: "Do que ele tem medo", texto: "Água, secador, barulho ou gente nova." },
          { titulo: "Como está o pelo", texto: "Se tem nó, uma foto ajuda a escolher a tosa." },
          { titulo: "O que ele não pode usar", texto: "Alergia e pele sensível vêm primeiro." },
          { titulo: "O preço", texto: "O valor é fechado com você antes de começar." },
        ],
      },
      galeria: { titulo: "De corpo inteiro" },
      ctaFinal: { titulo: "Qual dia fica bom?", texto: "Mande a mensagem e a gente acerta a hora." },
      contato: { titulo: "Contato" },
    },
  },
  {
    theme: VISITA,
    nome: "Visita — Da Chegada à Saída",
    descricao:
      "A página anda na ordem da visita: o nome fica entre o banho e a tosa, e chegada, banho, tosa e saída vêm em fotos grandes, uma cobrindo a outra. Branca e verde-folha.",
    fundo: "claro",
    ordem: [
      "hero", "comoFunciona", "servicos", "pedido", "equipe", "faixa",
      "galeria", "depoimentos", "numeros", "diferenciais", "ctaFinal", "contato",
    ],
    slogan: "Banho e tosa, da chegada à saída.",
    descricoes: [
      "Banho, secagem e escovação.",
      "Barriga e região íntima aparadas.",
      "Banho e corte completo na mesma visita.",
      "Unhas curtas e pata limpa.",
      "Tratamento para pelo seco ou opaco.",
      "Para quem solta muito pelo.",
    ],
    textos: {
      hero: {
        texto: "Cachorro e gato, com hora marcada.",
        cta: "Marcar horário",
        ctaSecundaria: "Ver serviços e preços",
      },
      servicos: { titulo: "Serviços e preços" },
      faixa: { itens: [{ titulo: "Banho e tosa" }, { titulo: "Para cães e gatos" }, { titulo: "Só com hora marcada" }] },
      pedido: { titulo: "Ficha do pedido", texto: "Marque os quadrados e mande. Dia e hora a gente combina na conversa." },
      comoFunciona: {
        titulo: "Como é a visita",
        itens: [
          { titulo: "Chegada", texto: "Você conta a idade, o jeito e o que ele não gosta." },
          { titulo: "Banho", texto: "Molhar, ensaboar e enxaguar bem." },
          { titulo: "Secagem e tosa", texto: "Pelo seco e escovado, depois a tesoura." },
          { titulo: "Saída", texto: "Você confere tudo e leva para casa." },
        ],
      },
      equipe: {
        titulo: "Cuidado em cada etapa",
        itens: [
          { titulo: "Recepção", texto: "Ouve você e anota o pedido." },
          { titulo: "Banho", texto: "Lava, seca e escova." },
          { titulo: "Tosa", texto: "Corta e faz o acabamento." },
          { titulo: "Entrega", texto: "Confere o resultado com você." },
        ],
      },
      diferenciais: {
        titulo: "O que contar antes",
        itens: [
          { titulo: "Medo de água ou secador", texto: "Avise na mensagem, antes de trazer." },
          { titulo: "Nó no pelo", texto: "Uma foto já mostra quanto tempo vai levar." },
          { titulo: "Alergia", texto: "Diga qual produto ele não pode usar." },
          { titulo: "Orçamento", texto: "O valor é combinado antes de começar." },
        ],
      },
      galeria: { titulo: "Prontos para casa" },
      ctaFinal: { titulo: "Traga ele aqui", texto: "Diga na mensagem o dia que fica bom." },
      contato: { titulo: "Como chegar até nós" },
    },
  },
  {
    theme: TABELA,
    nome: "Tabela — Preço em Letra Grande",
    descricao:
      "A página é a tabela da casa: serviço e preço em letra enorme, com os bichos recortados atravessando as linhas. Tocar numa linha já monta o pedido. Rosa-forte e vinho.",
    fundo: "claro",
    ordem: [
      "hero", "servicos", "pedido", "galeria", "diferenciais", "comoFunciona",
      "equipe", "numeros", "depoimentos", "faixa", "ctaFinal", "contato",
    ],
    slogan: "Banho e tosa com hora marcada.",
    descricoes: [
      "Com secagem e escovação.",
      "Barriga e região íntima.",
      "Banho e corte completo.",
      "Unhas e pelo entre os dedos.",
      "Para pelo seco ou embolado.",
      "Sem pelo solto, sem nó.",
    ],
    textos: {
      hero: { texto: "Toque no serviço que ele precisa.", cta: "Marcar horário", ctaSecundaria: "Ver a tabela inteira" },
      faixa: { itens: [{ titulo: "Hora marcada" }, { titulo: "Pequeno, médio e grande" }, { titulo: "Cachorro e gato" }] },
      servicos: { titulo: "Tabela", texto: "Toque para marcar. O valor final depende do porte e da pelagem.", cta: "Continuar o pedido" },
      pedido: { titulo: "Seu pedido", texto: "Toque para escolher. Dia e hora a gente combina na conversa." },
      comoFunciona: {
        titulo: "Passo a passo",
        itens: [
          { titulo: "Chegada", texto: "Idade, medos, alergia e o corte que você quer." },
          { titulo: "Banho", texto: "Molha, ensaboa, enxágua." },
          { titulo: "Secagem e tosa", texto: "Seca, escova e corta." },
          { titulo: "Saída", texto: "Você confere e leva." },
        ],
      },
      equipe: {
        titulo: "Cada parte",
        itens: [
          { titulo: "Recepção", texto: "Anota o que você pediu." },
          { titulo: "Banho", texto: "Lava, seca e escova." },
          { titulo: "Tosa", texto: "Corta e dá o acabamento." },
          { titulo: "Entrega", texto: "Mostra como ficou." },
        ],
      },
      diferenciais: {
        titulo: "Antes de vir",
        itens: [
          { titulo: "Tem medo?", texto: "De água, secador ou gente nova: avise." },
          { titulo: "Tem nó?", texto: "Mande uma foto do pelo." },
          { titulo: "Tem alergia?", texto: "Diga o que ele não pode usar." },
          { titulo: "Tem dúvida de preço?", texto: "O valor é fechado antes de começar." },
        ],
      },
      galeria: { titulo: "De banho tomado" },
      ctaFinal: { titulo: "Marque a hora", texto: "Mande o dia. A resposta vem na conversa." },
      contato: { titulo: "Contato" },
    },
  },
];

export const PETSHOP_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...PETSHOP_EXEMPLO,
        ...(d.slogan && { slogan: d.slogan }),
        ...(d.descricoes && { servicos: servicos(d.descricoes) }),
        secoes: Object.fromEntries(
          Object.entries(PETSHOP_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/petshop/${d.theme.id}.jpg`,
    },
    PETSHOP_SECOES,
  ),
);
