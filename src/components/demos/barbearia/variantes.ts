import type { DemoItem, DemoSecao, DemoServico, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { BARBEARIA_EXEMPLO } from "./exemplo";
import { BARBEARIA_SECOES } from "./secoes";
import { CADEIRA, FACHADA, ROLO, TABELA } from "./themes";

/**
 * As variantes da `barbearia-editorial`: quatro casas, não quatro cores.
 * Paleta e fonte moram em ./themes.ts e o desenho em ./desenhos/; aqui ficam
 * a ordem das seções e a cópia própria, por cima do exemplo base (que é o da
 * `cadeira`).
 *
 * Os slots e a quantidade de itens por seção são os MESMOS em todas, por
 * contrato. A cópia obedece às regras de ./exemplo.ts.
 */
interface Declaracao extends Pick<SkinVariante, "descricao" | "fundo" | "theme"> {
  nome: string;
  ordem: readonly string[];
  slogan?: string;
  /** Descrição de cada serviço, na ordem do exemplo. Nome e preço não mudam. */
  servicos?: readonly string[];
  textos?: Record<string, Partial<DemoSecao>>;
}

const itens = (...lista: [titulo: string, texto: string, subtitulo?: string][]): DemoItem[] =>
  lista.map(([titulo, texto, subtitulo]) => ({ titulo, texto, ...(subtitulo && { subtitulo }) }));

const DECLARACOES: readonly Declaracao[] = [
  {
    theme: CADEIRA,
    nome: "Cadeira — Couro e Níquel",
    descricao:
      "A foto da loja abre a página e o nome vem logo abaixo, em letra de níquel entre trilhos. Serviços em faixas de couro sangue de boi. Peso e calma; é o default.",
    fundo: "escuro",
    ordem: ["hero", "servicos", "filosofia", "equipe", "ritual", "agendamentoRapido", "depoimentos", "agendamento", "contato"],
  },
  {
    theme: FACHADA,
    nome: "Fachada — A Loja na Tela Inteira",
    descricao:
      "A foto da loja ocupa a primeira tela inteira, com o nome em letra sólida na parede. Cada seção é uma foto de ponta a ponta com um bloco liso encaixado na borda. Verde-garrafa e branco.",
    fundo: "escuro",
    ordem: ["hero", "agendamentoRapido", "servicos", "ritual", "equipe", "agendamento", "filosofia", "depoimentos", "contato"],
    slogan: "Corte e barba com hora marcada.",
    servicos: [
      "Comprimento combinado antes, nuca e contorno acabados na navalha.",
      "Tudo no mesmo horário, do topo ao queixo.",
      "Toalha, espuma, navalha e hidratação para fechar.",
      "Rosto liso, com a pele preparada antes e acalmada depois.",
      "Limpeza na pinça, respeitando o seu desenho.",
      "Preenche as falhas no tom do seu pelo.",
    ],
    textos: {
      hero: {
        texto: "Escolha o serviço, veja o preço e mande uma mensagem. O horário fica reservado para você.",
        cta: "Agendar horário",
        ctaSecundaria: "Ver preços",
      },
      agendamentoRapido: {
        titulo: "Falta só escolher o dia.",
        texto: "Mande o serviço e o horário que você prefere. A confirmação chega na mesma conversa.",
        cta: "Escolher o dia",
      },
      filosofia: {
        titulo: "O que você pode esperar.",
        itens: itens(
          ["Hora respeitada", "O horário combinado é seu. Ninguém é encaixado por cima."],
          ["Preço antes", "O valor está nesta página, ao lado de cada serviço."],
          ["Tudo limpo", "Lâmina nova a cada atendimento e ferramenta higienizada antes de encostar na pele."],
        ),
      },
      servicos: { titulo: "Serviços e preços.", cta: "Tirar uma dúvida" },
      equipe: {
        titulo: "Cabelo, contorno e barba.",
        cta: "Marcar um atendimento",
        itens: itens(
          ["Cabelo", "Corte pensado para o seu rosto e para crescer sem perder a forma.", "Tesoura"],
          ["Contorno", "Degradê, nuca e laterais sem marca de transição.", "Máquina"],
          ["Barba", "Desenho firme, com cuidado extra em pele sensível.", "Navalha"],
        ),
      },
      ritual: { rotulo: "A casa", texto: "Um tempo só seu. O celular pode esperar.", ctaSecundaria: "Atendimento com hora marcada" },
      depoimentos: { titulo: "Quem já veio." },
      agendamento: {
        titulo: "Marcar leva um minuto.",
        cta: "Agendar horário",
        itens: itens(
          ["Escolha", "Veja a lista e decida o que quer fazer."],
          ["Mande mensagem", "Diga o serviço e o melhor dia para você."],
          ["Venha", "Na hora combinada, é chegar e sentar."],
        ),
      },
      contato: { titulo: "Onde estamos.", ctaSecundaria: "Falar com a gente", cta: "Traçar rota" },
    },
  },
  {
    theme: TABELA,
    nome: "Tabela — Preço em Letra Grande",
    descricao:
      "A página é a tabela de preços da casa: régua grossa, nome e preço na maior letra e as fotos ocupando casas da grade. Três preços já na primeira tela. Branco, preto e azul-claro.",
    fundo: "claro",
    ordem: ["hero", "servicos", "equipe", "agendamentoRapido", "agendamento", "ritual", "filosofia", "depoimentos", "contato"],
    slogan: "Você sabe o preço antes de sentar.",
    servicos: [
      "Medido no pente, com a nuca limpa no fim.",
      "Cabelo e barba no mesmo horário.",
      "Toalha quente, espuma e navalha, sem pressa.",
      "Do começo ao fim na lâmina, até a pele ficar lisa.",
      "Tira o excesso e mantém o seu traço.",
      "Cobre falhas e iguala o tom.",
    ],
    textos: {
      hero: {
        texto: "Corte, barba e acabamento com hora marcada. Escolha na tabela e agende por mensagem.",
        cta: "Agendar agora",
        ctaSecundaria: "Ver a tabela",
      },
      agendamentoRapido: {
        titulo: "Já escolheu?",
        texto: "Mande o nome do serviço e o dia. Em uma conversa está marcado.",
        cta: "Mandar mensagem",
      },
      filosofia: {
        titulo: "Sem surpresa.",
        itens: itens(
          ["No preço", "O valor da tabela é o valor do serviço. Se algo mudar, você sabe antes."],
          ["No horário", "A hora marcada é de uma pessoa só."],
          ["No resultado", "O corte é combinado com você antes da primeira tesourada."],
        ),
      },
      servicos: { titulo: "Tabela da casa.", cta: "Perguntar sobre um serviço" },
      equipe: {
        titulo: "O que fazemos todo dia.",
        cta: "Agendar um atendimento",
        itens: itens(
          ["Corte", "Do social ao comprido, com acabamento que dura.", "Tesoura e pente"],
          ["Degradê", "Transição lisa, conferida dos dois lados.", "Máquina"],
          ["Barba", "Aparada, desenhada ou raspada.", "Toalha e navalha"],
        ),
      },
      ritual: { rotulo: "Nosso padrão", texto: "Corte bom continua bom na outra semana.", ctaSecundaria: "É assim que a gente confere o serviço." },
      depoimentos: { titulo: "O que dizem." },
      agendamento: {
        titulo: "Três passos.",
        cta: "Agendar agora",
        itens: itens(
          ["Escolha", "O serviço na tabela."],
          ["Combine", "Dia e hora por mensagem."],
          ["Venha", "Seu lugar está reservado."],
        ),
      },
      contato: { titulo: "Venha ou chame.", ctaSecundaria: "Chamar agora", cta: "Como chegar" },
    },
  },
  {
    theme: ROLO,
    nome: "Rolo — Ferramenta na Lona",
    descricao:
      "O rolo de lona aberto na bancada, com o nome a estêncil no bolso e as ferramentas saindo por cima. Cada serviço mostra a sua ferramenta. Mostarda e jeans, bem de oficina.",
    fundo: "claro",
    ordem: ["hero", "servicos", "agendamento", "equipe", "agendamentoRapido", "filosofia", "depoimentos", "ritual", "contato"],
    slogan: "Cada ferramenta no seu bolso.",
    servicos: [
      "Tesoura afiada, pente fino e a nuca limpa no fim.",
      "O serviço completo, da franja ao queixo.",
      "Pincel de cerda, espuma densa e toalha quente.",
      "Navalha do começo ao fim. Nada de máquina.",
      "Pinça e mão firme, só onde precisa.",
      "Trincha fina, tom sobre tom.",
    ],
    textos: {
      hero: {
        texto: "Corte, barba e acabamento feitos com a ferramenta certa. Escolha o serviço e marque a hora.",
        cta: "Marcar horário",
        ctaSecundaria: "Ver as ferramentas",
      },
      agendamentoRapido: {
        titulo: "A máquina já está na mão.",
        texto: "Se você só quer aparar, diga o dia. É um horário curto e fácil de encaixar.",
        cta: "Encaixar meu horário",
      },
      filosofia: {
        titulo: "Costurado na etiqueta.",
        itens: itens(
          ["Lavar", "Toda ferramenta é limpa entre um cliente e outro."],
          ["Afiar", "Tesoura cega puxa o fio. As daqui cortam."],
          ["Guardar", "Cada peça volta para o mesmo bolso. O capricho começa aí."],
        ),
      },
      servicos: { titulo: "Para cada serviço, uma ferramenta.", cta: "Marcar um serviço" },
      equipe: {
        titulo: "Quem usa o quê.",
        cta: "Marcar um atendimento",
        itens: itens(
          ["Tesoura e pente", "Corte com forma, que cresce sem perder o desenho.", "Cabelo"],
          ["Máquina e pente guia", "Degradê, nuca e contorno sem marca.", "Acabamento"],
          ["Pincel e navalha", "Barba desenhada, aparada ou raspada.", "Barba"],
        ),
      },
      ritual: { rotulo: "Fim do dia", texto: "Limpa, seca, enrola. Amanhã abre de novo.", ctaSecundaria: "Atendimento com hora marcada" },
      depoimentos: { titulo: "Serviço entregue." },
      agendamento: {
        titulo: "Aperte no furo certo.",
        cta: "Marcar horário",
        itens: itens(
          ["Peça", "Diga o serviço e o dia que serve."],
          ["Feche", "Hora e valor combinados por mensagem."],
          ["Venha", "A bancada está arrumada quando você chega."],
        ),
      },
      contato: { titulo: "A oficina é aqui.", ctaSecundaria: "Falar com a gente", cta: "Traçar rota" },
    },
  },
];

export const BARBEARIA_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...BARBEARIA_EXEMPLO,
        slogan: d.slogan ?? BARBEARIA_EXEMPLO.slogan,
        servicos: BARBEARIA_EXEMPLO.servicos.map(
          (servico, i): DemoServico => ({ ...servico, descricao: d.servicos?.[i] ?? servico.descricao }),
        ),
        secoes: Object.fromEntries(
          Object.entries(BARBEARIA_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: [...d.ordem] },
      thumbnail: `/demos/barbearia/${d.theme.id}.jpg`,
    },
    BARBEARIA_SECOES,
  ),
);
