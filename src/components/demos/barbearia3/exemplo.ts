import type { DemoData, DemoServico } from "@/lib/demos/types";

/**
 * Conteúdo de exemplo da `barbearia-brasileira` (base = variante `couro`).
 *
 * Regras de cópia, valem aqui e em ./variantes.ts:
 *
 * 1. **Nada que o lead não disse**: sem nome de pessoa, ano de casa, prêmio,
 *    café, estacionamento, promessa de prazo ou de resultado.
 * 2. **Serve para um barbeiro sozinho e para uma casa com equipe.** A seção
 *    `equipe` fala das ferramentas, não de gente.
 * 3. **Nenhum depoimento de exemplo.** A lista nasce vazia e a seção só
 *    aparece quando o operador cadastra um real.
 * 4. Preços na escada 99/199/499/999; são ponto de partida para o operador.
 * 5. Os três itens de `agendamentoRapido` são opções tocáveis: o título da
 *    escolhida vai escrito na mensagem do WhatsApp.
 */
const CATALOGO: readonly (readonly [nome: string, precoValor: number])[] = [
  ["Corte", 99],
  ["Barba", 99],
  ["Corte e barba", 199],
  ["Degradê navalhado", 199],
  ["Pezinho", 99],
  ["Dia do noivo", 499],
];

/** O mesmo catálogo nas quatro variantes; a descrição é a voz de cada uma. */
export function servicos(descricoes: readonly string[]): DemoServico[] {
  return CATALOGO.map(([nome, precoValor], i) => ({ nome, preco: "", precoValor, descricao: descricoes[i] }));
}

export const PERIODOS = [
  { titulo: "De manhã", texto: "Antes do almoço" },
  { titulo: "À tarde", texto: "Depois do almoço" },
  { titulo: "No fim do dia", texto: "Na volta do trabalho" },
];

export const BARBEARIA3_EXEMPLO: DemoData = {
  nome: "Barbearia Norte",
  slogan: "O fio se faz com calma.",
  servicos: servicos([
    "Tesoura, máquina ou as duas. A nuca fecha na navalha.",
    "Toalha quente, espuma no pincel e lâmina nos dois sentidos.",
    "Os dois na mesma sentada, sem pressa de levantar.",
    "Da máquina à lâmina, até a pele.",
    "Nuca, orelha e costeleta entre um corte e outro.",
    "Corte, barba e pele prontos antes da cerimônia.",
  ]),
  depoimentos: [],
  secoes: {
    hero: {
      texto: "Corte e barba feitos à mão, com a lâmina assentada antes de cada rosto.",
      cta: "Marcar horário",
      ctaSecundaria: "Ver serviços",
    },
    agendamentoRapido: {
      rotulo: "Agendar",
      titulo: "Qual hora é boa?",
      texto: "Escolha o período. O horário certo sai na conversa.",
      cta: "Combinar agora",
      itens: PERIODOS,
    },
    filosofia: {
      rotulo: "A casa",
      titulo: "O que não muda de um corte para o outro",
      itens: [
        { titulo: "Olhar antes", texto: "O redemoinho, a linha do cabelo e o formato do rosto decidem por onde começar." },
        { titulo: "Lâmina no ponto", texto: "Navalha que puxa irrita a pele. O fio é assentado antes, não no meio." },
        { titulo: "Conferir no espelho", texto: "Nuca, orelha e costeleta, dos dois lados." },
        { titulo: "Terminar direito", texto: "Sem pressa no pezinho, que é onde o corte aparece." },
      ],
    },
    servicos: { rotulo: "Serviços", titulo: "Na tira, um serviço por passada", cta: "Perguntar sobre um serviço" },
    equipe: {
      rotulo: "Ferramentas",
      titulo: "O que está na bancada",
      itens: [
        { titulo: "Tesoura", subtitulo: "Corte clássico", texto: "Comprimento, camada e caimento." },
        { titulo: "Máquina", subtitulo: "Degradê", texto: "Transição limpa, sem marca." },
        { titulo: "Navalha", subtitulo: "Barba e contorno", texto: "Rosto, nuca e acabamento." },
      ],
    },
    ritual: {
      rotulo: "Ritual",
      texto: "A navalha descansa na tira. Você, na cadeira.",
      ctaSecundaria: "Corte, barba e o tempo que eles pedem.",
    },
    depoimentos: { rotulo: "Depoimentos", titulo: "Quem já sentou aqui" },
    agendamento: {
      rotulo: "Como marcar",
      titulo: "Três furos até a cadeira",
      cta: "Marcar horário",
      itens: [
        { titulo: "Escolha", texto: "Corte, barba ou os dois." },
        { titulo: "Combine", texto: "Mande o dia e a hora que servem para você." },
        { titulo: "Sente", texto: "Chegue como está. O resto começa na cadeira." },
      ],
    },
    contato: {
      rotulo: "Contato",
      titulo: "A cadeira fica aqui",
      cta: "Traçar rota",
      ctaSecundaria: "Falar com a barbearia",
      texto: "Todos os direitos reservados.",
    },
  },
  imagensAlt: {
    hero: "Homem de perfil, com degradê e barba alinhada",
    "agendamento-rapido": "Máquina acertando o degradê na nuca",
    servicos: "Pente e máquina no cabelo, vistos de perto",
    "equipe-1": "Tesouras e navalha sobre a bancada",
    "equipe-2": "Máquina de corte passando na lateral da cabeça",
    "equipe-3": "Navalha fazendo o contorno da barba",
    casa: "Interior da barbearia, com cadeiras e espelhos",
  },
  imagens: {
    hero: "/demos/barbearia3/hero.svg",
    "agendamento-rapido": "/demos/barbearia3/agendamento-rapido.svg",
    servicos: "/demos/barbearia3/servicos.svg",
    "equipe-1": "/demos/barbearia3/equipe-1.svg",
    "equipe-2": "/demos/barbearia3/equipe-2.svg",
    "equipe-3": "/demos/barbearia3/equipe-3.svg",
    casa: "/demos/barbearia3/casa.svg",
  },
};
