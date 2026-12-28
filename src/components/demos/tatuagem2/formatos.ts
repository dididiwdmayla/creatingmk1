import type { ComposicaoDaSkin } from "@/lib/demos/composicao/types";
import type { PigmentoTokens, Theme } from "@/lib/demos/types";

import alturas from "./alturas.json";

/**
 * O que a composição pode fazer com a `tatuagem-pigmento-vivo` (contrato em
 * `@/lib/demos/composicao`). Os desenhos já existiam em ./composicao.ts, um
 * conjunto por personalidade; aqui eles se misturam. Fonte, paleta e as três
 * manchas continuam da personalidade. O acabamento está em ./acabamento.ts.
 */
export const PIGMENTO_FORMATOS: ComposicaoDaSkin = {
  direcoes: ["sobria", "equilibrada", "marcante"],
  secoes: {
    hero: {
      nome: "Abertura",
      formatos: [
        { id: "mancha", nome: "Nome sobre mancha de cor", como: "com o nome sobre manchas de cor", tipo: "texto", peso: 2, fundo: "pagina", eixo: "esquerda", combina: ["nomes-curtos"] },
        { id: "sobreposicao", nome: "Nome com decalque", como: "com o nome e o decalque dele atrás", tipo: "texto", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "cartela", nome: "Três faixas de cor", como: "com três faixas de cor em cima do nome", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["nomes-longos"] },
        { id: "medalhao", nome: "Nome em medalhão", como: "com o nome dentro de um medalhão", tipo: "citacao", peso: 3, fundo: "pagina", eixo: "centro", pede: { nomeMax: 24 }, combina: ["nomes-curtos"] },
        { id: "banho", nome: "Tela inteira de cor", como: "com a tela inteira na cor do estúdio", tipo: "texto", peso: 3, fundo: "cor", eixo: "esquerda", combina: ["nomes-curtos"] },
        { id: "discos", nome: "Três formas de tinta", como: "com três formas de tinta embaixo do nome", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda" },
      ],
    },
    manifesto: {
      nome: "Manifesto",
      formatos: [
        { id: "circulo", nome: "Dentro de um círculo", como: "dentro de um círculo de cor", tipo: "citacao", peso: 3, fundo: "pagina", eixo: "centro" },
        { id: "grifo", nome: "Grifado", como: "em letra grande, grifada", tipo: "texto", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "pilha", nome: "Folhas empilhadas", como: "sobre folhas empilhadas", tipo: "citacao", peso: 2, fundo: "pagina", eixo: "centro" },
        { id: "carta", nome: "Carta à mão", como: "em carta escrita à mão", tipo: "citacao", peso: 2, fundo: "pagina", eixo: "esquerda", fonte: "manuscrita" },
      ],
    },
    estilos: {
      nome: "Estilos",
      formatos: [
        { id: "mostruario", nome: "Cartões iguais", como: "em cartões iguais", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
        { id: "bento", nome: "Um grande e os outros em volta", como: "com um grande e os outros em volta", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda" },
        { id: "paleta", nome: "Três formas de tinta", como: "em discos de tinta", tipo: "grade", peso: 2, fundo: "pagina", eixo: "centro" },
        { id: "baralho", nome: "Cartas sobrepostas", como: "em cartas sobrepostas", tipo: "texto", peso: 2, fundo: "pagina", eixo: "esquerda", fonte: "manuscrita" },
      ],
    },
    investimento: {
      nome: "Preços",
      lista: "servicos",
      formatos: [
        { id: "gotas", nome: "Manchas com o preço grande", como: "em manchas, com o preço grande", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda", pede: { itens: { min: 2, max: 6 } }, combina: ["com-preco", "poucos-itens"] },
        { id: "regua", nome: "Régua de preço", como: "em régua, do menor ao maior preço", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", pede: { itens: { min: 3, max: 10 }, precos: 3 }, combina: ["com-preco"] },
        { id: "etiquetas", nome: "Etiquetas penduradas", como: "em etiquetas penduradas", tipo: "grade", peso: 2, fundo: "alto", eixo: "esquerda", pede: { itens: { min: 2, max: 9 } }, combina: ["poucos-itens", "nomes-curtos"] },
        { id: "selos", nome: "Lista com selo de preço", como: "em lista, com o preço em selo", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true, combina: ["muitos-itens", "com-descricao"] },
      ],
    },
    portfolio: {
      nome: "Portfólio",
      fotos: ["portfolio-1", "portfolio-2", "portfolio-3", "portfolio-4", "portfolio-5", "portfolio-6", "portfolio-7", "portfolio-8"],
      formatos: [
        { id: "trilha", nome: "Trilha que corre de lado", como: "em trilha que corre de lado", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"] },
        { id: "vitrine", nome: "Uma peça grande e as outras em volta", como: "com uma peça grande e as outras em volta", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", densa: true },
        { id: "manchas", nome: "Recortes grandes", como: "em recortes grandes, dois a dois", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"] },
        { id: "mesa", nome: "Fotos soltas na mesa", como: "em fotos soltas, como na mesa do estúdio", tipo: "foto", peso: 1, fundo: "pagina", eixo: "esquerda" },
      ],
    },
    artistas: {
      nome: "Artistas",
      formatos: [
        { id: "assinaturas", nome: "Com o rabisco de cada um", como: "com o rabisco de cada um", tipo: "texto", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "monogramas", nome: "Iniciais em círculo", como: "com as iniciais em círculo", tipo: "grade", peso: 2, fundo: "pagina", eixo: "centro" },
        { id: "bandeiras", nome: "Faixas de cor", como: "em faixas de cor, uma por artista", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda" },
        { id: "livro", nome: "Verbetes", como: "em verbetes, um por linha", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true, fonte: "manuscrita" },
      ],
    },
    depoimentos: {
      nome: "Depoimentos",
      lista: "depoimentos",
      someVazia: true,
      formatos: [
        { id: "bilhetes", nome: "Bilhetes colados", como: "em bilhetes colados", tipo: "citacao", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "conversa", nome: "Conversa", como: "em balões de conversa", tipo: "citacao", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "coro", nome: "Letra grande, lado a lado", como: "em letra grande, lado a lado", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda" },
        { id: "caderno", nome: "Caderno pautado", como: "em folha de caderno", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true, fonte: "manuscrita" },
      ],
    },
    processo: {
      nome: "Processo",
      formatos: [
        { id: "onda", nome: "Etapas na onda", como: "em etapas ligadas por uma onda", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "camadas", nome: "Folhas em cascata", como: "em folhas, uma sobre a outra", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "quadrinhos", nome: "Quadrinhos", como: "em quadrinhos", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda" },
        { id: "ciclo", nome: "Ciclo", como: "em ciclo", tipo: "passos", peso: 1, fundo: "pagina", eixo: "centro" },
      ],
    },
    faq: {
      nome: "Dúvidas",
      feminino: true,
      formatos: [
        { id: "acordeao", nome: "Abre e fecha", como: "em perguntas que abrem e fecham", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "fichas", nome: "Fichas", como: "em fichas, com as respostas à vista", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
        { id: "manchete", nome: "Perguntas em manchete", como: "com a pergunta em manchete", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda" },
        { id: "respostas", nome: "Texto corrido", como: "em texto corrido", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
      ],
    },
    agendar: {
      nome: "Chamada final",
      feminino: true,
      formatos: [
        { id: "gota", nome: "Campo de cor com forma no centro", como: "em campo de cor, com a frase no centro", tipo: "texto", peso: 2, fundo: "cor", eixo: "centro" },
        { id: "talao", nome: "Talão", como: "em talão de destacar", tipo: "tabela", peso: 2, fundo: "cor", eixo: "esquerda" },
        { id: "diagonal", nome: "Faixa inclinada", como: "em faixa inclinada de cor", tipo: "texto", peso: 2, fundo: "cor", eixo: "esquerda" },
        { id: "postal", nome: "Cartão-postal", como: "em cartão-postal", tipo: "citacao", peso: 1, fundo: "alto", eixo: "centro" },
      ],
    },
    contato: {
      nome: "Contato",
      formatos: [
        { id: "assinatura", nome: "Nome inclinado e traço", como: "com o nome inclinado e um traço", tipo: "texto", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "recibo", nome: "Recibo", como: "em recibo", tipo: "tabela", peso: 1, fundo: "alto", eixo: "esquerda" },
        { id: "letreiro", nome: "Nome em letreiro", como: "com o nome em letreiro", tipo: "lista", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "colofao", nome: "Fecho no centro", como: "no centro, como o fim de um livro", tipo: "citacao", peso: 1, fundo: "pagina", eixo: "centro", fonte: "manuscrita" },
      ],
    },
  },
  original: {
    aquarela: { hero: "mancha", manifesto: "circulo", estilos: "mostruario", investimento: "gotas", portfolio: "trilha", artistas: "assinaturas", depoimentos: "bilhetes", processo: "onda", faq: "acordeao", agendar: "gota", contato: "assinatura" },
    boreal: { hero: "sobreposicao", manifesto: "grifo", estilos: "bento", investimento: "regua", portfolio: "vitrine", artistas: "monogramas", depoimentos: "conversa", processo: "camadas", faq: "fichas", agendar: "talao", contato: "recibo" },
    "meia-noite": { hero: "cartela", manifesto: "pilha", estilos: "paleta", investimento: "etiquetas", portfolio: "manchas", artistas: "bandeiras", depoimentos: "coro", processo: "quadrinhos", faq: "manchete", agendar: "diagonal", contato: "letreiro" },
    terra: { hero: "medalhao", manifesto: "carta", estilos: "baralho", investimento: "selos", portfolio: "mesa", artistas: "livro", depoimentos: "caderno", processo: "ciclo", faq: "respostas", agendar: "postal", contato: "colofao" },
  },
  acabamento: {
    canto: [
      { id: "reto", descricao: "Papel de decalque cortado na régua" },
      { id: "suave", descricao: "Ficha de estúdio: 16 px de curva nas caixas, nas fotos e no botão" },
      { id: "redondo", descricao: "Gota de tinta: curvas grandes e desiguais, botão em cápsula" },
    ],
    divisoria: [
      { id: "fio", descricao: "Linha ondulada, de agulha" },
      { id: "traco", descricao: "Três toques de tinta lado a lado, nas cores da casa" },
      { id: "faixa", descricao: "Uma seção sim, uma não, em papel tingido" },
      { id: "nenhuma", descricao: "Só o branco entre as seções" },
    ],
    rotulo: [
      { id: "numerado", descricao: "Número grande de catálogo antes do nome" },
      { id: "capsula", descricao: "Etiqueta de frasco, cheia de cor" },
      { id: "italico", descricao: "Anotação à mão, como na margem do desenho", fonte: "manuscrita" },
      { id: "traco", descricao: "Pincelada grossa na frente do nome" },
    ],
    botao: [
      { id: "cheio", descricao: "Bloco cheio, na cor do texto" },
      { id: "contorno", descricao: "Só a borda, grossa" },
      { id: "sublinhado", descricao: "Frase com sublinhado grosso e seta" },
    ],
    moldura: [
      { id: "nenhuma", descricao: "Foto sem moldura" },
      { id: "arco", descricao: "Foto em arco, como nicho" },
      { id: "fio", descricao: "Contorno deslocado, como decalque fora do lugar" },
    ],
  },
  ordens: [
    ["manifesto", "estilos", "investimento", "portfolio", "artistas", "depoimentos", "processo", "faq", "agendar", "contato"],
    ["portfolio", "processo", "faq", "depoimentos", "investimento", "artistas", "estilos", "manifesto", "agendar", "contato"],
    ["estilos", "portfolio", "artistas", "investimento", "manifesto", "depoimentos", "faq", "processo", "agendar", "contato"],
    ["manifesto", "depoimentos", "portfolio", "processo", "artistas", "faq", "investimento", "estilos", "agendar", "contato"],
    ["portfolio", "estilos", "investimento", "manifesto", "artistas", "depoimentos", "processo", "faq", "agendar", "contato"],
    ["manifesto", "portfolio", "investimento", "artistas", "processo", "depoimentos", "estilos", "faq", "agendar", "contato"],
    ["portfolio", "depoimentos", "investimento", "estilos", "artistas", "manifesto", "processo", "faq", "agendar", "contato"],
    ["estilos", "investimento", "portfolio", "depoimentos", "processo", "artistas", "manifesto", "faq", "agendar", "contato"],
    ["artistas", "portfolio", "estilos", "investimento", "depoimentos", "manifesto", "processo", "faq", "agendar", "contato"],
    ["portfolio", "investimento", "processo", "estilos", "depoimentos", "artistas", "faq", "manifesto", "agendar", "contato"],
    ["manifesto", "portfolio", "depoimentos", "investimento", "estilos", "artistas", "processo", "faq", "agendar", "contato"],
  ],
  ordemOriginal: { aquarela: 0, boreal: 1, "meia-noite": 2, terra: 3 },
  papeis: { prova: ["portfolio"], preco: ["investimento"] },
  reprovadas: [
    { quando: { "acabamento.divisoria": "traco", "acabamento.rotulo": "traco" }, motivo: "dois traços de tinta, um em cima do outro" },
  ],
  alturas: alturas as unknown as ComposicaoDaSkin["alturas"],
  codigo: {
    prefixo: "PV",
    versoes: [
      {
        formatos: { hero: 6, manifesto: 4, estilos: 4, investimento: 4, portfolio: 4, artistas: 4, depoimentos: 4, processo: 4, faq: 4, agendar: 4, contato: 4 },
        acabamento: { canto: 3, divisoria: 4, rotulo: 4, botao: 3, moldura: 3 },
        ordens: 11,
      },
    ],
  },
};

/** Os formatos escolhidos viram o objeto que o Skin já lia. As manchas são da personalidade. */
export function comporPigmento(theme: Theme): Theme {
  if (!theme.composicao || !theme.pigmento) return theme;
  const { hero, ...resto } = theme.composicao.formatos;
  return { ...theme, pigmento: { ...theme.pigmento, ...resto, abertura: hero } as PigmentoTokens };
}
