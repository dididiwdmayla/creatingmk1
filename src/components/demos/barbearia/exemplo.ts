import type { DemoData, DemoServico } from "@/lib/demos/types";

/**
 * Conteúdo de exemplo da `barbearia-editorial` (base = variante `couro`).
 *
 * Regras de cópia, valem aqui e em ./variantes.ts:
 *
 * 1. **Nada que o lead não disse**: sem nome de pessoa, ano de casa, prêmio,
 *    café, estacionamento, promessa de prazo ou de resultado.
 * 2. **Serve para um barbeiro sozinho e para uma casa com equipe.** A seção
 *    `equipe` fala do trabalho (tesoura, navalha, máquina), não de gente.
 * 3. **Nenhum depoimento de exemplo.** A lista nasce vazia e a seção só
 *    aparece quando o operador cadastra um real.
 * 4. Preços na escada 99/199/499/999; são ponto de partida para o operador.
 */
const CATALOGO: readonly (readonly [nome: string, precoValor: number])[] = [
  ["Corte", 99],
  ["Barba", 99],
  ["Corte e barba", 199],
  ["Acabamento", 99],
  ["Pigmentação de barba", 199],
  ["Dia do noivo", 499],
];

/** O mesmo catálogo nas quatro variantes; a descrição é a voz de cada uma. */
export function servicos(descricoes: readonly string[]): DemoServico[] {
  return CATALOGO.map(([nome, precoValor], i) => ({ nome, preco: "", precoValor, descricao: descricoes[i] }));
}

export const BARBEARIA_EXEMPLO: DemoData = {
  nome: "Barbearia Norte",
  slogan: "O fio se faz com calma.",
  servicos: servicos([
    "Tesoura, máquina ou as duas. A nuca é fechada na navalha.",
    "Toalha quente, espuma batida no pincel e lâmina nos dois sentidos.",
    "Os dois na mesma sentada, sem pressa de levantar.",
    "Contorno, nuca e costeleta entre um corte e outro.",
    "Tom ajustado ao pelo, para fechar as falhas.",
    "Corte, barba e pele prontos antes da cerimônia.",
  ]),
  depoimentos: [],
  secoes: {
    hero: {
      rotulo: "Início",
      texto: "Corte e barba feitos à mão, com a lâmina assentada antes de cada rosto.",
      cta: "Marcar horário",
      ctaSecundaria: "Ver serviços",
    },
    agendamentoRapido: {
      rotulo: "Agendar",
      titulo: "Já sabe o que quer?",
      texto: "Diga o serviço e o dia. O horário é combinado na conversa.",
      cta: "Combinar agora",
    },
    filosofia: {
      rotulo: "A casa",
      titulo: "O que não muda de um corte para o outro",
      itens: [
        { titulo: "Olhar antes", texto: "O redemoinho, a linha do cabelo e o formato do rosto decidem por onde começar." },
        { titulo: "Lâmina no ponto", texto: "Navalha que puxa irrita a pele. O fio é assentado antes, não no meio." },
        { titulo: "Terminar direito", texto: "Nuca, orelha e costeleta conferidas no espelho, dos dois lados." },
      ],
    },
    servicos: {
      rotulo: "Serviços",
      titulo: "Na tira, um serviço por passada",
      cta: "Perguntar sobre um serviço",
    },
    equipe: {
      rotulo: "Mãos",
      titulo: "Três jeitos de trabalhar",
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
    hero: "Interior da barbearia, com cadeiras e espelhos",
    "agendamento-rapido": "Máquina acertando o degradê na nuca",
    servicos: "Tesouras e navalha sobre a bancada",
    "equipe-1": "Barbeiro preparando a capa do cliente",
    "equipe-2": "Barbeiro trabalhando de costas",
    "equipe-3": "Mãos com navalha e pente sobre a cadeira de couro",
    mapa: "Mão apontando um lugar no mapa",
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
