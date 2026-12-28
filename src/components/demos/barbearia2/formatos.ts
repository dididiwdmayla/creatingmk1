import type { ComposicaoDaSkin, FormatoSecao } from "@/lib/demos/composicao/types";

import alturas from "./alturas.json";

/**
 * O que a composição pode fazer com a `barbearia2-sul` (contrato em
 * `@/lib/demos/composicao`). Cada personalidade é uma folha inteira, com uma
 * ideia que manda em tudo: a parede, o corte, a foto na lateral, o pedido.
 * Misturar folhas mataria as quatro, então todo formato é a MESMA ideia
 * rearrumada: a foto troca de lado, a lista abre em blocos, a galeria vira
 * tira. O gesto é comum (e o id também), a execução é de cada folha, em
 * ./desenhos/formatos/<personalidade>.ts. `de` diz em quais ela existe.
 */
const FOTO_LARGA = { moldura: "deitada" } as const;
const FOTO_EM_PE = { moldura: "pe" } as const;

const retratos = (moldura: typeof FOTO_LARGA | typeof FOTO_EM_PE): FormatoSecao["pede"] => ({
  fotos: { "equipe-1": moldura, "equipe-2": moldura },
});

export const BARBEARIA2_FORMATOS: ComposicaoDaSkin = {
  direcoes: ["sobria", "equilibrada", "marcante"],
  secoes: {
    hero: {
      nome: "Abertura",
      fotos: ["hero"],
      formatos: [
        { id: "mosaico", nome: "Parede de fotos", como: "com três fotos em volta do nome", tipo: "grade", peso: 2, fundo: "cor", eixo: "esquerda", de: ["parede"] },
        { id: "corte", nome: "Nome em cima, foto embaixo", como: "com o nome em cima e a foto embaixo", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["risca"], combina: ["nomes-curtos"] },
        { id: "coluna", nome: "Fotos numa coluna", como: "com as fotos numa coluna ao lado do nome", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["lateral", "parede"], pede: { nomeMax: 26, fotos: { hero: FOTO_EM_PE } } },
        { id: "balcao", nome: "Foto em cima, serviços para marcar", como: "com a foto em cima e os serviços para marcar", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["pedido"], pede: { fotos: { hero: FOTO_LARGA } } },
        { id: "nome-antes", nome: "Nome antes da foto", como: "com o nome antes da foto", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["parede", "pedido"], combina: ["nomes-curtos"], pede: { fotos: { hero: FOTO_LARGA } } },
        { id: "foto-inteira", nome: "Uma foto inteira no alto", como: "com uma foto inteira no alto", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["parede", "risca"], combina: ["foto-propria"] },
        { id: "faixa", nome: "Foto em faixa", como: "com a foto em faixa", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["risca", "lateral"], combina: ["nomes-curtos", "foto-propria"] },
        { id: "espelho", nome: "Foto à esquerda", como: "com a foto à esquerda", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["lateral", "pedido"], pede: { nomeMax: 26, fotos: { hero: FOTO_EM_PE } } },
        { id: "uma-coluna", nome: "Uma foto só na coluna", como: "com uma foto só, de cima a baixo", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["lateral"], combina: ["foto-propria"], pede: { nomeMax: 26, fotos: { hero: FOTO_EM_PE } } },
        { id: "noite", nome: "Nome no escuro", como: "com o nome no escuro", tipo: "citacao", peso: 3, fundo: "cor", eixo: "esquerda", de: ["risca", "lateral", "pedido"], combina: ["nomes-curtos"] },
        { id: "tira", nome: "Foto numa tira ao lado", como: "com a foto numa tira ao lado do texto", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["risca", "lateral", "pedido"], combina: ["foto-propria"], pede: { fotos: { hero: FOTO_EM_PE } } },
        { id: "cartao", nome: "Cartão por cima da foto", como: "com um cartão por cima da foto", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["pedido"], combina: ["foto-propria"] },
        { id: "xadrez", nome: "Fotos e blocos em xadrez", como: "com fotos e blocos em xadrez", tipo: "grade", peso: 2, fundo: "cor", eixo: "esquerda", de: ["parede"], pede: { nomeMax: 26 } },
        { id: "cartaz", nome: "Nome num bloco grande", como: "com o nome num bloco grande", tipo: "citacao", peso: 3, fundo: "cor", eixo: "esquerda", de: ["parede"], combina: ["nomes-curtos"] },
        { id: "rodape", nome: "Foto no pé da abertura", como: "com o nome no alto e a foto no pé", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["lateral"], combina: ["nomes-curtos"], pede: { fotos: { hero: FOTO_LARGA } } },
      ],
    },
    manifesto: {
      nome: "Recado",
      formatos: [
        { id: "bloco", nome: "Frase num bloco de cor", como: "num bloco de cor", tipo: "texto", peso: 3, fundo: "cor", eixo: "esquerda", de: ["parede", "lateral"] },
        { id: "frase", nome: "Frase gigante", como: "em frase gigante", tipo: "texto", peso: 2, fundo: "alto", eixo: "esquerda", de: ["risca"] },
        { id: "faixa-foto", nome: "Frase embaixo da foto", como: "embaixo de uma foto larga", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["pedido"] },
        { id: "dividido", nome: "Dividido em dois", como: "dividido em dois lados", tipo: "citacao", peso: 2, fundo: "cor", eixo: "esquerda", de: ["parede", "lateral", "pedido"] },
        { id: "recado", nome: "Recado discreto", como: "em recado discreto", tipo: "citacao", peso: 1, fundo: "pagina", eixo: "esquerda", de: ["parede", "risca", "lateral"], direcoes: ["sobria", "equilibrada"] },
        { id: "escuro", nome: "Frase no escuro, à direita", como: "no escuro, encostado à direita", tipo: "texto", peso: 3, fundo: "alto", eixo: "direita", de: ["risca"] },
        { id: "cartao", nome: "Cartão sobre a foto", como: "num cartão que sobe na foto", tipo: "citacao", peso: 1, fundo: "pagina", eixo: "esquerda", de: ["pedido"] },
      ],
    },
    servicos: {
      nome: "Serviços",
      lista: "servicos",
      someVazia: true,
      formatos: [
        { id: "blocos", nome: "Blocos em duas colunas", como: "em blocos", tipo: "grade", peso: 2, fundo: "pagina", eixo: "esquerda", densa: true, de: ["parede", "risca", "pedido"], pede: { itens: { min: 3, max: 12 }, nomeMax: 30 }, combina: ["com-descricao"] },
        { id: "lista", nome: "Lista", como: "em lista", tipo: "lista", peso: 1, fundo: "alto", eixo: "esquerda", de: ["risca", "parede"], combina: ["muitos-itens", "com-preco"] },
        { id: "coluna", nome: "Lista com fotos ao lado", como: "em lista, com fotos ao lado", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["lateral"], combina: ["muitos-itens"] },
        { id: "folha", nome: "Folha de marcar", como: "numa folha de marcar", tipo: "lista", peso: 2, fundo: "pagina", eixo: "esquerda", densa: true, de: ["pedido"], combina: ["muitos-itens"] },
        { id: "preco-antes", nome: "Preço na frente", como: "com o preço na frente", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", densa: true, de: ["parede", "lateral"], pede: { precos: 3 }, combina: ["com-preco", "muitos-itens"] },
        { id: "cartaz", nome: "Letra de cartaz", como: "em letra de cartaz", tipo: "texto", peso: 3, fundo: "alto", eixo: "esquerda", de: ["parede", "risca"], pede: { itens: { min: 2, max: 9 }, nomeMax: 26 }, combina: ["nomes-curtos", "poucos-itens"] },
        { id: "faixa", nome: "Fotos no alto e lista larga", como: "em lista larga, com as fotos no alto", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda", de: ["lateral"], combina: ["muitos-itens", "com-preco"] },
        { id: "tabela", nome: "Tabela de preços", como: "em tabela de preços", tipo: "tabela", peso: 1, fundo: "alto", eixo: "esquerda", densa: true, de: ["risca"], combina: ["com-preco", "muitos-itens"] },
        { id: "escuro", nome: "Pedido no escuro", como: "em linhas soltas, no escuro", tipo: "lista", peso: 3, fundo: "alto", eixo: "esquerda", densa: true, de: ["pedido"], combina: ["muitos-itens"] },
      ],
    },
    ritual: {
      nome: "Como funciona",
      someVazia: true,
      formatos: [
        { id: "placas", nome: "Número num bloco", como: "com o número num bloco", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["parede"] },
        { id: "passos", nome: "Número no corte", como: "com o número no corte", tipo: "passos", peso: 1, fundo: "alto", eixo: "esquerda", de: ["risca"] },
        { id: "lista", nome: "Lista numerada", como: "em lista numerada", tipo: "passos", peso: 1, fundo: "pagina", eixo: "esquerda", de: ["lateral", "parede"] },
        { id: "linha", nome: "Passos ligados por uma linha", como: "em passos ligados por uma linha", tipo: "passos", peso: 1, fundo: "pagina", eixo: "esquerda", de: ["pedido"] },
        { id: "escada", nome: "Escada", como: "em escada", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["parede"], pede: { itens: { max: 4 } }, direcoes: ["equilibrada", "marcante"] },
        { id: "numerao", nome: "Números gigantes", como: "em números gigantes", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["risca", "lateral", "pedido"], pede: { itens: { max: 9 } } },
        { id: "cartoes", nome: "Cartões", como: "em cartões", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true, de: ["risca", "lateral", "pedido"] },
      ],
    },
    galeria: {
      nome: "Cortes",
      someVazia: true,
      fotos: ["galeria-1", "galeria-2", "galeria-3", "galeria-4", "galeria-5"],
      formatos: [
        { id: "semana", nome: "Uma grande e as outras em pares", como: "com uma foto grande e as outras em pares", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["parede"] },
        { id: "faixas", nome: "Uma foto larga por corte", como: "com uma foto larga por corte", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["risca", "parede"], combina: ["foto-propria"] },
        { id: "coluna", nome: "Foto grande e texto ao lado", como: "com a foto grande e o texto ao lado", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["lateral"] },
        { id: "tira", nome: "Tira que passa para o lado", como: "em tira, que passa para o lado", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["pedido", "parede", "risca"], pede: { fotos: { "galeria-1": FOTO_EM_PE } } },
        { id: "pares", nome: "Fotos em pares", como: "em pares", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["risca", "lateral", "pedido"] },
        { id: "xadrez", nome: "Foto e texto alternados", como: "com foto e texto alternados", tipo: "grade", peso: 2, fundo: "pagina", eixo: "esquerda", densa: true, de: ["parede", "lateral", "pedido"], combina: ["com-descricao"] },
      ],
    },
    barbeiros: {
      nome: "Quem atende",
      someVazia: true,
      fotos: ["equipe-1", "equipe-2"],
      formatos: [
        { id: "pares", nome: "Fotos lado a lado", como: "com as fotos lado a lado", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["parede", "risca", "lateral", "pedido"], pede: retratos(FOTO_EM_PE) },
        { id: "coluna", nome: "Fotos na coluna", como: "com as fotos na coluna", tipo: "foto", peso: 1, fundo: "pagina", eixo: "esquerda", de: ["lateral"] },
        { id: "cartoes", nome: "Cartões", como: "em cartões", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", de: ["pedido"] },
        { id: "alternado", nome: "Foto e texto alternados", como: "com foto e texto alternados", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["parede", "risca", "lateral", "pedido"], pede: retratos(FOTO_EM_PE) },
        { id: "faixa", nome: "Uma foto larga para cada", como: "com uma foto larga para cada", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["parede", "risca"], pede: retratos(FOTO_LARGA), combina: ["foto-propria"] },
      ],
    },
    agendamento: {
      nome: "Agendamento",
      formatos: [
        { id: "claro", nome: "Bloco claro", como: "em bloco claro", tipo: "texto", peso: 1, fundo: "alto", eixo: "esquerda", de: ["parede", "lateral", "pedido"] },
        { id: "escuro", nome: "Bloco escuro", como: "em bloco escuro", tipo: "texto", peso: 2, fundo: "alto", eixo: "esquerda", de: ["risca", "pedido"] },
        { id: "cartao", nome: "Cartão escuro", como: "num cartão escuro", tipo: "citacao", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["pedido"] },
        { id: "cor", nome: "Bloco de cor", como: "em bloco de cor", tipo: "texto", peso: 3, fundo: "cor", eixo: "esquerda", de: ["parede", "lateral"] },
        { id: "botao", nome: "Botão gigante", como: "com um botão de ponta a ponta", tipo: "citacao", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["parede", "risca"] },
        { id: "centro", nome: "No centro", como: "no centro", tipo: "citacao", peso: 1, fundo: "pagina", eixo: "centro", de: ["risca", "lateral"] },
      ],
    },
    contato: {
      nome: "Contato",
      fotos: ["casa"],
      formatos: [
        { id: "foto-antes", nome: "Foto e depois os dados", como: "com a foto antes dos dados", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", pede: { fotos: { casa: FOTO_LARGA } } },
        { id: "foto-depois", nome: "Dados e depois a foto", como: "com a foto depois dos dados", tipo: "lista", peso: 2, fundo: "pagina", eixo: "esquerda", pede: { fotos: { casa: FOTO_LARGA } } },
        { id: "pecas", nome: "Cada dado numa peça", como: "com cada dado numa peça", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["parede"], pede: { fotos: { casa: FOTO_LARGA } } },
        { id: "escuro", nome: "Dados no escuro", como: "no escuro, em duas colunas", tipo: "tabela", peso: 2, fundo: "alto", eixo: "esquerda", de: ["risca"], pede: { fotos: { casa: FOTO_LARGA } } },
        { id: "coluna", nome: "Foto na coluna", como: "com a foto na coluna", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["lateral"] },
        { id: "cartao", nome: "Tudo num cartão", como: "num cartão só", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["pedido"], pede: { fotos: { casa: FOTO_LARGA } } },
      ],
    },
  },
  original: {
    parede: { hero: "mosaico", manifesto: "bloco", servicos: "blocos", ritual: "placas", galeria: "semana", barbeiros: "pares", agendamento: "claro", contato: "foto-antes" },
    risca: { hero: "corte", manifesto: "frase", servicos: "lista", ritual: "passos", galeria: "faixas", barbeiros: "pares", agendamento: "escuro", contato: "foto-depois" },
    lateral: { hero: "coluna", manifesto: "bloco", servicos: "coluna", ritual: "lista", galeria: "coluna", barbeiros: "coluna", agendamento: "claro", contato: "foto-antes" },
    pedido: { hero: "balcao", manifesto: "faixa-foto", servicos: "folha", ritual: "linha", galeria: "tira", barbeiros: "cartoes", agendamento: "cartao", contato: "foto-antes" },
  },
  acabamento: {
    canto: [
      { id: "reto", descricao: "Papel cortado na guilhotina", reprovado: SO_PEDIDO("a personalidade já é toda em ângulo") },
      { id: "suave", descricao: "Cartão com 20 px de curva", reprovado: SO_PEDIDO("peça encostada e corte reto não têm canto") },
      { id: "redondo", descricao: "Cartão bem curvo e botão em cápsula", reprovado: SO_PEDIDO("peça encostada e corte reto não têm canto") },
    ],
    divisoria: [
      { id: "fio", descricao: "Fio fino entre as seções (na Parede, a junta fica fina e preta)" },
      { id: "traco", descricao: "Traço curto e grosso na cor do site", ladoDaAbertura: { risca: "direita" }, reprovado: { parede: "a parede não tem espaço entre peças para um traço" } },
      { id: "faixa", descricao: "Uma seção sim, uma não, em outro tom", reprovado: { parede: "o fundo da parede é só a junta" } },
      { id: "nenhuma", descricao: "Sem nada entre as seções (na Parede, peças coladas)", reprovado: { risca: "já é assim: o corte divide", pedido: "já é assim" } },
    ],
    rotulo: [
      { id: "numerado", descricao: "Número da seção junto do título" },
      { id: "capsula", descricao: "Título dentro de uma placa cheia" },
      { id: "traco", descricao: "Barra grossa na frente do título" },
    ],
    botao: [
      { id: "cheio", descricao: "Bloco cheio" },
      { id: "contorno", descricao: "Só a borda, grossa" },
      { id: "sublinhado", descricao: "Frase grande com sublinhado grosso", direcoes: ["sobria", "equilibrada"] },
    ],
    moldura: [
      { id: "nenhuma", descricao: "Foto sem moldura", reprovado: { risca: "a foto já é recortada pelo corte" } },
      { id: "fio", descricao: "Borda à mostra em volta da foto", reprovado: { risca: "a borda sumiria no corte da foto" } },
    ],
  },
  ordens: [
    ["galeria", "servicos", "manifesto", "barbeiros", "ritual", "agendamento", "contato"],
    ["servicos", "galeria", "ritual", "barbeiros", "manifesto", "agendamento", "contato"],
    ["manifesto", "servicos", "barbeiros", "galeria", "ritual", "agendamento", "contato"],
    ["servicos", "ritual", "galeria", "agendamento", "barbeiros", "manifesto", "contato"],
    ["galeria", "manifesto", "servicos", "ritual", "barbeiros", "agendamento", "contato"],
    ["servicos", "manifesto", "galeria", "barbeiros", "ritual", "agendamento", "contato"],
    ["manifesto", "galeria", "servicos", "barbeiros", "ritual", "agendamento", "contato"],
    ["servicos", "barbeiros", "galeria", "manifesto", "ritual", "agendamento", "contato"],
    ["galeria", "servicos", "barbeiros", "ritual", "manifesto", "agendamento", "contato"],
  ],
  ordemOriginal: { parede: 0, risca: 1, lateral: 2, pedido: 3 },
  papeis: { prova: ["galeria"], preco: ["servicos"] },
  reprovadas: [
    { quando: { "acabamento.divisoria": "traco", "acabamento.rotulo": "traco" }, motivo: "dois traços, um em cima do outro" },
    { quando: { hero: "rodape", servicos: "faixa" }, motivo: "a foto do pé da abertura cola na tira de fotos dos serviços" },
  ],
  alturas: alturas as unknown as ComposicaoDaSkin["alturas"],
  codigo: {
    prefixo: "BS",
    versoes: [
      {
        formatos: { hero: 15, manifesto: 7, servicos: 9, ritual: 7, galeria: 6, barbeiros: 5, agendamento: 6, contato: 6 },
        acabamento: { canto: 3, divisoria: 4, rotulo: 3, botao: 3, moldura: 2 },
        ordens: 9,
      },
    ],
  },
};

/** Vale só na `pedido`; o motivo vai nas outras três. */
function SO_PEDIDO(motivo: string): Record<string, string> {
  return { parede: motivo, risca: motivo, lateral: motivo };
}
