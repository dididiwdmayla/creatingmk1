import type { DemoData } from "@/lib/demos/types";

/**
 * Exemplo base da `imobiliaria-curada`: o que as quatro variantes dividem. A
 * cópia própria de cada uma entra por cima, em ./variantes.ts.
 *
 * Só entra aqui o que vale para qualquer imobiliária antes de alguém
 * confirmar: nada de ano, número de famílias, prêmio, nome de pessoa ou
 * depoimento. Os bairros são TIPOS de lugar, que servem em qualquer cidade e
 * se trocam pelo nome real no editor. Os imóveis são os comuns de cidade
 * média, com venda e aluguel, nos preços da escada neutra do projeto.
 *
 * O último item da descrição é o lugar: trocar pelo bairro de verdade.
 * `descricao` segue "Selo • especificações" (ver ./propriedade.ts).
 */
export const IMOBILIARIA_EXEMPLO: DemoData = {
  nome: "Imobiliária Central",
  slogan: "Casas e apartamentos para comprar ou alugar.",
  servicos: [
    {
      nome: "Casa com piscina",
      preco: "",
      precoValor: 499000,
      descricao: "Casa à venda • 3 quartos · 2 vagas · 180 m² · rua tranquila",
    },
    {
      nome: "Apartamento com sacada",
      preco: "",
      precoValor: 1999,
      descricao: "Apartamento para alugar • 2 quartos · 1 vaga · 68 m² · perto do centro",
    },
    {
      nome: "Studio com mezanino",
      preco: "",
      precoValor: 999,
      descricao: "Studio para alugar • 1 quarto · 1 vaga · 45 m² · perto do comércio",
    },
    {
      nome: "Apartamento reformado",
      preco: "",
      precoValor: 299000,
      descricao: "Apartamento à venda • 2 quartos · 1 vaga · 74 m² · perto da praça",
    },
    {
      nome: "Casa com jardim",
      preco: "",
      precoValor: 999000,
      descricao: "Casa à venda • 4 quartos · 4 vagas · 320 m² · bairro arborizado",
    },
  ],
  depoimentos: [],
  secoes: {
    hero: {
      texto: "Diga o que você procura e veja na hora.",
      cta: "Ver imóveis",
      ctaSecundaria: "Anunciar meu imóvel",
    },
    imoveis: {
      rotulo: "Imóveis",
      titulo: "O que temos para você",
      cta: "Não achei o que procuro",
      ctaSecundaria: "Quero visitar",
    },
    bairros: {
      rotulo: "Lugares",
      titulo: "Ou comece pelo lugar",
      itens: [
        { titulo: "Rua tranquila", subtitulo: "Sombra e pouco carro" },
        { titulo: "Perto do centro", subtitulo: "Dá para resolver tudo a pé" },
        { titulo: "Perto do comércio", subtitulo: "Mercado, padaria e farmácia" },
        { titulo: "Perto da praça", subtitulo: "Para caminhar no fim do dia" },
        { titulo: "Mais verde", subtitulo: "Vista aberta e ar puro" },
      ],
    },
    como: {
      rotulo: "Como funciona",
      titulo: "Do site até a visita",
      itens: [
        { titulo: "Você escolhe", texto: "Toque no imóvel que gostou. A mensagem já sai escrita." },
        { titulo: "A gente marca", texto: "Dia e hora da visita saem na conversa do WhatsApp." },
        { titulo: "Você decide", texto: "Gostou? A gente explica a proposta e o contrato, sem pressa." },
      ],
    },
    anunciar: {
      rotulo: "Anunciar imóvel",
      titulo: "Tem um imóvel para vender ou alugar?",
      texto: "Conte onde fica e como ele é. A gente responde com o próximo passo.",
      cta: "Anunciar meu imóvel",
    },
    depoimento: { rotulo: "Depoimentos", titulo: "Quem já fechou com a gente" },
    contato: {
      rotulo: "Contato",
      titulo: "Fale com a gente",
      texto: "Pergunte de um imóvel, marque uma visita ou tire uma dúvida.",
      cta: "Chamar no WhatsApp",
      ctaSecundaria: "Todos os direitos reservados.",
    },
  },
  imagensAlt: {
    hero: "Casa de dois andares com gramado na frente",
    "imovel-1": "Casa térrea com piscina, iluminada no começo da noite",
    "imovel-2": "Prédio de tijolos com sacada na esquina",
    "imovel-3": "Studio claro com mesa, sofá e cozinha no mesmo ambiente",
    "imovel-4": "Sala com sofá, piso de madeira e cozinha ao fundo",
    "imovel-5": "Fachada de casa ampla com gramado",
    "bairro-1": "Rua coberta pela copa das árvores",
    "bairro-2": "Travessa de pedestres com piso colorido",
    "bairro-3": "Rua de comércio com calçada larga",
    "bairro-4": "Calçada arborizada ao lado de uma praça",
    "bairro-5": "Varanda de madeira com vista para o verde",
    anunciar: "Mão segurando um molho de chaves ao lado de uma escada",
    "depoimento-1": "",
  },
  imagens: {
    hero: "/demos/imobiliaria/hero.svg",
    "imovel-1": "/demos/imobiliaria/imovel-1.svg",
    "imovel-2": "/demos/imobiliaria/imovel-2.svg",
    "imovel-3": "/demos/imobiliaria/imovel-3.svg",
    "imovel-4": "/demos/imobiliaria/imovel-4.svg",
    "imovel-5": "/demos/imobiliaria/imovel-5.svg",
    "bairro-1": "/demos/imobiliaria/bairro-1.svg",
    "bairro-2": "/demos/imobiliaria/bairro-2.svg",
    "bairro-3": "/demos/imobiliaria/bairro-3.svg",
    "bairro-4": "/demos/imobiliaria/bairro-4.svg",
    "bairro-5": "/demos/imobiliaria/bairro-5.svg",
    anunciar: "/demos/imobiliaria/anunciar.svg",
    "depoimento-1": "/demos/imobiliaria/depoimento-1.svg",
  },
};
