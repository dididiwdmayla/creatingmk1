import type { DemoSecao, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { BARBEARIA_EXEMPLO, servicos } from "./exemplo";
import { BARBEARIA_SECOES } from "./secoes";
import { COURO, FRASCO, PENTE, VAPOR } from "./themes";

/**
 * As variantes da `barbearia-editorial`: quatro barbearias, não quatro cores.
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
      "O nome marcado a fogo na tira de couro, de baixo para cima, na altura da tela. Serviços num trilho que vai e volta. Escura, quente e firme.",
    fundo: "escuro",
    ordem: ["hero", "filosofia", "servicos", "equipe", "depoimentos", "agendamentoRapido", "ritual", "agendamento", "contato"],
  },
  {
    theme: VAPOR,
    nome: "Vapor — Espelho Embaçado",
    descricao:
      "O nome escrito com o dedo no espelho embaçado, com a barbearia aparecendo dentro das letras. Serviços escritos no vapor, preço numa digital. Clara e silenciosa.",
    fundo: "claro",
    ordem: ["hero", "agendamentoRapido", "servicos", "ritual", "equipe", "depoimentos", "filosofia", "agendamento", "contato"],
    slogan: "Toalha quente, espelho embaçado.",
    descricoes: [
      "Do comprido ao raspado, com o caimento conferido a seco.",
      "O calor abre o pelo, a espuma segura, a lâmina passa leve.",
      "Um depois do outro, com a toalha quente no meio.",
      "Nuca e contorno limpos, em poucos minutos.",
      "Cor aplicada fio a fio, onde a barba falha.",
      "Um horário só para se arrumar antes do sim.",
    ],
    textos: {
      hero: {
        texto: "Encoste a cabeça. O barulho da rua fica do lado de fora do vidro.",
        cta: "Reservar horário",
      },
      agendamentoRapido: {
        titulo: "Passe a mão e escolha o dia",
        texto: "Uma mensagem basta. Diga o serviço e quando pode vir.",
        cta: "Mandar mensagem",
      },
      filosofia: {
        titulo: "O que o calor faz",
        itens: [
          { titulo: "Amacia", texto: "A toalha quente deixa o pelo macio e a pele pronta para a lâmina." },
          { titulo: "Acalma", texto: "Uns minutos de olho fechado antes de qualquer conversa." },
          { titulo: "Revela", texto: "Quando o espelho limpa, o corte já está no lugar." },
        ],
      },
      servicos: { titulo: "Escrito no espelho", cta: "Tirar uma dúvida" },
      equipe: {
        titulo: "Para ver de perto",
        itens: [
          { titulo: "Na capa", subtitulo: "Corte com tesoura", texto: "Seu cabelo, lido antes do primeiro corte." },
          { titulo: "Na nuca", subtitulo: "Máquina e degradê", texto: "A parte que você só vê com dois espelhos." },
          { titulo: "No rosto", subtitulo: "Barba com navalha", texto: "Pele quente, espuma e mão leve." },
        ],
      },
      ritual: {
        texto: "Feche os olhos. Quando abrir, já é outro rosto.",
        ctaSecundaria: "Toalha, espuma, lâmina, água fria.",
      },
      depoimentos: { titulo: "Recados no espelho" },
      agendamento: {
        titulo: "Do recado à toalha quente",
        cta: "Reservar horário",
        itens: [
          { titulo: "Escreva", texto: "Conte o que você quer fazer." },
          { titulo: "Combine", texto: "Acerte o dia e a hora na conversa." },
          { titulo: "Encoste", texto: "A toalha já vai estar quente." },
        ],
      },
      contato: { titulo: "Quando o vapor baixa, é aqui", cta: "Abrir o mapa", ctaSecundaria: "Escrever agora" },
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
      "Só a linha: nuca, orelha e costeleta.",
      "Falha preenchida no tom do pelo.",
      "Tudo pronto para a foto e para a festa.",
    ],
    textos: {
      hero: {
        texto: "Corte se mede antes de cortar. Primeiro o pente, depois a tesoura.",
        cta: "Marcar horário",
        ctaSecundaria: "Ver preços",
      },
      agendamentoRapido: {
        titulo: "Escolha o dente. O resto é com a gente.",
        texto: "Mande o serviço e o dia que serve para você.",
        cta: "Combinar horário",
      },
      filosofia: {
        titulo: "Do grosso ao fino",
        itens: [
          { titulo: "Tirar volume", texto: "O dente largo abre o cabelo e mostra onde sobra." },
          { titulo: "Dar forma", texto: "A tesoura segue o pente, mecha por mecha." },
          { titulo: "Limpar a linha", texto: "O dente fino confere o que o olho deixou passar." },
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
    theme: FRASCO,
    nome: "Frasco — Loção na Prateleira",
    descricao:
      "O nome no rótulo de um frasco de loção que ocupa a tela. Serviços em seis frascos diferentes na prateleira. Clara, verde e perfumada.",
    fundo: "claro",
    ordem: ["hero", "servicos", "filosofia", "equipe", "depoimentos", "ritual", "agendamento", "agendamentoRapido", "contato"],
    slogan: "Uso externo: rosto, nuca e autoestima.",
    descricoes: [
      "Fórmula da casa: tesoura, pente e olho.",
      "Espuma, lâmina e loção para fechar.",
      "Os dois frascos de uma vez.",
      "Dose curta para segurar o corte.",
      "Cor na medida, só onde falta.",
      "Frasco cheio, para um dia só.",
    ],
    textos: {
      hero: {
        texto: "Corte, barba e o cheiro de loção que fica na gola da camisa.",
        cta: "Marcar horário",
        ctaSecundaria: "Ver a prateleira",
      },
      agendamentoRapido: {
        titulo: "Leve o seu",
        texto: "Diga qual frasco e para quando. A gente combina por mensagem.",
        cta: "Pedir um horário",
      },
      filosofia: {
        titulo: "Composição",
        itens: [
          { titulo: "Tempo", texto: "O bastante para olhar, cortar e conferir." },
          { titulo: "Mão", texto: "Firme na lâmina, leve na pele." },
          { titulo: "Loção", texto: "A última coisa que se passa, a primeira que se nota." },
        ],
      },
      servicos: { titulo: "Na prateleira", cta: "Tirar uma dúvida" },
      equipe: {
        titulo: "Quem faz a mistura",
        itens: [
          { titulo: "Tesoura", subtitulo: "Corte clássico", texto: "Para quem quer caimento." },
          { titulo: "Máquina", subtitulo: "Degradê", texto: "Para quem quer contraste." },
          { titulo: "Navalha", subtitulo: "Barba e contorno", texto: "Para quem quer pele lisa." },
        ],
      },
      ritual: {
        texto: "Duas gotas na palma. Esfregue. Respire.",
        ctaSecundaria: "É assim que o corte termina.",
      },
      depoimentos: { titulo: "Quem já usou" },
      agendamento: {
        titulo: "Modo de usar",
        cta: "Marcar horário",
        itens: [
          { titulo: "Escolha o frasco", texto: "Corte, barba ou os dois." },
          { titulo: "Combine a dose", texto: "Dia e hora, por mensagem." },
          { titulo: "Aplique na cadeira", texto: "Sente e deixe agir." },
        ],
      },
      contato: { titulo: "Onde encontrar", cta: "Traçar rota", ctaSecundaria: "Mandar mensagem" },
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
        ...(d.slogan && { slogan: d.slogan }),
        ...(d.descricoes && { servicos: servicos(d.descricoes) }),
        secoes: Object.fromEntries(
          Object.entries(BARBEARIA_EXEMPLO.secoes).map(([id, secao]) => [id, { ...secao, ...d.textos?.[id] }]),
        ),
      },
      arranjo: { ordem: d.ordem },
      thumbnail: `/demos/barbearia/${d.theme.id}.jpg`,
    },
    BARBEARIA_SECOES,
  ),
);
