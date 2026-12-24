import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { BARBEARIA2_EXEMPLO, servicos } from "./exemplo";
import { BARBEARIA2_SECOES } from "./secoes";
import { LATERAL, PAREDE, PEDIDO, RISCA } from "./themes";

/**
 * As variantes da `barbearia2-sul`: quatro estruturas de página, não quatro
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
    theme: PAREDE,
    nome: "Parede — Escolha pela Foto",
    descricao:
      "A página é uma parede de fotos encostadas, e cada uma abre um serviço com preço. O nome entra num bloco vermelho entre elas. Clara, direta e cheia de corte.",
    fundo: "claro",
    ordem: ["hero", "galeria", "servicos", "manifesto", "barbeiros", "ritual", "agendamento", "contato"],
  },
  {
    theme: RISCA,
    nome: "Risca — Corte na Diagonal",
    descricao:
      "Uma diagonal só, da abertura ao rodapé, separa foto de informação, e uma risca fina corta cada linha do nome. Laranja, rápida e esportiva.",
    fundo: "claro",
    ordem: ["hero", "servicos", "galeria", "ritual", "barbeiros", "manifesto", "agendamento", "contato"],
    slogan: "Risca, degradê e barba no contorno.",
    descricoes: [
      "Transição limpa, na altura que você pedir.",
      "Curto do lado, alinhado em cima.",
      "Linha reta na navalha.",
      "Uma, duas ou um desenho inteiro.",
      "Os dois na mesma cadeira.",
      "Só tesoura, com textura no topo.",
      "Descolorido, tonalizado e cortado.",
      "Contorno limpo na navalha.",
    ],
    textos: {
      hero: {
        texto: "Corte masculino com hora marcada. Preço na tela, conversa no WhatsApp.",
        cta: "Marcar horário",
        ctaSecundaria: "Ver preços",
      },
      manifesto: { titulo: "Risca reta de ponta a ponta.", texto: "O contorno é conferido nos dois lados antes de você levantar." },
      servicos: { titulo: "Quanto custa" },
      ritual: {
        titulo: "Rápido de marcar",
        itens: [
          { titulo: "Escolhe", texto: "O serviço na lista ou o corte na foto." },
          { titulo: "Manda", texto: "A mensagem já sai escrita." },
          { titulo: "Senta", texto: "Na hora que foi combinada." },
        ],
      },
      galeria: { titulo: "Saiu daqui assim" },
      barbeiros: {
        titulo: "Duas mãos boas",
        itens: [
          { titulo: "Tesoura e barba", subtitulo: "Topo e contorno", texto: "Textura em cima, barba na linha." },
          { titulo: "Degradê e risca", subtitulo: "Máquina e navalha", texto: "Do pente alto até a pele." },
        ],
      },
      agendamento: {
        titulo: "Sua hora é qual?",
        texto: "Mande o dia e o serviço. A resposta vem na conversa.",
        cta: "Chamar agora",
      },
      contato: { titulo: "Cola aqui", cta: "Traçar rota", ctaSecundaria: "Chamar no WhatsApp" },
    },
  },
  {
    theme: LATERAL,
    nome: "Lateral — Foto Parada",
    descricao:
      "A foto fica parada numa coluna na borda da tela e o texto passa ao lado. Letra de revista em verde-garrafa e manteiga. Escura, calma e elegante.",
    fundo: "escuro",
    ordem: ["hero", "manifesto", "servicos", "barbeiros", "galeria", "ritual", "agendamento", "contato"],
    slogan: "Degradê, tesoura e barba, com hora marcada.",
    descricoes: [
      "Baixo, médio ou alto. A gente acerta a altura no espelho.",
      "Lateral curta, topo penteado.",
      "Aparada e contornada na navalha.",
      "Linha fina na navalha, onde você quiser.",
      "Um horário só para os dois.",
      "Comprimento médio, camada e movimento.",
      "Do escuro ao claro, já com o corte.",
      "Desenho natural, só limpando.",
    ],
    textos: {
      hero: {
        texto: "Escolha o serviço, combine a altura do corte e reserve pelo WhatsApp.",
        cta: "Reservar horário",
        ctaSecundaria: "Serviços e preços",
      },
      manifesto: {
        titulo: "É na lateral que o corte aparece.",
        texto: "O topo você penteia em casa. O degradê precisa sair pronto da cadeira.",
      },
      servicos: { titulo: "Serviços" },
      ritual: {
        titulo: "Do pedido ao espelho",
        itens: [
          { titulo: "A referência", texto: "Mande uma foto do corte que você quer." },
          { titulo: "O horário", texto: "Dia e hora ficam acertados na mensagem." },
          { titulo: "O corte", texto: "Conversa primeiro, máquina depois." },
        ],
      },
      galeria: { titulo: "Cortes" },
      barbeiros: {
        titulo: "Quem atende",
        itens: [
          { titulo: "Tesoura e barba", subtitulo: "Forma", texto: "Para cabelo com comprimento e barba cheia." },
          { titulo: "Degradê e risca", subtitulo: "Transição", texto: "Para lateral baixa e linha marcada." },
        ],
      },
      agendamento: {
        titulo: "Reserve o seu horário",
        texto: "Diga o serviço e o dia. O resto a gente combina.",
        cta: "Reservar pelo WhatsApp",
      },
      contato: { titulo: "Venha até aqui", cta: "Traçar rota", ctaSecundaria: "Conversar" },
    },
  },
  {
    theme: PEDIDO,
    nome: "Pedido — Toque e Marque",
    descricao:
      "A página é um pedido de horário aberto: tocar num serviço soma no total, e a mensagem sai pronta com a escolha. Verde-limão, prática e fácil de usar.",
    fundo: "claro",
    ordem: ["hero", "servicos", "ritual", "galeria", "agendamento", "barbeiros", "manifesto", "contato"],
    slogan: "Corte, barba e degradê. Toque no que você quer.",
    descricoes: [
      "Baixo, médio ou alto, do jeito da foto.",
      "Para o dia a dia, fácil de pentear.",
      "Aparar, contornar e pronto.",
      "Traga a ideia ou escolha na hora.",
      "O combo, num horário só.",
      "Para quem deixa crescer.",
      "Descoloração com corte incluído.",
      "Limpeza rápida junto com o corte.",
    ],
    textos: {
      hero: { texto: "O pedido vai pronto para o WhatsApp.", cta: "Marcar horário", ctaSecundaria: "Ver todos os serviços" },
      manifesto: {
        titulo: "Sem ligação e sem vai e volta.",
        texto: "Você marca o serviço aqui e a mensagem já chega completa do outro lado.",
      },
      servicos: { titulo: "Monte o seu horário" },
      ritual: {
        titulo: "Três toques",
        itens: [
          { titulo: "Marque o serviço", texto: "Um só ou vários. O total aparece embaixo." },
          { titulo: "Mande o pedido", texto: "A mensagem abre pronta no WhatsApp." },
          { titulo: "Combine a hora", texto: "Você diz quando pode e o horário fica fechado." },
        ],
      },
      galeria: { titulo: "Quero igual a este" },
      barbeiros: {
        titulo: "Com quem você corta",
        itens: [
          { titulo: "Tesoura e barba", subtitulo: "Topo e contorno", texto: "Corte com textura e barba desenhada." },
          { titulo: "Degradê e risca", subtitulo: "Máquina e navalha", texto: "Lateral limpa e linha certa." },
        ],
      },
      agendamento: {
        titulo: "Pronto para marcar?",
        texto: "O que você tocou vai escrito na mensagem.",
        cta: "Mandar pedido",
      },
      contato: { titulo: "Endereço e contato", cta: "Traçar rota", ctaSecundaria: "Chamar no WhatsApp" },
    },
  },
];

export const BARBEARIA2_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...BARBEARIA2_EXEMPLO,
        ...(d.slogan && { slogan: d.slogan }),
        ...(d.descricoes && { servicos: servicos(d.descricoes) }),
        secoes: Object.fromEntries(
          Object.entries(BARBEARIA2_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/barbearia2/${d.theme.id}.jpg`,
    },
    BARBEARIA2_SECOES,
  ),
);
