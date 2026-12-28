import type { ComposicaoDaSkin, Fatos, FormatoSecao, TipoFormato } from "../types";

/** Uma skin que só existe aqui: oito seções, duas personalidades, defeitos plantados. */

type Extra = Partial<FormatoSecao>;
const f = (id: string, tipo: TipoFormato, peso: 1 | 2 | 3, extra: Extra = {}): FormatoSecao => ({
  id,
  nome: id[0].toUpperCase() + id.slice(1),
  como: `em ${id}`,
  tipo,
  peso,
  fundo: "pagina",
  eixo: "esquerda",
  ...extra,
});

const FORMATOS: Record<string, FormatoSecao[]> = {
  hero: [
    f("cartaz", "foto", 3, { combina: ["foto-propria"], pede: { fotos: { hero: { moldura: "deitada" } } } }),
    f("retrato", "foto", 2, { pede: { fotos: { hero: { moldura: "pe", exige: true } } } }),
    f("letreiro", "texto", 2, { eixo: "centro", pede: { nomeMax: 18 }, combina: ["nomes-curtos"] }),
    f("ficha", "tabela", 1, { combina: ["nomes-longos", "sem-foto"] }),
    f("abertura5", "texto", 1),
  ],
  servicos: [
    f("lista", "lista", 1, { densa: true, combina: ["muitos-itens", "com-preco"] }),
    f("tabela", "tabela", 1, { densa: true, combina: ["com-preco"], reprovado: { noite: "contraste 4,3" } }),
    f("grade", "grade", 2, { pede: { itens: { min: 4, max: 9 } } }),
    f("cartoes", "grade", 3, { fundo: "cor", pede: { itens: { max: 6 } }, combina: ["poucos-itens"] }),
  ],
  galeria: [
    f("tira", "foto", 2, { combina: ["foto-propria"] }),
    f("mural", "grade", 3, { fundo: "alto", densa: true }),
    f("passo", "passos", 1),
    f("duo", "foto", 1, { direcoes: ["sobria", "equilibrada"] }),
  ],
  sobre: [
    f("carta", "texto", 2, { eixo: "centro", fundo: "alto" }),
    f("frase", "citacao", 3, { eixo: "centro", fundo: "cor" }),
    f("lado", "foto", 2),
    f("miudo", "texto", 1),
  ],
  processo: [
    f("linha", "passos", 2),
    f("numeros", "passos", 3, { fundo: "alto" }),
    f("colunas", "lista", 1, { densa: true }),
    f("quadro", "tabela", 1),
  ],
  depoimentos: [
    f("coro", "citacao", 3, { eixo: "centro" }),
    f("bilhetes", "grade", 2),
    f("fala", "citacao", 1),
    f("mesa", "lista", 1, { fundo: "alto" }),
  ],
  duvidas: [
    f("sanfona", "lista", 1),
    f("blocos", "grade", 1, { densa: true }),
    f("corrida", "texto", 1),
    f("central", "lista", 1, { eixo: "centro" }),
  ],
  contato: [
    f("cartao", "texto", 2, { eixo: "centro", fundo: "cor" }),
    f("rodape", "lista", 1),
    f("mapa", "foto", 2),
    f("convite", "citacao", 3, { eixo: "centro" }),
  ],
};

export const PERSONAS = ["dia", "noite"] as const;

const original = (i: number) =>
  Object.fromEntries(Object.entries(FORMATOS).map(([s, l]) => [s, l[i].id]));

const alturas = Object.fromEntries(
  PERSONAS.map((p) => [
    p,
    Object.fromEntries(
      Object.entries(FORMATOS).map(([s, l]) => [
        s,
        Object.fromEntries(l.map((x, i) => [x.id, [420 + i * 60, s === "servicos" ? 70 + i * 10 : 40] as const])),
      ]),
    ),
  ]),
);

export const DECL: ComposicaoDaSkin = {
  direcoes: ["sobria", "equilibrada", "marcante"],
  secoes: Object.fromEntries(
    Object.entries(FORMATOS).map(([id, formatos]) => [
      id,
      {
        formatos,
        ...(id === "servicos" && { lista: "servicos" as const, fotos: [] }),
        ...(id === "depoimentos" && { lista: "depoimentos" as const, someVazia: true }),
        ...(id === "hero" && { fotos: ["hero"] }),
        ...(id === "galeria" && { fotos: ["galeria-1", "galeria-2", "galeria-3"] }),
      },
    ]),
  ),
  original: { dia: original(0), noite: { ...original(1), servicos: "lista" } },
  acabamento: {
    canto: ["reto", "suave", "redondo"].map((id) => ({ id, descricao: id })),
    divisoria: ["fio", "traco", "faixa", "nenhuma"].map((id) => ({ id, descricao: id })),
    rotulo: ["numerado", "capsula", "italico", "traco"].map((id) => ({ id, descricao: id })),
    botao: ["cheio", "contorno", "sublinhado"].map((id) => ({ id, descricao: id })),
    moldura: ["nenhuma", "arco", "fio", "sangrada"].map((id) => ({
      id,
      descricao: id,
      ...(id === "arco" && { reprovado: { noite: "corta o rosto" } }),
    })),
  },
  ordens: [
    ["servicos", "galeria", "sobre", "processo", "depoimentos", "duvidas", "contato"],
    ["galeria", "servicos", "depoimentos", "sobre", "processo", "duvidas", "contato"],
    ["sobre", "galeria", "servicos", "processo", "depoimentos", "duvidas", "contato"],
    ["servicos", "sobre", "galeria", "depoimentos", "processo", "duvidas", "contato"],
    // Fere a regra 6 de propósito: nunca pode sair.
    ["sobre", "processo", "depoimentos", "duvidas", "galeria", "servicos", "contato"],
  ],
  ordemOriginal: { dia: 0, noite: 1 },
  papeis: { prova: ["galeria"], preco: ["servicos"] },
  reprovadas: [
    { quando: { hero: "cartaz", "acabamento.canto": "redondo" }, motivo: "a foto sai do quadro" },
  ],
  alturas,
  codigo: {
    prefixo: "SM",
    versoes: [
      {
        formatos: { hero: 5, servicos: 4, galeria: 4, sobre: 4, processo: 4, depoimentos: 4, duvidas: 4, contato: 4 },
        acabamento: { canto: 3, divisoria: 4, rotulo: 4, botao: 3, moldura: 4 },
        ordens: 5,
      },
    ],
  },
};

/** Comércio inventado a partir de um número, cobrindo os extremos. */
export function comercio(n: number): Fatos {
  const servicos = [3, 6, 9, 14, 4, 7][n % 6];
  const nome = ["Zé", "Ateliê Norte", "Escritório Albuquerque & Figueiredo de Oliveira", "Casa Bruma"][n % 4];
  const comPreco = n % 3 === 0 ? 0 : servicos;
  const propria = n % 5 !== 0;
  const semDepoimento = n % 7 === 0;
  const todas = ["servicos", "galeria", "sobre", "processo", "depoimentos", "duvidas", "contato"];
  return {
    nome,
    secoes: {
      hero: { itens: 0, nomeMax: 0, comPreco: 0, comDescricao: 0 },
      servicos: { itens: servicos, nomeMax: 12 + (n % 30), comPreco, comDescricao: n % 2 ? servicos : 0 },
      galeria: { itens: 6, nomeMax: 14, comPreco: 0, comDescricao: 6 },
      sobre: { itens: 0, nomeMax: 0, comPreco: 0, comDescricao: 0 },
      processo: { itens: 4, nomeMax: 16, comPreco: 0, comDescricao: 4 },
      depoimentos: { itens: semDepoimento ? 0 : 3, nomeMax: 12, comPreco: 0, comDescricao: 3 },
      duvidas: { itens: 5, nomeMax: 40, comPreco: 0, comDescricao: 5 },
      contato: { itens: 0, nomeMax: 0, comPreco: 0, comDescricao: 0 },
    },
    fotos: {
      hero: propria
        ? { propria: true, orientacao: (["pe", "deitada", "quadrada"] as const)[n % 3] }
        : { propria: false },
      "galeria-1": { propria },
      "galeria-2": { propria: n % 2 === 0 },
      "galeria-3": { propria: false },
    },
    visiveis: semDepoimento ? todas.filter((id) => id !== "depoimentos") : todas,
  };
}
