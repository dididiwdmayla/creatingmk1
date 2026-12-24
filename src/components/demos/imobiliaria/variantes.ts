import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { IMOBILIARIA_EXEMPLO } from "./exemplo";
import { IMOBILIARIA_SECOES } from "./secoes";
import { BUSCA, CATALOGO } from "./themes";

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
        ctaSecundaria: "Tenho um imóvel para anunciar",
      },
      imoveis: {
        titulo: "Um de cada vez",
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
