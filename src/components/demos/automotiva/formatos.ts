import type { ComposicaoDaSkin } from "@/lib/demos/composicao/types";
import type { AutomotivaComposicao, Theme } from "@/lib/demos/types";

import alturas from "./alturas.json";
import { AUTOMOTIVA_COMPOSICAO_PADRAO } from "./themes";

/**
 * O que a composição pode fazer com a `automotiva-reflexo` (contrato em
 * `@/lib/demos/composicao`). A FOTO, a letra e a cor continuam da
 * personalidade (`AutomotivaComposicao.arte`); o que troca é o desenho de cada
 * seção (./composicao.ts) e o acabamento (./acabamento.ts).
 */
export const AUTOMOTIVA_FORMATOS: ComposicaoDaSkin = {
  direcoes: ["sobria", "equilibrada", "marcante"],
  secoes: {
    hero: {
      nome: "Abertura",
      fotos: ["hero"],
      formatos: [
        { id: "palco", nome: "Foto larga no centro", como: "com a foto larga debaixo do nome", tipo: "foto", peso: 3, fundo: "pagina", eixo: "centro", combina: ["foto-propria"], pede: { fotos: { hero: { moldura: "deitada" } } } },
        { id: "prancheta", nome: "Quadro", como: "em quadro, com nome, foto e dados em campos", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda", densa: true, combina: ["nomes-curtos"], pede: { fotos: { hero: { moldura: "deitada" } } } },
        { id: "pista", nome: "Nome gigante e foto do lado", como: "com o nome em letra gigante e a foto do lado", tipo: "texto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["nomes-curtos", "sem-foto"] },
        { id: "lente", nome: "Foto primeiro", como: "com a foto antes do nome", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria", "nomes-longos"] },
        { id: "bloco", nome: "Nome num bloco de cor", como: "com o nome num bloco de cor e a foto embaixo", tipo: "citacao", peso: 3, fundo: "cor", eixo: "esquerda", pede: { fotos: { hero: { moldura: "deitada" } } } },
        { id: "vertical", nome: "Nome de pé, ao lado da foto", como: "com o nome de pé, ao lado da foto", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria", "nomes-curtos"], pede: { nomeMax: 14, fotos: { hero: { moldura: "pe" } } } },
      ],
    },
    servicos: {
      nome: "Serviços",
      lista: "servicos",
      formatos: [
        { id: "lista", nome: "Lista", como: "em lista", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda", combina: ["muitos-itens", "com-descricao"] },
        { id: "tabela", nome: "Tabela", como: "em tabela", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true, combina: ["muitos-itens", "com-preco"] },
        { id: "placas", nome: "Placas com o preço grande", como: "em placas, com o preço em destaque", tipo: "grade", peso: 3, fundo: "pagina", eixo: "esquerda", pede: { itens: { min: 2, max: 9 } }, combina: ["com-preco", "poucos-itens"] },
        { id: "carta", nome: "Carta no centro", como: "em carta, no centro", tipo: "texto", peso: 2, fundo: "alto", eixo: "centro", pede: { itens: { min: 2, max: 8 } }, combina: ["poucos-itens", "nomes-curtos"] },
      ],
    },
    resultado: {
      nome: "Resultado",
      fotos: ["pintura", "roda", "interior"],
      formatos: [
        { id: "cena", nome: "Uma foto grande e duas ao lado", como: "com uma foto grande e duas menores", tipo: "foto", peso: 3, fundo: "pagina", eixo: "esquerda", combina: ["foto-propria"], pede: { fotos: { pintura: { moldura: "deitada" }, roda: { moldura: "deitada" }, interior: { moldura: "deitada" } } } },
        { id: "pranchas", nome: "Três fotos com ficha", como: "em três fotos com ficha embaixo", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
        { id: "triptico", nome: "Três fotos em pé", como: "em três fotos em pé", tipo: "foto", peso: 2, fundo: "pagina", eixo: "esquerda", pede: { fotos: { pintura: { moldura: "pe" }, roda: { moldura: "pe" }, interior: { moldura: "pe" } } } },
        { id: "gotas", nome: "Fotos em círculo", como: "com as fotos em círculo", tipo: "foto", peso: 2, fundo: "pagina", eixo: "centro" },
      ],
    },
    processo: {
      nome: "Como funciona",
      formatos: [
        { id: "luz", nome: "Etapas em fio", como: "em etapas ligadas por um fio", tipo: "passos", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "quadro", nome: "Quadro numerado", como: "em quadro numerado", tipo: "tabela", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
        { id: "numeros", nome: "Números em círculo", como: "em números grandes", tipo: "passos", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "camadas", nome: "Camadas", como: "em camadas, uma sobre a outra", tipo: "passos", peso: 3, fundo: "pagina", eixo: "esquerda" },
      ],
    },
    duvidas: {
      nome: "Dúvidas",
      feminino: true,
      formatos: [
        { id: "lateral", nome: "Abre e fecha", como: "em perguntas que abrem e fecham", tipo: "lista", peso: 1, fundo: "pagina", eixo: "esquerda" },
        { id: "aberta", nome: "Tudo à vista", como: "com as respostas à vista", tipo: "grade", peso: 1, fundo: "pagina", eixo: "esquerda", densa: true },
        { id: "blocos", nome: "Faixas grossas", como: "em faixas grossas que abrem e fecham", tipo: "lista", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "central", nome: "Abre e fecha, no centro", como: "no centro, em perguntas que abrem e fecham", tipo: "lista", peso: 1, fundo: "pagina", eixo: "centro" },
      ],
    },
    contato: {
      nome: "Contato",
      formatos: [
        { id: "letreiro", nome: "Frase grande", como: "em frase grande", tipo: "texto", peso: 2, fundo: "alto", eixo: "esquerda" },
        { id: "carimbo", nome: "Quadro escuro e dados", como: "em quadro, com os dados ao lado", tipo: "tabela", peso: 2, fundo: "pagina", eixo: "esquerda" },
        { id: "campo", nome: "Campo de cor", como: "em campo de cor", tipo: "citacao", peso: 3, fundo: "cor", eixo: "esquerda" },
        { id: "convite", nome: "Convite no centro", como: "em convite, no centro", tipo: "texto", peso: 2, fundo: "alto", eixo: "centro" },
      ],
    },
  },
  original: {
    farol: { hero: "palco", servicos: "lista", resultado: "cena", processo: "luz", duvidas: "lateral", contato: "letreiro" },
    prancha: { hero: "prancheta", servicos: "tabela", resultado: "pranchas", processo: "quadro", duvidas: "aberta", contato: "carimbo" },
    faixa: { hero: "pista", servicos: "placas", resultado: "triptico", processo: "numeros", duvidas: "blocos", contato: "campo" },
    gota: { hero: "lente", servicos: "carta", resultado: "gotas", processo: "camadas", duvidas: "central", contato: "convite" },
  },
  acabamento: {
    canto: [
      { id: "reto", descricao: "Chapa cortada: tudo em ângulo" },
      { id: "suave", descricao: "Lataria: caixas, fotos e botão com 16 px de curva" },
      { id: "redondo", descricao: "Gota de água: curva grande e botão em cápsula" },
    ],
    divisoria: [
      { id: "fio", descricao: "Filete fino, da cor do texto" },
      { id: "traco", descricao: "Traço curto e grosso, na cor do site" },
      { id: "faixa", descricao: "Uma seção sim, uma não, em outro tom" },
      { id: "nenhuma", descricao: "Só o espaço entre as seções" },
    ],
    rotulo: [
      { id: "numerado", descricao: "Número grande ao lado do título" },
      { id: "capsula", descricao: "Título numa cápsula da cor do site", direcoes: ["equilibrada", "marcante"] },
      { id: "italico", descricao: "Título inclinado, de letreiro de corrida", fonte: "italico", direcoes: ["equilibrada", "marcante"] },
      { id: "traco", descricao: "Barra grossa na frente do título" },
    ],
    botao: [
      { id: "cheio", descricao: "Bloco na cor do site" },
      { id: "contorno", descricao: "Só a borda, grossa" },
      { id: "sublinhado", descricao: "Frase com sublinhado grosso e seta" },
    ],
    moldura: [
      { id: "nenhuma", descricao: "Foto sem moldura" },
      { id: "fio", descricao: "Fio deslocado atrás da foto" },
      { id: "sangrada", descricao: "Foto de ponta a ponta da tela" },
    ],
  },
  ordens: [
    ["servicos", "resultado", "processo", "duvidas", "contato"],
    ["resultado", "servicos", "processo", "duvidas", "contato"],
    ["processo", "servicos", "resultado", "duvidas", "contato"],
    ["servicos", "processo", "resultado", "duvidas", "contato"],
    ["resultado", "processo", "servicos", "duvidas", "contato"],
    ["servicos", "resultado", "duvidas", "processo", "contato"],
    ["resultado", "servicos", "duvidas", "processo", "contato"],
    ["processo", "resultado", "servicos", "duvidas", "contato"],
    ["servicos", "duvidas", "resultado", "processo", "contato"],
  ],
  ordemOriginal: { farol: 1, prancha: 0, faixa: 0, gota: 2 },
  papeis: { prova: ["resultado"], preco: ["servicos"] },
  reprovadas: [
    { quando: { "acabamento.divisoria": "traco", "acabamento.rotulo": "traco" }, motivo: "dois traços, um em cima do outro" },
  ],
  alturas: alturas as unknown as ComposicaoDaSkin["alturas"],
  codigo: {
    prefixo: "AU",
    versoes: [
      {
        formatos: { hero: 6, servicos: 4, resultado: 4, processo: 4, duvidas: 4, contato: 4 },
        acabamento: { canto: 3, divisoria: 4, rotulo: 4, botao: 3, moldura: 3 },
        ordens: 9,
      },
    ],
  },
};

/** Os formatos escolhidos viram o objeto que o Skin já lia. A foto é da personalidade. */
export function comporAutomotiva(theme: Theme): Theme {
  if (!theme.composicao) return theme;
  const { hero, ...resto } = theme.composicao.formatos;
  return {
    ...theme,
    automotiva: { ...(theme.automotiva ?? AUTOMOTIVA_COMPOSICAO_PADRAO), ...resto, abertura: hero } as AutomotivaComposicao,
  };
}
