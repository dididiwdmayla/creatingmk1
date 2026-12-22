import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { ADVOCACIA_EXEMPLO } from "./exemplo";
import { ADVOCACIA_SECOES } from "./secoes";
import { ACERVO, BECA, CARTORIO, GABINETE } from "./themes";

/**
 * As quatro variantes da `advocacia-acervo` — quatro ESCRITÓRIOS, não quatro
 * cores. Paleta, fonte e composição moram em ./themes.ts; aqui ficam a ordem
 * das seções e a cópia própria, gravada por cima do exemplo base.
 *
 * A quantidade de itens por seção é a MESMA nas quatro: a IA valida a
 * sugestão contra o exemplo da variante padrão. E todo texto obedece às três
 * regras de ./exemplo.ts (um ou vários, nada que identifique, Provimento 205).
 */
interface Declaracao extends Pick<SkinVariante, "descricao" | "fundo" | "theme"> {
  nome: string;
  ordem: readonly string[];
  slogan?: string;
  textos?: Record<string, Partial<DemoSecao>>;
}

const DECLARACOES: readonly Declaracao[] = [
  {
    theme: ACERVO,
    nome: "Acervo — Biblioteca e Papel",
    descricao:
      "Papel, gravura e verde de biblioteca. Áreas em grade de fios, linha do tempo com lacres e faixa escura de artigos. Conversão fiel do material bruto; é o default.",
    fundo: "claro",
    ordem: ["hero", "areas", "escritorio", "metodo", "artigos", "duvidas", "contato"],
  },
  {
    theme: GABINETE,
    nome: "Gabinete — Tradicional",
    descricao:
      "Gravura clara sobre verde-garrafa, tudo no eixo e fio duplo de moldura. Para quem quer parecer casa antiga: primeiro o escritório, depois as áreas em índice.",
    fundo: "escuro",
    ordem: ["hero", "escritorio", "areas", "metodo", "artigos", "duvidas", "contato"],
    slogan: "Estudo, sigilo e discrição.",
    textos: {
      hero: { texto: "Atendimento a pessoas, famílias e empresas, com estudo prévio de cada caso e sigilo do primeiro contato ao encerramento." },
      escritorio: {
        rotulo: "O gabinete",
        titulo: "O direito tratado com tempo, estudo e discrição.",
        texto:
          "Cada caso começa pela leitura: documentos, contratos, decisões anteriores. Só depois dela conversamos sobre caminhos, porque orientar exige conhecer o assunto por inteiro.\n\nPreferimos a palavra simples ao jargão. O cliente recebe por escrito o que foi combinado, acompanha as etapas do processo e sabe com quem falar quando surge uma dúvida.\n\nO que nos é confiado permanece em sigilo. É um dever da profissão e também a forma como escolhemos trabalhar.",
      },
      areas: { rotulo: "Índice de matérias", titulo: "Matérias em que atuamos." },
      metodo: { titulo: "Do primeiro relato ao encerramento, em seis atos." },
      artigos: { rotulo: "Da estante", titulo: "Leituras para entender antes de decidir." },
      duvidas: { titulo: "O que costumam nos perguntar." },
      contato: { titulo: "A porta do gabinete está aberta", cta: "Marcar uma conversa" },
    },
  },
  {
    theme: BECA,
    nome: "Beca — Assinatura",
    descricao:
      "Vinho de toga e o nome em corpo gigante: a página de quem assina com o próprio nome. Abre com uma carta, numera o método em algarismos enormes e quase não usa gravura.",
    fundo: "escuro",
    ordem: ["hero", "escritorio", "metodo", "areas", "artigos", "duvidas", "contato"],
    slogan: "Uma conversa clara antes de qualquer decisão.",
    textos: {
      hero: { texto: "O responsável que ouve o seu relato é o mesmo que estuda e acompanha o caso.", cta: "Conversar sobre o caso" },
      escritorio: {
        rotulo: "Carta de apresentação",
        titulo: "A quem nos procura,",
        texto:
          "Quase ninguém chega a um escritório de advocacia em um dia bom. Há um contrato que não foi cumprido, uma demissão mal explicada, uma família que precisa se reorganizar. Sabemos disso, e por isso começamos ouvindo.\n\nDepois de ouvir, estudamos. Explicamos o que a lei prevê, o que pode ser feito e o que não depende de nós. Se o caminho não for um processo, dizemos também.\n\nA decisão é sempre de quem nos procura. O nosso trabalho é que ela seja tomada com clareza.",
        itens: [
          { titulo: "Do relato ao encerramento", subtitulo: "Responsável pelo caso", texto: "O mesmo responsável conduz o caso em todas as etapas e responde às dúvidas do cliente." },
          { titulo: "Presencial ou por vídeo", subtitulo: "Atendimento", texto: "Com hora marcada, em ambiente reservado e com o mesmo sigilo nos dois formatos." },
        ],
      },
      metodo: { rotulo: "O método", titulo: "Seis passos, nenhum no escuro." },
      areas: { rotulo: "Atuação", titulo: "Assuntos que acompanhamos." },
      artigos: { rotulo: "Escritos", titulo: "Para ler antes da conversa." },
      duvidas: { rotulo: "Perguntas", titulo: "Perguntas que valem a pena fazer." },
      contato: { titulo: "Conte o que aconteceu.", cta: "Começar a conversa" },
    },
  },
  {
    theme: CARTORIO,
    nome: "Cartório — Direto e Organizado",
    descricao:
      "Ficha, tabela e carimbo: tudo à vista e sem cerimônia. Dados na abertura, áreas em tabela densa, método em colunas e tarja de contato. Para quem resolve do celular.",
    fundo: "claro",
    ordem: ["hero", "areas", "escritorio", "metodo", "duvidas", "artigos", "contato"],
    slogan: "Informação organizada, do primeiro documento ao último.",
    textos: {
      hero: { texto: "Consultas, contratos e processos com etapas definidas e documentos em ordem.", cta: "Agendar consulta" },
      areas: { rotulo: "Áreas", titulo: "O que atendemos" },
      escritorio: {
        rotulo: "Escritório",
        titulo: "Como o atendimento é organizado",
        texto:
          "Linguagem clara. Cada etapa é explicada antes de começar, por escrito e sem jargão.\n\nInformação em dia. O cliente é avisado a cada movimentação relevante, sem precisar pedir.\n\nSigilo. Documentos e relatos ficam restritos ao escritório, do primeiro contato ao encerramento.",
      },
      metodo: {
        rotulo: "Etapas",
        titulo: "Seis etapas, na ordem",
        texto: "O prazo de cada processo é definido pelo Judiciário. A ordem do trabalho é esta.",
        itens: [
          { titulo: "Consulta inicial", texto: "Relato do caso e lista dos documentos necessários." },
          { titulo: "Análise de viabilidade", texto: "Estudo dos documentos, da lei e do entendimento dos tribunais." },
          { titulo: "Definição de estratégia", texto: "Acordo, via extrajudicial ou ação. A decisão é do cliente." },
          { titulo: "Protocolo", texto: "Peça redigida, provas reunidas e número do processo entregue." },
          { titulo: "Acompanhamento", texto: "Aviso a cada movimentação relevante e preparo das audiências." },
          { titulo: "Conclusão", texto: "Relatório por escrito do que foi decidido e devolução dos originais." },
        ],
      },
      duvidas: { titulo: "Perguntas frequentes" },
      artigos: { rotulo: "Informativos", titulo: "Informativos por assunto" },
      contato: { titulo: "Contato", texto: "Envie o assunto e o melhor horário para o retorno.", cta: "Enviar mensagem" },
    },
  },
];

export const ADVOCACIA_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...ADVOCACIA_EXEMPLO,
        ...(d.slogan && { slogan: d.slogan }),
        secoes: Object.fromEntries(
          Object.entries(ADVOCACIA_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/advocacia/${d.theme.id}.jpg`,
    },
    ADVOCACIA_SECOES,
  ),
);
