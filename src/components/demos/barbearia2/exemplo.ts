import type { DemoData, DemoServico } from "@/lib/demos/types";

/**
 * Conteúdo de exemplo da `barbearia2-sul` (base = variante `parede`).
 *
 * Regras de cópia, valem aqui e em ./variantes.ts:
 *
 * 1. **Nada que o lead não disse**: sem nome de pessoa, ano de casa, prêmio,
 *    bebida, estacionamento, promessa de prazo ou de resultado.
 * 2. **Serve para quem trabalha sozinho e para casa com equipe.** `barbeiros`
 *    fala de especialidade, nunca de quantas pessoas são.
 * 3. **Nenhum depoimento de exemplo.** A skin não tem seção para eles.
 * 4. Preços na escada 99/199/499/999; são ponto de partida para o operador. O
 *    combo nunca sai mais caro que as partes (degradê 199 + barba 99).
 * 5. O `subtitulo` de cada item da galeria é o NOME de um serviço: é por ele
 *    que a foto encontra o preço (ver `precoDoCorte` em ./Skin.tsx). O
 *    `detalhe` marca o corte da semana, que é sempre o primeiro.
 */
const CATALOGO: readonly (readonly [nome: string, precoValor: number])[] = [
  ["Degradê", 199],
  ["Corte social", 99],
  ["Barba", 99],
  ["Risca", 99],
  ["Degradê e barba", 199],
  ["Corte na tesoura", 199],
  ["Platinado", 499],
  ["Sobrancelha", 99],
];

/** O mesmo catálogo nas quatro variantes; a descrição é a voz de cada uma. */
export function servicos(descricoes: readonly string[]): DemoServico[] {
  return CATALOGO.map(([nome, precoValor], i) => ({ nome, preco: "", precoValor, descricao: descricoes[i] }));
}

export const BARBEARIA2_EXEMPLO: DemoData = {
  nome: "Barbearia Sul",
  slogan: "Degradê, risca e barba com hora marcada.",
  servicos: servicos([
    "Baixo, médio ou alto, até a pele se você quiser.",
    "Máquina na lateral e tesoura em cima.",
    "Contorno na navalha e volume aparado.",
    "Uma linha, duas ou o desenho que você trouxer.",
    "Os dois no mesmo horário.",
    "Comprimento e textura sem máquina.",
    "Descoloração e tonalização, com corte.",
    "Limpa na navalha, sem afinar demais.",
  ]),
  depoimentos: [],
  secoes: {
    hero: {
      texto: "Escolha o corte pela foto, veja o preço e marque pelo WhatsApp.",
      cta: "Marcar horário",
      ctaSecundaria: "Ver preços",
    },
    manifesto: {
      rotulo: "A casa",
      titulo: "Corte bom se reconhece de costas.",
      texto: "Por isso a foto é sempre da nuca, da lateral e do contorno.",
    },
    servicos: { rotulo: "Serviços", titulo: "Serviços e preços" },
    ritual: {
      rotulo: "Como funciona",
      titulo: "Como marcar",
      itens: [
        { titulo: "Escolha", texto: "Aponte uma foto ou um serviço da lista." },
        { titulo: "Combine", texto: "Dia e hora saem na conversa do WhatsApp." },
        { titulo: "Venha", texto: "Chegue na hora marcada e sente." },
      ],
    },
    galeria: {
      rotulo: "Cortes",
      titulo: "Escolha pela foto",
      itens: [
        { titulo: "Taper na nuca", subtitulo: "Corte social", detalhe: "Corte da semana" },
        { titulo: "Topo na tesoura", subtitulo: "Corte na tesoura" },
        { titulo: "Barba alinhada", subtitulo: "Barba" },
        { titulo: "Degradê alto", subtitulo: "Degradê" },
        { titulo: "Risca dupla", subtitulo: "Risca" },
      ],
    },
    barbeiros: {
      rotulo: "Quem corta",
      titulo: "Na máquina e na tesoura",
      itens: [
        { titulo: "Tesoura e barba", subtitulo: "Topo e contorno", texto: "Topo com textura e barba no desenho." },
        { titulo: "Degradê e risca", subtitulo: "Máquina e navalha", texto: "Transição sem marca e linha reta na navalha." },
      ],
    },
    agendamento: {
      rotulo: "Agendar",
      titulo: "Já sabe o corte? Marque agora.",
      texto: "Mande o serviço e o melhor horário para você.",
      cta: "Marcar pelo WhatsApp",
    },
    contato: {
      rotulo: "Contato",
      titulo: "Onde fica",
      cta: "Traçar rota",
      ctaSecundaria: "Chamar no WhatsApp",
      texto: "Todos os direitos reservados.",
    },
  },
  imagensAlt: {
    hero: "Máquina subindo o degradê na nuca de um cliente",
    casa: "Salão da barbearia, com cadeiras e espelhos",
    "galeria-1": "Nuca com taper e cabelo liso em cima",
    "galeria-2": "Tesoura e pente acertando o topo do cabelo",
    "galeria-3": "Tesoura aparando a lateral da barba",
    "galeria-4": "Degradê alto com barba cheia, visto de lado",
    "galeria-5": "Duas riscas feitas na lateral de um degradê",
    "equipe-1": "Barbeiro de avental segurando a máquina de corte",
    "equipe-2": "Mão passando a máquina na nuca",
  },
  imagens: {
    hero: "/demos/barbearia2/hero.svg",
    "galeria-1": "/demos/barbearia2/galeria-1.svg",
    "galeria-2": "/demos/barbearia2/galeria-2.svg",
    "galeria-3": "/demos/barbearia2/galeria-3.svg",
    "galeria-4": "/demos/barbearia2/galeria-4.svg",
    "galeria-5": "/demos/barbearia2/galeria-5.svg",
    "equipe-1": "/demos/barbearia2/equipe-1.svg",
    "equipe-2": "/demos/barbearia2/equipe-2.svg",
    casa: "/demos/barbearia2/casa.svg",
  },
};
