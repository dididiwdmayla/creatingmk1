import type { DemoItem, DemoSecao, DemoServico, SkinVariante } from "@/lib/demos/types";
import { criarVariante } from "@/lib/demos/variantes";

import { BARBEARIA_EXEMPLO } from "./exemplo";
import { BARBEARIA_SECOES } from "./secoes";
import { CADEIRA, ESPELHO, ESPUMA, ROLO } from "./themes";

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
      "A cadeira de ferro da barbearia: couro sangue de boi em capitonê e o nome da casa fundido no apoio de pé. Serviços nos gomos do estofado. Peso e calma; é o default.",
    fundo: "escuro",
    ordem: ["hero", "servicos", "filosofia", "equipe", "ritual", "agendamentoRapido", "depoimentos", "agendamento", "contato"],
  },
  {
    theme: ESPELHO,
    nome: "Espelho — Nome no Vapor",
    descricao:
      "O espelho embaçado pela toalha quente, com o nome escrito com o dedo e a loja nítida dentro da letra. Azul-petróleo e cobre. Íntimo, para quem vende a pausa.",
    fundo: "escuro",
    ordem: ["hero", "agendamentoRapido", "servicos", "equipe", "ritual", "filosofia", "agendamento", "depoimentos", "contato"],
    slogan: "Água quente, porta encostada.",
    servicos: [
      "Conversa curta na frente do espelho e tesoura até o fim.",
      "Cabelo e barba no mesmo horário, na mesma conversa.",
      "Vapor para abrir o poro, espuma morna e lâmina sem pressa.",
      "Pele lisa, toalha fria no final para acalmar.",
      "Limpa o excesso e respeita o seu traço.",
      "Tom próximo ao do fio, aplicado só onde falta.",
    ],
    textos: {
      hero: {
        texto: "Barba na toalha quente, corte na tesoura e um horário inteiro para você.",
        cta: "Marcar meu horário",
        ctaSecundaria: "O que fazemos",
      },
      agendamentoRapido: {
        titulo: "Veio direto ao ponto?",
        texto: "Um recado basta: o serviço, o dia e a hora que ficam bons.",
        cta: "Mandar um recado",
      },
      filosofia: {
        titulo: "Três jeitos de olhar.",
        itens: itens(
          ["De frente", "O que você vê todo dia. É por aqui que se combina o corte."],
          ["De lado", "Onde a barba encontra o cabelo. A linha é acertada dos dois lados."],
          ["De costas", "O que os outros veem. Você confere a nuca antes de levantar."],
        ),
      },
      servicos: { titulo: "Na prateleira de hoje.", cta: "Perguntar por um horário" },
      equipe: {
        titulo: "Do outro lado do espelho.",
        cta: "Combinar um atendimento",
        itens: itens(
          ["Tesoura", "Corte construído mecha a mecha, para durar bonito.", "Cortes médios e clássicos"],
          ["Degradê", "Sombra que sobe sem marca, da nuca à têmpora.", "Máquina e acabamento"],
          ["Navalha", "Barba desenhada com a pele já aquecida pela toalha.", "Barba e contorno"],
        ),
      },
      ritual: { rotulo: "O vapor", texto: "Primeiro o vidro embaça. Depois você se reconhece.", ctaSecundaria: "Toalha quente antes da navalha" },
      depoimentos: { titulo: "O que ficou no espelho." },
      agendamento: {
        titulo: "Abra a torneira certa.",
        cta: "Marcar meu horário",
        itens: itens(
          ["Chame", "Conte o que quer fazer e quando pode vir."],
          ["Acerte", "Serviço, valor e hora confirmados por mensagem."],
          ["Relaxe", "A toalha já está quente quando você senta."],
        ),
      },
      contato: { titulo: "Agora dá para ver bem.", ctaSecundaria: "Mandar um recado", cta: "Ver o caminho" },
    },
  },
  {
    theme: ESPUMA,
    nome: "Espuma — A Passada da Navalha",
    descricao:
      "A página nasce coberta de espuma e cada passada de navalha abre uma faixa verde e limpa com o nome dentro. Branco e mentolado, com a navalha vermelha. Fresco e muito visível.",
    fundo: "claro",
    ordem: ["hero", "ritual", "servicos", "agendamento", "equipe", "filosofia", "agendamentoRapido", "depoimentos", "contato"],
    slogan: "Uma passada de cada vez.",
    servicos: [
      "Medido no pente e solto na mão.",
      "Cara nova de uma vez só: cabelo, barba e contorno.",
      "Toalha, pincel, navalha. Nessa ordem.",
      "Da costeleta ao queixo, sem deixar rastro.",
      "Linha limpa e mais nada.",
      "Preenche a falha e some no fio.",
    ],
    textos: {
      hero: {
        texto: "Barba feita na navalha e corte na tesoura, com hora marcada e preço à vista.",
        cta: "Agendar agora",
        ctaSecundaria: "Ver preços",
      },
      agendamentoRapido: {
        titulo: "Dá para resolver agora.",
        texto: "Mande o serviço e o horário que você prefere. A confirmação vem na conversa.",
        cta: "Pedir um horário",
      },
      filosofia: {
        titulo: "Espuma boa não tem pressa.",
        itens: itens(
          ["Batida na hora", "Pincel, água morna e sabão até a espuma ficar de pé."],
          ["A favor do pelo", "A primeira passada respeita a pele. A segunda, só se ela pedir."],
          ["Lâmina nova", "Aberta na sua frente e descartada no fim."],
        ),
      },
      servicos: { titulo: "Escolha a sua passada.", cta: "Agendar um serviço" },
      equipe: {
        titulo: "Mão leve, linha firme.",
        cta: "Agendar um atendimento",
        itens: itens(
          ["Quem corta", "Tesoura e pente, com conferência a seco no final.", "Cabelo"],
          ["Quem apara", "Máquina na nuca e na lateral, sem degrau.", "Contorno e degradê"],
          ["Quem raspa", "Navalha em ângulo baixo, pele sempre esticada.", "Barba"],
        ),
      },
      ritual: { rotulo: "A navalha", texto: "Cobre tudo de branco. Tira só o que não é você.", ctaSecundaria: "Barba na navalha, do jeito demorado" },
      depoimentos: { titulo: "De cara limpa." },
      agendamento: {
        titulo: "Rápido de marcar.",
        cta: "Agendar agora",
        itens: itens(
          ["Mande", "O serviço que quer e o melhor horário."],
          ["Confirme", "Dia e valor fechados na mesma conversa."],
          ["Chegue", "É sentar, cobrir de espuma e fechar os olhos."],
        ),
      },
      contato: { titulo: "Pronto. Pode passar a mão.", ctaSecundaria: "Chamar agora", cta: "Como chegar" },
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
