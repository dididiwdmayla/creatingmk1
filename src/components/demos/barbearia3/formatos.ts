import type { ComposicaoDaSkin, FormatoSecao } from "@/lib/demos/composicao/types";

import alturas from "./alturas.json";

/**
 * O que a composição pode fazer com a `barbearia-brasileira` (contrato em
 * `@/lib/demos/composicao`). Cada personalidade é uma folha inteira em torno
 * de uma peça: a tira de couro, o calendário de parede, o pente de osso, o
 * nome que se apaga. Todo formato é a MESMA peça rearrumada, e em metade das
 * aberturas ela recua para a foto mandar. O gesto é comum (e o id também), a
 * execução é de cada folha, em ./desenhos/formatos/<personalidade>.ts.
 */
const LARGA = { moldura: "deitada" } as const;
const EM_PE = { moldura: "pe" } as const;
const hero = (moldura: typeof LARGA | typeof EM_PE, nomeMax?: number): FormatoSecao["pede"] => ({ fotos: { hero: moldura }, ...(nomeMax && { nomeMax }) });
const trio = (moldura: typeof LARGA | typeof EM_PE): FormatoSecao["pede"] => ({
  fotos: { "equipe-1": moldura, "equipe-2": moldura, "equipe-3": moldura },
});
const SEM_FOTO_NO_PEDIDO = { "agendamento-rapido": "nenhum" } as const;

export const BARBEARIA3_FORMATOS: ComposicaoDaSkin = {
  direcoes: ["sobria", "equilibrada", "marcante"],
  secoes: {
    hero: {
      nome: "Abertura",
      fotos: ["hero"],
      formatos: [
        // Os de hoje.
        { id: "tira", nome: "Tira em pé com o nome", como: "com o nome na tira de couro", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["couro"], pede: hero(EM_PE) },
        { id: "folha", nome: "Folha de calendário inteira", como: "com o calendário inteiro na parede", tipo: "grade", peso: 3, fundo: "pagina", eixo: "centro", de: ["folhinha"], pede: hero(LARGA) },
        { id: "dentes", nome: "Nome no pente", como: "com o nome gravado no pente", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["pente"] },
        { id: "aparado", nome: "Nome que se apaga", como: "com o nome aparado, do cheio ao fino", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["degrade"], pede: hero(LARGA) },
        // A foto manda e a peça recua.
        { id: "foto-inteira", nome: "Foto de ponta a ponta", como: "com a foto de ponta a ponta", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"], pede: hero(EM_PE) },
        { id: "foto-antes", nome: "Foto larga no alto", como: "com a foto larga no alto", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"], pede: hero(LARGA) },
        { id: "retrato", nome: "Nome em cima, foto em pé", como: "com o nome em cima e a foto em pé", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"], pede: hero(EM_PE) },
        { id: "metade", nome: "Meia tela de foto", como: "com a foto em meia tela, de cima a baixo", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["pente", "degrade"], combina: ["foto-propria", "nomes-curtos"], pede: hero(EM_PE, 26) },
        { id: "estampa", nome: "Estampa em pé, pendurada", como: "com a foto em pé, pendurada na parede", tipo: "foto", peso: 3, fundo: "pagina", eixo: "centro", de: ["folhinha"], combina: ["foto-propria"], pede: hero(EM_PE) },
        { id: "atravessa", nome: "Tira atravessada na foto", como: "com a tira atravessando a foto", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["couro"], combina: ["foto-propria"] },
        // A peça muda de lugar.
        { id: "espelho", nome: "Tira à direita", como: "com a tira à direita", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["couro"], pede: hero(EM_PE) },
        { id: "cheio", nome: "Nome gigante no bloco de cor", como: "com o nome gigante num bloco de cor", tipo: "citacao", peso: 3, fundo: "cor", eixo: "esquerda", de: ["couro", "folhinha", "pente"], combina: ["nomes-curtos"] },
        { id: "rodape", nome: "Foto no pé da abertura", como: "com o nome no alto e a foto no pé", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["nomes-curtos"], pede: hero(LARGA) },
        { id: "mes-antes", nome: "Mês antes da foto", como: "com o mês antes da foto", tipo: "tabela", peso: 3, fundo: "pagina", eixo: "centro", de: ["folhinha"], pede: hero(LARGA) },
        { id: "virado", nome: "Dentes para cima", como: "com o pente virado para cima", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["pente"], pede: hero(LARGA) },
        { id: "pesos", nome: "Nome do grosso ao fino", como: "com o nome repetido, do grosso ao fino", tipo: "citacao", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["degrade"], combina: ["nomes-curtos"] },
        { id: "fatias", nome: "Foto em fatias que afinam", como: "com a foto em fatias que afinam", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["degrade"], combina: ["foto-propria"] },
      ],
    },
    agendamentoRapido: {
      nome: "Escolha do horário",
      fotos: ["agendamento-rapido"],
      formatos: [
        { id: "cinta", nome: "Cinta por cima da foto", como: "com a pergunta na cinta", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["couro"], pede: { fotos: { "agendamento-rapido": LARGA } } },
        { id: "vermelha", nome: "Folha vermelha", como: "numa folha vermelha", tipo: "foto", peso: 2, fundo: "cor", eixo: "esquerda", de: ["folhinha"], pede: { fotos: { "agendamento-rapido": LARGA } } },
        { id: "osso", nome: "Foto cortada em dentes", como: "com a foto cortada em dentes", tipo: "foto", peso: 2, fundo: "cor", eixo: "esquerda", de: ["pente"] },
        { id: "foto-depois", nome: "Pergunta e depois a foto", como: "com a foto depois da pergunta", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["degrade"], pede: { fotos: { "agendamento-rapido": LARGA } } },
        { id: "direto", nome: "Só a pergunta", como: "só com a pergunta", tipo: "texto", peso: 1, fundo: "pagina", eixo: "esquerda", semImagens: SEM_FOTO_NO_PEDIDO },
        { id: "ao-lado", nome: "Foto em pé ao lado", como: "com a foto em pé ao lado das opções", tipo: "grade", peso: 2, fundo: "pagina", eixo: "esquerda", pede: { fotos: { "agendamento-rapido": EM_PE } } },
        { id: "sobre-foto", nome: "Pergunta por cima da foto", como: "por cima de uma foto grande", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"] },
      ],
    },
    filosofia: {
      nome: "A casa",
      formatos: [
        { id: "lista", nome: "Palavras em coluna", como: "em palavras grandes", tipo: "texto", peso: 2, fundo: "cor", eixo: "esquerda", de: ["couro"] },
        { id: "fases", nome: "Uma lua por linha", como: "com uma lua por linha", tipo: "lista", peso: 2, fundo: "cor", eixo: "esquerda", de: ["folhinha"] },
        { id: "barras", nome: "Barra que afina", como: "com uma barra que afina", tipo: "texto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["pente"] },
        { id: "encolhe", nome: "Palavra que encolhe", como: "em palavras que encolhem", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["degrade"] },
        { id: "blocos", nome: "Blocos dois a dois", como: "em blocos, dois a dois", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
        { id: "gigante", nome: "Palavras de cartaz", como: "em palavras de cartaz", tipo: "texto", peso: 3, fundo: "cor", eixo: "esquerda", de: ["couro", "folhinha", "pente"], combina: ["nomes-curtos"], pede: { nomeMax: 26 } },
        { id: "linhas", nome: "Palavra de um lado, texto do outro", como: "com a palavra de um lado e o texto do outro", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda", direcoes: ["sobria", "equilibrada"] },
        { id: "degraus", nome: "Em degraus", como: "em degraus", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["pente", "degrade"], pede: { itens: { max: 5 } } },
      ],
    },
    servicos: {
      nome: "Serviços",
      lista: "servicos",
      someVazia: true,
      fotos: ["servicos"],
      formatos: [
        { id: "pesponto", nome: "Pesponto que vai e volta", como: "num pesponto que vai e volta", tipo: "lista", peso: 2, fundo: "alto", eixo: "esquerda", de: ["couro"] },
        { id: "folhas", nome: "Uma folha por serviço", como: "com uma folha por serviço", tipo: "lista", peso: 2, fundo: "pagina", eixo: "esquerda", densa: true, de: ["folhinha"] },
        { id: "dentes", nome: "Um dente por serviço", como: "com um dente por serviço", tipo: "lista", peso: 2, fundo: "alto", eixo: "esquerda", de: ["pente"] },
        { id: "afina", nome: "Traço que afina", como: "com um traço que afina", tipo: "lista", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["degrade"] },
        { id: "blocos", nome: "Blocos em duas colunas", como: "em blocos", tipo: "grade", peso: 2, fundo: "pagina", eixo: "esquerda", densa: true, pede: { itens: { min: 3, max: 12 }, nomeMax: 30 }, combina: ["com-descricao"] },
        { id: "tabela", nome: "Tabela de preços", como: "em tabela de preços", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true, combina: ["com-preco", "muitos-itens"] },
        { id: "cartaz", nome: "Letra de cartaz", como: "em letra de cartaz", tipo: "texto", peso: 3, fundo: "cor", eixo: "esquerda", de: ["couro", "folhinha", "pente"], pede: { itens: { min: 2, max: 9 }, nomeMax: 26 }, combina: ["nomes-curtos", "poucos-itens"] },
        { id: "preco-antes", nome: "Preço na frente", como: "com o preço na frente", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["couro", "degrade"], pede: { precos: 3 }, combina: ["com-preco"] },
      ],
    },
    equipe: {
      nome: "Ferramentas",
      someVazia: true,
      fotos: ["equipe-1", "equipe-2", "equipe-3"],
      formatos: [
        { id: "etiquetas", nome: "Foto larga com etiqueta", como: "em fotos largas com etiqueta", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["couro"], pede: trio(LARGA) },
        { id: "folhinhas", nome: "Folhinhas alternadas", como: "em folhinhas alternadas", tipo: "grade", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["folhinha"], pede: trio(EM_PE) },
        { id: "dentes", nome: "Três dentes de foto", como: "em três dentes de foto", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["pente"], pede: trio(EM_PE) },
        { id: "faixas", nome: "Faixas cada vez mais curtas", como: "em faixas cada vez mais curtas", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["degrade"], pede: trio(LARGA) },
        { id: "uma-grande", nome: "Uma grande e duas menores", como: "com uma foto grande e duas menores", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda", pede: { itens: { min: 3 }, fotos: { "equipe-2": EM_PE, "equipe-3": EM_PE } }, combina: ["foto-propria"] },
        { id: "alternado", nome: "Foto e texto alternados", como: "com foto e texto alternados", tipo: "grade", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["couro", "pente", "degrade"], pede: trio(EM_PE) },
        { id: "largas", nome: "Uma foto larga para cada", como: "com uma foto larga para cada", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["folhinha", "pente"], pede: trio(LARGA), combina: ["foto-propria"] },
        { id: "lista", nome: "Foto pequena e texto", como: "em lista, com a foto pequena", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda" },
      ],
    },
    ritual: {
      nome: "Recado",
      formatos: [
        { id: "frase", nome: "Frase grande", como: "em frase grande", tipo: "citacao", peso: 2, fundo: "alto", eixo: "esquerda", de: ["couro"] },
        { id: "rasgada", nome: "Verso da folha rasgada", como: "no verso da folha rasgada", tipo: "citacao", peso: 2, fundo: "pagina", eixo: "centro", de: ["folhinha"] },
        { id: "gigante", nome: "Frase gigante", como: "em frase gigante", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", de: ["pente", "degrade", "couro"] },
        { id: "aparada", nome: "Frase larga", como: "em frase larga", tipo: "citacao", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["degrade"] },
        { id: "bloco", nome: "Frase num bloco de cor", como: "num bloco de cor", tipo: "citacao", peso: 3, fundo: "cor", eixo: "esquerda", de: ["couro", "folhinha", "pente"] },
        { id: "discreto", nome: "Recado discreto", como: "em recado discreto", tipo: "citacao", peso: 1, fundo: "pagina", eixo: "esquerda", direcoes: ["sobria", "equilibrada"] },
      ],
    },
    depoimentos: {
      nome: "Depoimentos",
      lista: "depoimentos",
      someVazia: true,
      formatos: [
        { id: "lista", nome: "Frases em lista", como: "em lista", tipo: "citacao", peso: 1, fundo: "pagina", eixo: "esquerda", de: ["couro", "pente", "degrade"] },
        { id: "cartoes", nome: "Cartões", como: "em cartões", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "um-grande", nome: "O primeiro em destaque", como: "com o primeiro em destaque", tipo: "citacao", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "bloco", nome: "No bloco de cor", como: "num bloco de cor", tipo: "citacao", peso: 2, fundo: "cor", eixo: "esquerda", de: ["couro", "folhinha", "pente"] },
      ],
    },
    agendamento: {
      nome: "Como marcar",
      formatos: [
        { id: "furos", nome: "Três furos na cinta", como: "em furos na cinta", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["couro"] },
        { id: "caneta", nome: "Números circulados", como: "com os números circulados de caneta", tipo: "passos", peso: 2, fundo: "alto", eixo: "esquerda", de: ["folhinha"] },
        { id: "regua", nome: "Régua de dentes", como: "com a régua de dentes", tipo: "passos", peso: 2, fundo: "alto", eixo: "esquerda", de: ["pente"] },
        { id: "numerao", nome: "Números que afinam", como: "em números que afinam", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["degrade"] },
        { id: "horarios-antes", nome: "Horários antes dos passos", como: "com os horários antes dos passos", tipo: "texto", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "cartoes", nome: "Um cartão por passo", como: "com um cartão por passo", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
        { id: "bloco", nome: "No bloco de cor", como: "num bloco de cor", tipo: "passos", peso: 2, fundo: "cor", eixo: "esquerda", de: ["couro", "folhinha", "pente"] },
      ],
    },
    contato: {
      nome: "Contato",
      fotos: ["casa"],
      formatos: [
        { id: "ponta", nome: "Ponta da tira", como: "na ponta da tira", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["couro"] },
        { id: "pendurada", nome: "Folha pendurada", como: "numa folha pendurada", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "centro", de: ["folhinha"], pede: { fotos: { casa: LARGA } } },
        { id: "espinha", nome: "Dados na espinha do pente", como: "na espinha do pente", tipo: "tabela", peso: 2, fundo: "cor", eixo: "esquerda", de: ["pente"], pede: { fotos: { casa: LARGA } } },
        { id: "foto-depois", nome: "Dados e depois a foto", como: "com a foto depois dos dados", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["degrade", "folhinha"], pede: { fotos: { casa: LARGA } } },
        { id: "foto-antes", nome: "Foto larga e depois os dados", como: "com a foto antes dos dados", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", de: ["couro", "pente", "degrade"], pede: { fotos: { casa: LARGA } } },
        { id: "linhas", nome: "Dados em linhas", como: "com os dados em linhas", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda" },
      ],
    },
  },
  original: {
    couro: { hero: "tira", agendamentoRapido: "cinta", filosofia: "lista", servicos: "pesponto", equipe: "etiquetas", ritual: "frase", depoimentos: "lista", agendamento: "furos", contato: "ponta" },
    folhinha: { hero: "folha", agendamentoRapido: "vermelha", filosofia: "fases", servicos: "folhas", equipe: "folhinhas", ritual: "rasgada", depoimentos: "cartoes", agendamento: "caneta", contato: "pendurada" },
    pente: { hero: "dentes", agendamentoRapido: "osso", filosofia: "barras", servicos: "dentes", equipe: "dentes", ritual: "gigante", depoimentos: "lista", agendamento: "regua", contato: "espinha" },
    degrade: { hero: "aparado", agendamentoRapido: "foto-depois", filosofia: "encolhe", servicos: "afina", equipe: "faixas", ritual: "aparada", depoimentos: "lista", agendamento: "numerao", contato: "foto-depois" },
  },
  acabamento: {
    canto: [
      { id: "reto", descricao: "Corte reto: ponta de tira, papel e espinha sem curva" },
      { id: "suave", descricao: "Ponta chanfrada na tira, canto aparado no papel, curva curta na foto" },
      { id: "redondo", descricao: "Ponta redonda, estampa em arco e foto bem curva" },
    ],
    divisoria: [
      { id: "fio", descricao: "Fio de costura, picote ou régua fina entre as seções", reprovado: { degrade: "os fios que caem de uma passada na outra já dividem" } },
      { id: "traco", descricao: "Traço curto e grosso na matéria da peça", reprovado: { degrade: "os fios que caem de uma passada na outra já dividem" } },
      { id: "faixa", descricao: "Uma seção sim, uma não, em outro tom", reprovado: { degrade: "o tom de cada seção já é a passada da máquina" } },
      { id: "nenhuma", descricao: "Sem nada entre as seções" },
    ],
    rotulo: [
      { id: "numerado", descricao: "Número da seção junto do título" },
      { id: "capsula", descricao: "Título dentro de uma placa cheia" },
      { id: "traco", descricao: "Barra grossa junto do título" },
    ],
    botao: [
      { id: "cheio", descricao: "Bloco cheio" },
      { id: "contorno", descricao: "Só a borda, grossa" },
      { id: "sublinhado", descricao: "Frase grande com sublinhado grosso", direcoes: ["sobria", "equilibrada"] },
    ],
    moldura: [
      { id: "nenhuma", descricao: "Foto sem moldura" },
      { id: "fio", descricao: "Costura, margem de papel ou borda de osso em volta da foto" },
    ],
  },
  ordens: [
    ["filosofia", "servicos", "equipe", "depoimentos", "agendamentoRapido", "ritual", "agendamento", "contato"],
    ["servicos", "filosofia", "agendamentoRapido", "equipe", "depoimentos", "ritual", "agendamento", "contato"],
    ["servicos", "agendamentoRapido", "equipe", "depoimentos", "agendamento", "filosofia", "ritual", "contato"],
    ["agendamentoRapido", "servicos", "equipe", "depoimentos", "filosofia", "ritual", "agendamento", "contato"],
    ["equipe", "servicos", "filosofia", "depoimentos", "agendamentoRapido", "ritual", "agendamento", "contato"],
    ["ritual", "servicos", "agendamentoRapido", "filosofia", "depoimentos", "equipe", "agendamento", "contato"],
    ["equipe", "servicos", "ritual", "agendamentoRapido", "filosofia", "depoimentos", "agendamento", "contato"],
    ["servicos", "equipe", "ritual", "depoimentos", "filosofia", "agendamentoRapido", "agendamento", "contato"],
    ["filosofia", "equipe", "servicos", "agendamentoRapido", "depoimentos", "ritual", "agendamento", "contato"],
    ["ritual", "equipe", "servicos", "filosofia", "depoimentos", "agendamentoRapido", "agendamento", "contato"],
  ],
  ordemOriginal: { couro: 0, folhinha: 1, pente: 2, degrade: 3 },
  papeis: { preco: ["servicos"] },
  reprovadas: [],
  alturas: alturas as unknown as ComposicaoDaSkin["alturas"],
  codigo: {
    prefixo: "BB",
    versoes: [
      {
        formatos: { hero: 17, agendamentoRapido: 7, filosofia: 8, servicos: 8, equipe: 8, ritual: 6, depoimentos: 4, agendamento: 7, contato: 6 },
        acabamento: { canto: 3, divisoria: 4, rotulo: 3, botao: 3, moldura: 2 },
        ordens: 10,
      },
    ],
  },
};
