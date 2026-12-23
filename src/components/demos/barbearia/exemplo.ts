import type { DemoData } from "@/lib/demos/types";

/**
 * DemoData de exemplo da skin de barbearia: a base que a ficha do lead
 * pré-preenche e sobrescreve.
 *
 * Regras da cópia: nada que o lead não disse (sem anos de casa, sem nome de
 * profissional, sem avaliação, sem brinde). A equipe aparece por
 * especialidade, então serve a quem trabalha sozinho e a casa cheia. Toda
 * frase precisa fazer sentido também sem botão, quando não há WhatsApp nem
 * telefone. `depoimentos` nasce vazio e a seção só existe quando o operador
 * cadastra um real.
 */
export const BARBEARIA_EXEMPLO: DemoData = {
  nome: "Barbearia Ofício",
  slogan: "Sente, recline e deixe com a gente.",
  servicos: [
    {
      nome: "Corte na tesoura",
      preco: "",
      precoValor: 99,
      descricao: "Desenhado no comprimento que você usa, com o pescoço acabado na navalha.",
    },
    {
      nome: "Corte e barba",
      preco: "",
      precoValor: 199,
      descricao: "Os dois no mesmo horário, para um terminar onde o outro começa.",
    },
    {
      nome: "Barba na toalha quente",
      preco: "",
      precoValor: 99,
      descricao: "Toalha, espuma batida no pincel, navalha e hidratação no fim.",
    },
    {
      nome: "Barba raspada na navalha",
      preco: "",
      precoValor: 99,
      descricao: "Rosto limpo, a favor do pelo primeiro, contra só se a pele deixar.",
    },
    {
      nome: "Sobrancelha",
      preco: "",
      precoValor: 99,
      descricao: "Só o que sobra. O desenho continua sendo o seu.",
    },
    {
      nome: "Pigmentação de barba",
      preco: "",
      precoValor: 199,
      descricao: "Cobre falhas e acerta o tom, sem parecer pintado.",
    },
  ],
  depoimentos: [],
  secoes: {
    hero: {
      texto: "Corte, barba e navalha com hora marcada. Você escolhe o serviço, a cadeira fica reservada.",
      cta: "Reservar horário",
      ctaSecundaria: "Ver serviços",
    },
    agendamentoRapido: {
      rotulo: "Agendar",
      titulo: "Já sabe o que quer? Então é rápido.",
      texto: "Diga o serviço e o melhor dia. O resto se combina na mesma conversa.",
      cta: "Escolher meu horário",
    },
    filosofia: {
      rotulo: "Como trabalhamos",
      titulo: "O que não sai do lugar.",
      itens: [
        {
          titulo: "Mão",
          texto: "O corte é decidido com você antes da primeira tesourada: rosto, rotina e quanto tempo você quer gastar no espelho.",
        },
        {
          titulo: "Fio",
          texto: "Lâmina nova a cada atendimento e ferramenta limpa antes de encostar na pele.",
        },
        {
          titulo: "Tempo",
          texto: "O horário é de uma pessoa só. Ninguém corta com um olho na fila.",
        },
      ],
    },
    servicos: {
      rotulo: "Serviços",
      titulo: "O que se faz nesta cadeira.",
      cta: "Agendar um serviço",
    },
    equipe: {
      rotulo: "Quem atende",
      titulo: "Cada parte pede uma mão.",
      cta: "Marcar um atendimento",
      itens: [
        {
          titulo: "Corte na tesoura",
          subtitulo: "Clássicos, médios e longos",
          texto: "Volume tirado aos poucos, para o cabelo cair bem também na semana seguinte.",
        },
        {
          titulo: "Máquina e degradê",
          subtitulo: "Transição e contorno",
          texto: "Passagem lisa de um pente ao outro, conferida na luz.",
        },
        {
          titulo: "Barba e navalha",
          subtitulo: "Desenho, raspagem e pele",
          texto: "Linha firme no rosto e cuidado com pele que irrita fácil.",
        },
      ],
    },
    ritual: {
      rotulo: "A pausa",
      texto: "O encosto desce, a toalha esquenta. O resto do dia espera lá fora.",
      ctaSecundaria: "Atendimento com hora marcada",
    },
    depoimentos: {
      rotulo: "Depoimentos",
      titulo: "Quem já sentou aqui.",
    },
    agendamento: {
      rotulo: "Como funciona",
      titulo: "Do recado à cadeira.",
      cta: "Reservar horário",
      itens: [
        { titulo: "Escolha", texto: "Corte, barba ou os dois. Se tiver dúvida, descreva o que quer mudar." },
        { titulo: "Combine", texto: "Dia, hora e valor ficam acertados antes de você sair de casa." },
        { titulo: "Sente", texto: "Na hora marcada, a cadeira está livre e ajustada para você." },
      ],
    },
    contato: {
      rotulo: "Contato",
      titulo: "A cadeira fica aqui.",
      cta: "Traçar rota",
      ctaSecundaria: "Falar com a gente",
      texto: "Todos os direitos reservados.",
    },
  },
  imagensAlt: {
    hero: "Ambiente da barbearia",
    "agendamento-rapido": "Máquina fazendo o acabamento da nuca",
    servicos: "Tesoura e navalha sobre a bancada",
    "equipe-1": "Profissional ajeitando a capa antes do corte",
    "equipe-2": "Profissional cortando o cabelo de um cliente",
    "equipe-3": "Mãos de luva com o pente e a barba do cliente",
    mapa: "Mapa de localização",
  },
  imagens: {
    hero: "/demos/barbearia/hero.svg",
    "agendamento-rapido": "/demos/barbearia/agendamento-rapido.svg",
    servicos: "/demos/barbearia/servicos.svg",
    "equipe-1": "/demos/barbearia/equipe-1.svg",
    "equipe-2": "/demos/barbearia/equipe-2.svg",
    "equipe-3": "/demos/barbearia/equipe-3.svg",
    mapa: "/demos/barbearia/mapa.svg",
  },
};
