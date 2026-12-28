import type { ComposicaoDaSkin } from "@/lib/demos/composicao/types";
import type { AdvocaciaComposicao, Theme } from "@/lib/demos/types";

import alturas from "./alturas.json";
import { ADVOCACIA_COMPOSICAO_PADRAO } from "./themes";

/**
 * O que a composição pode fazer com a `advocacia-acervo` (contrato em
 * `@/lib/demos/composicao`). Os desenhos já existiam em ./composicao.ts; aqui
 * cada um ganha nome de gente, peso, eixo e o que pede do comércio. O CSS do
 * acabamento está em ./acabamento.ts.
 *
 * Advocacia não tem direção Marcante: sobriedade é regra do ramo.
 */
export const ADVOCACIA_FORMATOS: ComposicaoDaSkin = {
  direcoes: ["sobria", "equilibrada"],
  secoes: {
    hero: {
      nome: "Abertura",
      fotos: ["hero"],
      formatos: [
        { id: "gravura", nome: "Nome e imagem ao lado", como: "com o nome e a imagem lado a lado", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"], pede: { fotos: { hero: { moldura: "pe" } } } },
        { id: "eixo", nome: "Tudo no eixo", como: "no eixo, com o nome entre filetes", tipo: "foto", peso: 2, fundo: "pagina", eixo: "centro", combina: ["nomes-curtos"], pede: { fotos: { hero: { moldura: "pe" } } } },
        { id: "assinatura", nome: "Nome gigante", como: "com o nome em letra gigante", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["sem-foto", "nomes-curtos"] },
        { id: "ficha", nome: "Ficha", como: "em ficha, com os dados à vista", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true, combina: ["nomes-longos"] },
        { id: "placa", nome: "Placa de cor", como: "com o nome numa placa de cor", tipo: "citacao", peso: 3, fundo: "cor", eixo: "centro" },
        { id: "ponta", nome: "Imagem de ponta a ponta", como: "com a imagem de ponta a ponta no alto", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", pede: { fotos: { hero: { moldura: "deitada" } } } },
      ],
    },
    areas: {
      nome: "Áreas",
      lista: "servicos",
      feminino: true,
      formatos: [
        { id: "grade", nome: "Grade", como: "em grade", tipo: "grade", peso: 2, fundo: "pagina", eixo: "esquerda", pede: { itens: { min: 2, max: 9 } }, combina: ["com-descricao"] },
        { id: "indice", nome: "Índice em duas colunas", como: "em índice de duas colunas", tipo: "lista", peso: 2, fundo: "pagina", eixo: "centro", pede: { itens: { min: 2 }, nomeMax: 34 }, combina: ["nomes-curtos"] },
        { id: "titulos", nome: "Títulos grandes", como: "em títulos grandes", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", pede: { itens: { max: 7 } }, combina: ["poucos-itens", "nomes-curtos"] },
        { id: "tabela", nome: "Tabela", como: "em tabela", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true, combina: ["muitos-itens"] },
      ],
    },
    escritorio: {
      nome: "O escritório",
      fotos: ["escritorio"],
      formatos: [
        { id: "lado", nome: "Texto e imagem ao lado", como: "com o texto de um lado e a imagem do outro", tipo: "foto", peso: 1, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"], pede: { fotos: { escritorio: { moldura: "deitada" } } } },
        { id: "moldura", nome: "Imagem em moldura", como: "com a imagem em moldura", tipo: "foto", peso: 2, fundo: "pagina", eixo: "centro", combina: ["foto-propria"] },
        { id: "carta", nome: "Carta", como: "em carta", tipo: "citacao", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["sem-foto"] },
        { id: "quadro", nome: "Quadro", como: "em quadro", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
      ],
    },
    metodo: {
      nome: "Como trabalhamos",
      formatos: [
        { id: "linha", nome: "Linha do tempo", como: "em linha do tempo", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "alternada", nome: "Linha no centro", como: "em linha do tempo no centro", tipo: "passos", peso: 2, fundo: "pagina", eixo: "centro" },
        { id: "numerais", nome: "Números grandes", como: "em números grandes", tipo: "passos", peso: 3, fundo: "pagina", eixo: "esquerda" },
        { id: "colunas", nome: "Quadro de etapas", como: "em quadro de etapas", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
      ],
    },
    artigos: {
      nome: "Artigos",
      formatos: [
        { id: "faixa", nome: "Faixa de cor", como: "em faixa de cor", tipo: "grade", peso: 3, fundo: "cor", eixo: "esquerda" },
        { id: "estante", nome: "Lista com gravura", como: "em lista, com a gravura ao lado", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "destaque", nome: "Um em destaque", como: "com um em destaque", tipo: "texto", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "protocolo", nome: "Lista corrida", como: "em lista corrida", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
      ],
    },
    duvidas: {
      nome: "Dúvidas",
      feminino: true,
      formatos: [
        { id: "lateral", nome: "Abre e fecha", como: "em perguntas que abrem e fecham", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "central", nome: "Abre e fecha, no centro", como: "no centro, em perguntas que abrem e fecham", tipo: "lista", peso: 2, fundo: "pagina", eixo: "centro" },
        { id: "aberta", nome: "Perguntas grandes", como: "com a pergunta em letra grande", tipo: "texto", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "colunas", nome: "Tudo à vista", como: "com as respostas à vista", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda" },
      ],
    },
    contato: {
      nome: "Contato",
      formatos: [
        { id: "dupla", nome: "Duas colunas", como: "em duas colunas", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "cartao", nome: "Cartão no centro", como: "em cartão no centro", tipo: "texto", peso: 1, fundo: "pagina", eixo: "centro" },
        { id: "frase", nome: "Frase grande", como: "em frase grande", tipo: "citacao", peso: 3, fundo: "cor", eixo: "esquerda" },
        { id: "tarja", nome: "Tarja", como: "em tarja", tipo: "tabela", peso: 1, fundo: "cor", eixo: "esquerda" },
      ],
    },
  },
  original: {
    acervo: { hero: "gravura", areas: "grade", escritorio: "lado", metodo: "linha", artigos: "faixa", duvidas: "lateral", contato: "dupla" },
    gabinete: { hero: "eixo", areas: "indice", escritorio: "moldura", metodo: "alternada", artigos: "estante", duvidas: "central", contato: "cartao" },
    beca: { hero: "assinatura", areas: "titulos", escritorio: "carta", metodo: "numerais", artigos: "destaque", duvidas: "aberta", contato: "frase" },
    cartorio: { hero: "ficha", areas: "tabela", escritorio: "quadro", metodo: "colunas", artigos: "protocolo", duvidas: "colunas", contato: "tarja" },
  },
  acabamento: {
    canto: [
      { id: "reto", descricao: "Papel cortado na guilhotina: caixa, botão e etiqueta sem curva" },
      { id: "suave", descricao: "Cartão de visita: cantos de 14 px nas caixas e 10 px no botão" },
      { id: "redondo", descricao: "Etiqueta de arquivo: caixa bem arredondada e botão em cápsula", direcoes: ["equilibrada"] },
    ],
    divisoria: [
      { id: "fio", descricao: "Filete de livro, na cor do texto" },
      { id: "traco", descricao: "Traço curto e grosso, na cor do site, no eixo do texto" },
      { id: "faixa", descricao: "Uma seção sim, uma não, em papel tingido" },
      { id: "nenhuma", descricao: "Só o branco entre as seções" },
    ],
    rotulo: [
      { id: "numerado", descricao: "Número grande de capítulo antes do nome" },
      { id: "capsula", descricao: "Etiqueta com borda", direcoes: ["equilibrada"] },
      { id: "italico", descricao: "Itálico de livro, sem caixa-alta", fonte: "italico" },
      { id: "traco", descricao: "Traço comprido na frente do nome" },
    ],
    botao: [
      { id: "cheio", descricao: "Bloco na cor do site" },
      { id: "contorno", descricao: "Só a borda, grossa" },
      { id: "sublinhado", descricao: "Frase com sublinhado grosso e seta" },
    ],
    moldura: [
      { id: "nenhuma", descricao: "Imagem sem moldura" },
      { id: "arco", descricao: "Nicho em arco, de fachada antiga" },
      { id: "fio", descricao: "Passe-partout: fio deslocado atrás da imagem" },
    ],
  },
  ordens: [
    ["areas", "escritorio", "metodo", "artigos", "duvidas", "contato"],
    ["escritorio", "areas", "metodo", "artigos", "duvidas", "contato"],
    ["escritorio", "metodo", "areas", "artigos", "duvidas", "contato"],
    ["areas", "escritorio", "metodo", "duvidas", "artigos", "contato"],
    ["areas", "metodo", "escritorio", "duvidas", "artigos", "contato"],
    ["areas", "duvidas", "escritorio", "metodo", "artigos", "contato"],
    ["metodo", "areas", "escritorio", "artigos", "duvidas", "contato"],
    ["escritorio", "areas", "duvidas", "metodo", "artigos", "contato"],
    ["areas", "metodo", "artigos", "escritorio", "duvidas", "contato"],
  ],
  ordemOriginal: { acervo: 0, gabinete: 1, beca: 2, cartorio: 3 },
  // Sem preço nem depoimento por regra do ramo: o que precisa vir cedo são as áreas.
  papeis: { preco: ["areas"] },
  reprovadas: [
    { quando: { "acabamento.divisoria": "traco", "acabamento.rotulo": "traco" }, motivo: "dois traços, um em cima do outro" },
  ],
  alturas: alturas as unknown as ComposicaoDaSkin["alturas"],
  codigo: {
    prefixo: "AD",
    versoes: [
      {
        formatos: { hero: 6, areas: 4, escritorio: 4, metodo: 4, artigos: 4, duvidas: 4, contato: 4 },
        acabamento: { canto: 3, divisoria: 4, rotulo: 4, botao: 3, moldura: 3 },
        ordens: 9,
      },
    ],
  },
};

/** Os formatos escolhidos viram o objeto que o Skin já lia. O tom da gravura é da paleta. */
export function comporAdvocacia(theme: Theme): Theme {
  if (!theme.composicao) return theme;
  const { hero, ...resto } = theme.composicao.formatos;
  return {
    ...theme,
    advocacia: {
      ...(theme.advocacia ?? ADVOCACIA_COMPOSICAO_PADRAO),
      ...resto,
      abertura: hero,
    } as AdvocaciaComposicao,
  };
}
