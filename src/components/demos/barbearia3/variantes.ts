import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { BARBEARIA3_EXEMPLO, servicos } from "./exemplo";
import { BARBEARIA3_SECOES } from "./secoes";
import { COURO, DEGRADE, FOLHINHA, PENTE } from "./themes";

/**
 * As variantes da `barbearia-brasileira`: quatro barbearias, não quatro cores.
 * Paleta e fonte moram em ./themes.ts e o desenho em ./desenhos/; aqui ficam
 * a ordem das seções e a cópia própria, por cima do exemplo base.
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
    theme: COURO,
    nome: "Couro — Tira de Afiar",
    descricao:
      "O nome estampado em pé numa tira de couro preto, na altura da tela, sobre parede rosa de cal. Serviços num pesponto que vai e volta. Clara, firme e quente.",
    fundo: "claro",
    ordem: ["hero", "filosofia", "servicos", "equipe", "depoimentos", "agendamentoRapido", "ritual", "agendamento", "contato"],
  },
  {
    theme: FOLHINHA,
    nome: "Folhinha — Calendário de Parede",
    descricao:
      "O calendário que o comércio dá no fim do ano, com o nome da barbearia impresso. Marca o dia de hoje e a lua, e tocar num dia já pede horário nele. Clara, popular e bem impressa.",
    fundo: "claro",
    ordem: ["hero", "servicos", "filosofia", "agendamentoRapido", "equipe", "depoimentos", "ritual", "agendamento", "contato"],
    slogan: "Toque num dia e peça o horário.",
    descricoes: [
      "Para não chegar em janeiro com cara de novembro.",
      "Toalha quente, espuma e navalha, sem olhar a hora.",
      "Resolve o mês de uma vez.",
      "Do pente alto até a lâmina.",
      "No meio do mês, para o corte durar mais.",
      "Uma data só, com hora só sua.",
    ],
    textos: {
      hero: {
        texto: "Corte e barba com hora marcada. O dia que você tocar vai escrito na mensagem.",
        cta: "Marcar horário",
        ctaSecundaria: "Ver preços",
      },
      agendamentoRapido: {
        titulo: "E de que horas?",
        texto: "Escolha a parte do dia. O resto se acerta na conversa.",
        cta: "Mandar mensagem",
      },
      filosofia: {
        rotulo: "Lua",
        titulo: "Diz o povo que cabelo tem lua certa",
        itens: [
          { titulo: "Nova", texto: "Para mudar tudo: corte curto, desenho novo." },
          { titulo: "Crescente", texto: "Quem quer o cabelo crescendo depressa corta nela." },
          { titulo: "Cheia", texto: "Dizem que dá volume. Boa para acertar as pontas." },
          { titulo: "Minguante", texto: "É a de quem quer o corte durando mais." },
        ],
      },
      servicos: { titulo: "Folha por folha", cta: "Tirar uma dúvida" },
      equipe: {
        titulo: "Cada mês, uma ferramenta",
        itens: [
          { titulo: "Tesoura", subtitulo: "Corte clássico", texto: "Para o cabelo que cai no lugar." },
          { titulo: "Máquina", subtitulo: "Degradê", texto: "Para renovar a cada quinzena." },
          { titulo: "Navalha", subtitulo: "Barba e pezinho", texto: "Para véspera de festa." },
        ],
      },
      ritual: {
        texto: "Cabelo cresce no feriado também.",
        ctaSecundaria: "Pensamento do dia, no verso da folha.",
      },
      depoimentos: { titulo: "Anotado na folhinha" },
      agendamento: {
        titulo: "Marque com um círculo",
        cta: "Marcar horário",
        itens: [
          { titulo: "Escolha o dia", texto: "Toque nele lá em cima, na folha." },
          { titulo: "Acerte a hora", texto: "Por mensagem, do jeito que der para você." },
          { titulo: "Venha", texto: "E traga o cabelo do mês passado." },
        ],
      },
      contato: { titulo: "Guarde este endereço", cta: "Traçar rota", ctaSecundaria: "Mandar mensagem" },
    },
  },
  {
    theme: PENTE,
    nome: "Pente — Osso e Azul",
    descricao:
      "O nome gravado na espinha de um pente de osso que sai da tela, com a barbearia aparecendo entre os dentes. Cada serviço é um dente. Azul, direta e precisa.",
    fundo: "escuro",
    ordem: ["hero", "servicos", "agendamentoRapido", "equipe", "depoimentos", "agendamento", "filosofia", "ritual", "contato"],
    slogan: "Dente largo, dente fino.",
    descricoes: [
      "Medido no pente, acertado na tesoura.",
      "Contorno riscado e volume no lugar.",
      "Cabelo e barba na mesma medida.",
      "Dente a dente, até a lâmina.",
      "Só a linha: nuca, orelha e costeleta.",
      "Tudo pronto para a foto e para a festa.",
    ],
    textos: {
      hero: {
        texto: "Corte se mede antes de cortar. Primeiro o pente, depois a tesoura.",
        cta: "Marcar horário",
        ctaSecundaria: "Ver preços",
      },
      agendamentoRapido: {
        titulo: "Que hora encaixa?",
        texto: "Escolha o período e mande. O horário certo sai na conversa.",
        cta: "Combinar horário",
      },
      filosofia: {
        titulo: "Do grosso ao fino",
        itens: [
          { titulo: "Tirar volume", texto: "O dente largo abre o cabelo e mostra onde sobra." },
          { titulo: "Dar forma", texto: "A tesoura segue o pente, mecha por mecha." },
          { titulo: "Limpar a linha", texto: "O dente fino confere o que o olho deixou passar." },
          { titulo: "Pentear de novo", texto: "Porque é assim que o cabelo vai ser usado." },
        ],
      },
      servicos: { titulo: "Cada dente, um serviço", cta: "Perguntar sobre um serviço" },
      equipe: {
        titulo: "Três ferramentas",
        itens: [
          { titulo: "Tesoura", subtitulo: "Corte", texto: "Camada e caimento." },
          { titulo: "Máquina", subtitulo: "Degradê", texto: "Do zero ao cheio." },
          { titulo: "Navalha", subtitulo: "Barba", texto: "Linha e contorno." },
        ],
      },
      ritual: { texto: "Penteia. Confere. Corta.", ctaSecundaria: "Nessa ordem, sempre." },
      depoimentos: { titulo: "Quem já passou pelo pente" },
      agendamento: {
        titulo: "Como marcar",
        cta: "Marcar horário",
        itens: [
          { titulo: "Escolha", texto: "Um serviço da lista, ou dois." },
          { titulo: "Combine", texto: "O dia e a hora saem na conversa." },
          { titulo: "Venha", texto: "Do jeito que o cabelo estiver." },
        ],
      },
      contato: { titulo: "Onde fica", cta: "Traçar rota", ctaSecundaria: "Chamar no WhatsApp" },
    },
  },
  {
    theme: DEGRADE,
    nome: "Degradê — Do Oito ao Zero",
    descricao:
      "A página é o corte: começa escura no topo e clareia uma passada por seção até a pele. O nome vai sendo aparado, e o cliente escolhe a altura do degradê num desenho. Escura, atual e precisa.",
    fundo: "escuro",
    ordem: ["hero", "agendamentoRapido", "servicos", "equipe", "depoimentos", "filosofia", "ritual", "agendamento", "contato"],
    slogan: "Do oito ao zero, sem degrau.",
    descricoes: [
      "Volume em cima, transição nas laterais.",
      "Contorno reto e volume no lugar.",
      "O degradê desce do cabelo e acaba na barba.",
      "Máquina, lâmina e pele lisa embaixo.",
      "Segura o desenho até o próximo corte.",
      "Tudo alinhado antes da foto.",
    ],
    textos: {
      hero: {
        texto: "Pente alto em cima, máquina baixando, pele na nuca. Desça a página e veja o corte acontecer.",
        cta: "Marcar horário",
        ctaSecundaria: "Escolher o degradê",
      },
      agendamentoRapido: {
        rotulo: "Escolher a altura",
        titulo: "Até onde sobe?",
        texto: "Toque na altura e veja no desenho. Ela vai escrita na mensagem.",
        cta: "Pedir este corte",
        itens: [
          { titulo: "Degradê baixo", texto: "Perto da orelha" },
          { titulo: "Degradê médio", texto: "Na têmpora" },
          { titulo: "Degradê alto", texto: "Quase no topo" },
        ],
      },
      filosofia: {
        titulo: "O corte, de cima para baixo",
        itens: [
          { titulo: "Topo", texto: "Tesoura e pente. É o que emoldura o rosto." },
          { titulo: "Lateral", texto: "Onde a máquina troca de número sem deixar linha." },
          { titulo: "Nuca", texto: "Reta, arredondada ou sumindo na pele." },
          { titulo: "Pezinho", texto: "Navalha no contorno, para fechar." },
        ],
      },
      servicos: { titulo: "Do mais cheio ao mais fino", cta: "Tirar uma dúvida" },
      equipe: {
        titulo: "Três ferramentas, uma transição",
        itens: [
          { titulo: "Tesoura", subtitulo: "Em cima", texto: "Forma e volume." },
          { titulo: "Máquina", subtitulo: "No meio", texto: "Um número de cada vez." },
          { titulo: "Navalha", subtitulo: "Embaixo", texto: "Até a pele." },
        ],
      },
      ritual: { texto: "Se dá para ver onde começa, ainda não acabou.", ctaSecundaria: "É a regra de um degradê." },
      depoimentos: { titulo: "Quem já passou a zero" },
      agendamento: {
        titulo: "Marcar é rápido",
        cta: "Marcar horário",
        itens: [
          { titulo: "Escolha a altura", texto: "Baixo, médio ou alto." },
          { titulo: "Combine a hora", texto: "Dia e horário saem na conversa." },
          { titulo: "Sente", texto: "E incline a cabeça para a frente." },
        ],
      },
      contato: { titulo: "Zerou. É aqui.", cta: "Traçar rota", ctaSecundaria: "Chamar no WhatsApp" },
    },
  },
];

export const BARBEARIA3_VARIANTES: readonly SkinVariante[] = DECLARACOES.map((d) =>
  criarVariante(
    {
      id: d.theme.id,
      nome: d.nome,
      descricao: d.descricao,
      fundo: d.fundo,
      theme: d.theme,
      exemplo: {
        ...BARBEARIA3_EXEMPLO,
        ...(d.slogan && { slogan: d.slogan }),
        ...(d.descricoes && { servicos: servicos(d.descricoes) }),
        secoes: Object.fromEntries(
          Object.entries(BARBEARIA3_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/barbearia3/${d.theme.id}.jpg`,
    },
    BARBEARIA3_SECOES,
  ),
);
