import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { IMOBILIARIA_EXEMPLO } from "./exemplo";
import { IMOBILIARIA_SECOES } from "./secoes";
import { BUSCA, CATALOGO, LADOS, PRECO } from "./themes";

/**
 * As variantes da `imobiliaria-curada`: quatro estruturas de página, não
 * quatro cores. Paleta e fonte moram em ./themes.ts e o desenho em
 * ./desenhos/; aqui ficam a ordem das seções e a cópia própria, por cima do
 * exemplo base.
 *
 * Os imóveis, a quantidade de itens por seção e os slots são os MESMOS em
 * todas, por contrato. A cópia obedece às regras de ./exemplo.ts.
 */
interface Declaracao extends Pick<SkinVariante, "descricao" | "fundo" | "theme"> {
  nome: string;
  ordem: readonly string[];
  slogan?: string;
  textos?: Record<string, Partial<DemoSecao>>;
}

const DECLARACOES: readonly Declaracao[] = [
  {
    theme: BUSCA,
    nome: "Busca — A Pergunta Primeiro",
    descricao:
      "A página abre perguntando: comprar ou alugar, tipo e quartos em botões grandes, e a lista responde logo abaixo. Azul-céu e branco, direta e fácil de usar.",
    fundo: "claro",
    ordem: ["hero", "imoveis", "bairros", "como", "anunciar", "depoimento", "contato"],
  },
  {
    theme: CATALOGO,
    nome: "Catálogo — Um Imóvel por Tela",
    descricao:
      "Cada imóvel ocupa a tela inteira: a foto fica parada de ponta a ponta e a ficha sobe por cima dela, com o preço grande. Vinho e pêssego, escura e calma.",
    fundo: "escuro",
    ordem: ["hero", "imoveis", "anunciar", "bairros", "como", "depoimento", "contato"],
    slogan: "Imóveis para comprar e alugar.",
    textos: {
      hero: {
        texto: "Veja um de cada vez, com foto grande e preço na tela.",
        cta: "Ver os imóveis",
        ctaSecundaria: "Anunciar meu imóvel",
      },
      imoveis: {
        titulo: "Os imóveis, um de cada vez",
        cta: "Quero ver outras opções",
        ctaSecundaria: "Marcar visita",
      },
      bairros: {
        titulo: "Onde você quer morar?",
        itens: [
          { titulo: "Rua tranquila", subtitulo: "Árvore na calçada e silêncio à noite" },
          { titulo: "Perto do centro", subtitulo: "Trabalho e banco a poucos minutos" },
          { titulo: "Perto do comércio", subtitulo: "Tudo na mesma rua" },
          { titulo: "Perto da praça", subtitulo: "Espaço para as crianças e o cachorro" },
          { titulo: "Mais verde", subtitulo: "Quintal, varanda e vista" },
        ],
      },
      como: {
        titulo: "Como a gente trabalha",
        itens: [
          { titulo: "Conversa", texto: "Você diz quanto quer gastar e o que não pode faltar." },
          { titulo: "Visita", texto: "A gente abre a porta no horário que for bom para você." },
          { titulo: "Contrato", texto: "Cada cláusula explicada antes de assinar." },
        ],
      },
      anunciar: {
        titulo: "Seu imóvel pode ser o próximo.",
        texto: "Para vender ou para alugar. Mande uma foto e o endereço pelo WhatsApp.",
        cta: "Quero anunciar",
      },
      contato: {
        titulo: "Vamos conversar",
        texto: "Diga qual imóvel chamou a sua atenção.",
        cta: "Conversar no WhatsApp",
      },
    },
  },
  {
    theme: PRECO,
    nome: "Preço — Do Menor ao Maior",
    descricao:
      "A página é uma tabela: do imóvel mais barato ao mais caro, com o valor ocupando a largura e a foto como célula. Amarelo e preto, letra condensada, impossível não ver o preço.",
    fundo: "claro",
    ordem: ["hero", "imoveis", "como", "anunciar", "bairros", "depoimento", "contato"],
    slogan: "Todo imóvel com o preço na tela.",
    textos: {
      hero: {
        texto: "Venda e aluguel, do menor valor para o maior.",
        cta: "Ver a lista",
        ctaSecundaria: "Anunciar imóvel",
      },
      imoveis: {
        titulo: "Do menor ao maior preço",
        cta: "Procuro outro valor",
        ctaSecundaria: "Agendar visita",
      },
      bairros: {
        titulo: "Escolha o lugar",
        itens: [
          { titulo: "Rua tranquila", subtitulo: "Pouco movimento" },
          { titulo: "Perto do centro", subtitulo: "Banco, loja e serviço" },
          { titulo: "Perto do comércio", subtitulo: "Compra do dia a pé" },
          { titulo: "Perto da praça", subtitulo: "Espaço ao ar livre" },
          { titulo: "Mais verde", subtitulo: "Longe do barulho" },
        ],
      },
      como: {
        titulo: "Sem enrolação",
        itens: [
          { titulo: "Viu o preço", texto: "É o que está na tela. Dúvida sobre taxa ou condomínio, é só perguntar." },
          { titulo: "Marcou a visita", texto: "Pelo WhatsApp, já com o imóvel certo na mensagem." },
          { titulo: "Fez a proposta", texto: "A gente leva ao dono e volta com a resposta." },
        ],
      },
      anunciar: {
        titulo: "Quanto vale o seu imóvel?",
        texto: "Mande o endereço e umas fotos. A gente conversa sobre o preço, para vender ou para alugar.",
        cta: "Quero anunciar o meu",
      },
      contato: {
        titulo: "Fale direto",
        texto: "Pergunte o que quiser sobre qualquer imóvel da lista.",
        cta: "Abrir o WhatsApp",
      },
    },
  },
  {
    theme: LADOS,
    nome: "Lados — Comprar de Cá, Alugar de Lá",
    descricao:
      "A página é partida ao meio de cima a baixo: de um lado os imóveis à venda, do outro os de aluguel, e o nome atravessa a divisa trocando de cor. Verde e branco-verde.",
    fundo: "claro",
    ordem: ["hero", "imoveis", "anunciar", "como", "bairros", "depoimento", "contato"],
    slogan: "Escolha o seu lado.",
    textos: {
      hero: {
        texto: "Casas e apartamentos para comprar ou alugar.",
        cta: "Ver imóveis",
        ctaSecundaria: "Anunciar o meu",
      },
      imoveis: {
        titulo: "Comprar ou alugar",
        cta: "Não achei. Me ajuda?",
        ctaSecundaria: "Visitar",
      },
      bairros: {
        titulo: "Cada lugar é um jeito de morar",
        itens: [
          { titulo: "Rua tranquila", subtitulo: "Para dormir de janela aberta" },
          { titulo: "Perto do centro", subtitulo: "Menos tempo no trânsito" },
          { titulo: "Perto do comércio", subtitulo: "Padaria na esquina" },
          { titulo: "Perto da praça", subtitulo: "Banco, sombra e criança brincando" },
          { titulo: "Mais verde", subtitulo: "Quintal e passarinho" },
        ],
      },
      como: {
        titulo: "O caminho é o mesmo",
        itens: [
          { titulo: "Escolha", texto: "Toque no imóvel e a mensagem já sai com o nome dele." },
          { titulo: "Visite", texto: "A gente combina o dia e vai junto." },
          { titulo: "Feche", texto: "Contrato de compra ou de aluguel, lido com calma." },
        ],
      },
      anunciar: {
        titulo: "Tem um imóvel?",
        texto: "Venda ou alugue com a gente. Comece mandando uma foto.",
        cta: "Quero anunciar",
      },
      contato: {
        titulo: "Fale com a gente",
        texto: "Diga de que lado você está: comprar, alugar ou anunciar.",
        cta: "Chamar no WhatsApp",
      },
    },
  },
];

export const IMOBILIARIA_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...IMOBILIARIA_EXEMPLO,
        ...(d.slogan && { slogan: d.slogan }),
        secoes: Object.fromEntries(
          Object.entries(IMOBILIARIA_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/imobiliaria/${d.theme.id}.jpg`,
    },
    IMOBILIARIA_SECOES,
  ),
);
