import type { DemoData } from "@/lib/demos/types";

/**
 * DemoData de exemplo da skin: a base que a ficha do lead sobrescreve.
 *
 * O que NÃO está aqui, de propósito: anos de carreira, tamanho da equipe,
 * nome de artista, lista de espera e estilo afirmado. Isso é do lead, e a
 * demo vai para ele com o nome dele em cima. A lista de estilos (`sobre`) é
 * um ponto de partida editável e entra como sugestão, não como declaração.
 * Os textos servem a quem tatua sozinho e a estúdio com equipe.
 *
 * Também não declara `endereco` nem outro dado de identidade: sem o dado do
 * lead, a skin não emite o slot. `depoimentos` nasce vazia e a seção só
 * aparece quando o lead cadastra o primeiro.
 */
export const TATUAGEM_EXEMPLO: DemoData = {
  nome: "Estúdio Ossa",
  slogan: "Desenho feito para ficar.",
  servicos: [
    { nome: "Flash", preco: "", precoValor: 99, descricao: "Desenho pronto, tamanho definido. Você escolhe e tatua." },
    { nome: "Peça pequena", preco: "", precoValor: 199, descricao: "Até uns 10 cm, com desenho feito para você." },
    { nome: "Peça média", preco: "", precoValor: 499, descricao: "De 10 a 25 cm, com mais detalhe e mais tempo de agulha." },
    {
      nome: "Fechamento",
      preco: "",
      precoPrefixo: "A partir de",
      precoValor: 999,
      descricao: "Braço, perna ou costas, em mais de uma sessão.",
    },
    {
      nome: "Cobertura",
      preco: "",
      precoPrefixo: "A partir de",
      precoValor: 499,
      descricao: "Desenho novo por cima do antigo. Mande uma foto da pele como está hoje.",
    },
    {
      nome: "Retoque",
      preco: "",
      precoPrefixo: "Sob consulta",
      descricao: "Para reavivar cor e traço depois de cicatrizado.",
    },
  ],
  depoimentos: [],
  secoes: {
    hero: {
      texto: "Conte a ideia, o tamanho e o lugar do corpo. O resto a gente desenha junto.",
      cta: "Contar minha ideia",
    },
    sobre: {
      rotulo: "Quem tatua",
      titulo: "Primeiro a conversa, depois a agulha",
      texto:
        "O desenho nasce do que você conta e do lugar onde vai morar: osso, músculo e dobra mudam o traço.\n\nSe ajudar, comece por um destes caminhos:",
      itens: [
        { titulo: "Traço fino" },
        { titulo: "Preto e sombra" },
        { titulo: "Colorido" },
        { titulo: "Escrita" },
        { titulo: "Cobertura" },
      ],
    },
    statement: { texto: "O que entra na pele não sai na chuva." },
    portfolio: {
      rotulo: "Trabalhos",
      titulo: "Da mesa para a pele",
      itens: [
        { titulo: "Sessão em andamento", detalhe: "Antebraço" },
        { titulo: "Corvo e peônias", detalhe: "Costela" },
        { titulo: "Punhal com flor", detalhe: "Perna" },
        { titulo: "Manga em cores", detalhe: "Braço" },
        { titulo: "Geometria", detalhe: "Costas" },
        { titulo: "Sol", detalhe: "Peito" },
        { titulo: "Serpente e peônia", detalhe: "Coxa" },
        { titulo: "Cactos", detalhe: "Punho" },
      ],
    },
    investimento: {
      rotulo: "Preços",
      titulo: "Quanto custa",
      texto: "Valor de partida. O preço certo sai depois de ver tamanho, lugar e desenho.",
    },
    depoimentos: { rotulo: "Depoimentos", titulo: "Quem já tatuou aqui" },
    marquee: {
      itens: [
        { titulo: "Agulha" },
        { titulo: "Tinta" },
        { titulo: "Pele" },
        { titulo: "Traço" },
        { titulo: "Sombra" },
        { titulo: "Cor" },
        { titulo: "Paciência" },
      ],
    },
    processo: {
      rotulo: "Como funciona",
      titulo: "Da ideia à sessão",
      itens: [
        { titulo: "Você manda a ideia", texto: "Texto, foto ou rabisco. Diga o tamanho e o lugar do corpo." },
        { titulo: "A gente fecha o desenho", texto: "Ajustes de traço e posição antes de marcar a data." },
        { titulo: "O decalque vai na pele", texto: "Você se olha no espelho e aprova o lugar exato." },
        { titulo: "A agulha entra", texto: "Venha alimentado, beba água e peça pausa quando quiser." },
      ],
    },
    cuidados: {
      rotulo: "Depois da sessão",
      titulo: "Os primeiros quinze dias",
      texto: "Pele nova pede pouco: limpeza, uma camada fina e paciência.",
      itens: [
        { titulo: "Película", texto: "Fica o tempo combinado na saída, nem mais nem menos." },
        { titulo: "Água", texto: "Lave com sabonete neutro e seque sem esfregar." },
        { titulo: "Pomada", texto: "Camada fina, só para não ressecar." },
        { titulo: "Sol, mar e piscina", texto: "Espere cicatrizar por completo." },
        { titulo: "Algo estranho", texto: "Dor que aumenta, febre ou pus: procure atendimento médico." },
      ],
    },
    contato: {
      rotulo: "Contato",
      titulo: "Conte a sua ideia",
      texto: "Três coisas bastam para começar: o desenho, o tamanho e o lugar do corpo.",
      cta: "Chamar no WhatsApp",
    },
  },
  imagensAlt: {
    hero: "Sala de tatuagem com cadeira e luminária acesa",
    sobre: "Mãos com luva tatuando",
    "portfolio-1": "Máquina de tatuagem trabalhando no antebraço",
    "portfolio-2": "Tatuagem de corvo com peônias na costela",
    "portfolio-3": "Tatuagem de punhal com flor",
    "portfolio-4": "Manga colorida no braço",
    "portfolio-5": "Costas sendo tatuadas com desenho geométrico",
    "portfolio-6": "Tatuagem de sol no peito",
    "portfolio-7": "Tatuagem de serpente com peônia na coxa",
    "portfolio-8": "Tatuagem de pequenos cactos perto da mão",
  },
  imagens: {
    hero: "/demos/tatuagem/hero.svg",
    sobre: "/demos/tatuagem/sobre.svg",
    "portfolio-1": "/demos/tatuagem/portfolio-1.svg",
    "portfolio-2": "/demos/tatuagem/portfolio-2.svg",
    "portfolio-3": "/demos/tatuagem/portfolio-3.svg",
    "portfolio-4": "/demos/tatuagem/portfolio-4.svg",
    "portfolio-5": "/demos/tatuagem/portfolio-5.svg",
    "portfolio-6": "/demos/tatuagem/portfolio-6.svg",
    "portfolio-7": "/demos/tatuagem/portfolio-7.svg",
    "portfolio-8": "/demos/tatuagem/portfolio-8.svg",
  },
};
