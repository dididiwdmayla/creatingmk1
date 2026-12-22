import type { AdvocaciaComposicao, Theme, ThemeFontes } from "@/lib/demos/types";

/**
 * Paleta, tipografia e composição das variantes da `advocacia-acervo`.
 * Contrastes medidos em __tests__/advocacia-contrato.test.tsx: texto, texto
 * suave e destaque passam 4,5:1 nas três superfícies de cada variante.
 */
const FONTES_ACERVO: ThemeFontes = {
  display: "var(--font-demo-bodoni-livro), 'Bodoni MT', Georgia, serif",
  corpo: "var(--font-demo-source-sans), system-ui, sans-serif",
  mono: "var(--font-demo-plex-mono), ui-monospace, monospace",
  serif: "var(--font-demo-bodoni-livro), 'Bodoni MT', Georgia, serif",
  decorativa: "var(--font-demo-bodoni-livro), 'Bodoni MT', Georgia, serif",
  citacao: "var(--font-demo-source-sans), system-ui, sans-serif",
  destaque: "var(--font-demo-plex-mono), ui-monospace, monospace",
};

/** Sem intro nem efeito: sobriedade é o caráter das quatro. */
const BASE = {
  raio: "0px",
  densidade: "confortavel",
  animacao: "sutil",
  intro: false,
  hover: "brilho",
  clique: "nenhum",
  fundoEfeito: "nenhum",
  heroTitulo: { fonte: "", escala: 1, espacamento: 0, alinhamento: "esquerda" },
  led: "desligado",
  ledEstilo: "barra",
} as const;

const COMPOSICAO_ACERVO: AdvocaciaComposicao = {
  tom: "escura",
  abertura: "gravura",
  areas: "grade",
  escritorio: "lado",
  metodo: "linha",
  artigos: "faixa",
  duvidas: "lateral",
  contato: "dupla",
};

/** Acervo (claro): biblioteca, gravura e papel — a conversão fiel do material bruto. */
export const ACERVO: Theme = {
  id: "acervo",
  nome: "Acervo (papel e verde)",
  ...BASE,
  paleta: {
    fundo: "#F7F5F0",
    fundoAlt: "#F2EFE9",
    fundoElevado: "#FCFBF8",
    destaque: "#1E3A2F",
    destaqueInk: "#F7F5F0",
    texto: "#1A1B1E",
    textoSuave: "#5A5A56",
    borda: "#D8D4CC",
    acentoSecundario: "#8FB3A2",
    acentoTerciario: "#6B5B3E",
  },
  fontes: FONTES_ACERVO,
  advocacia: COMPOSICAO_ACERVO,
};

/** Gabinete (escuro): tradicional, gravura clara e ouro velho sobre verde-garrafa. */
export const GABINETE: Theme = {
  id: "gabinete",
  nome: "Gabinete (verde-garrafa e ouro)",
  ...BASE,
  densidade: "arejada",
  heroTitulo: { ...BASE.heroTitulo, alinhamento: "centro" },
  paleta: {
    fundo: "#12211B",
    fundoAlt: "#172A22",
    fundoElevado: "#1D342A",
    destaque: "#C9B27A",
    destaqueInk: "#12211B",
    texto: "#EDE9DF",
    textoSuave: "#BBC0B2",
    borda: "#3A4D41",
    acentoSecundario: "#8FB3A2",
    acentoTerciario: "#A08A55",
  },
  fontes: {
    ...FONTES_ACERVO,
    display: "var(--font-demo-cormorant), Georgia, serif",
    serif: "var(--font-demo-cormorant), Georgia, serif",
    decorativa: "var(--font-demo-cormorant), Georgia, serif",
    mono: "var(--font-demo-source-sans), system-ui, sans-serif",
    destaque: "var(--font-demo-source-sans), system-ui, sans-serif",
  },
  advocacia: {
    tom: "clara",
    abertura: "eixo",
    areas: "indice",
    escritorio: "moldura",
    metodo: "alternada",
    artigos: "estante",
    duvidas: "central",
    contato: "cartao",
  },
};

/** Beca (escuro): vinho de toga, o nome em Bodoni gigante e quase nenhuma gravura. */
export const BECA: Theme = {
  id: "beca",
  nome: "Beca (vinho e rosa-seco)",
  ...BASE,
  densidade: "arejada",
  paleta: {
    fundo: "#3B1220",
    fundoAlt: "#451A28",
    fundoElevado: "#502231",
    destaque: "#E8B7A0",
    destaqueInk: "#2A0A15",
    texto: "#F6E9E4",
    textoSuave: "#DDC2BA",
    borda: "#6E3A49",
    acentoSecundario: "#C98A7A",
    acentoTerciario: "#F2D8CB",
  },
  fontes: {
    ...FONTES_ACERVO,
    mono: "var(--font-demo-source-sans), system-ui, sans-serif",
    destaque: "var(--font-demo-source-sans), system-ui, sans-serif",
  },
  advocacia: {
    tom: "clara",
    abertura: "assinatura",
    areas: "titulos",
    escritorio: "carta",
    metodo: "numerais",
    artigos: "destaque",
    duvidas: "aberta",
    contato: "frase",
  },
};

/** Cartório (claro): papel azulado de formulário, sem serifa, tudo em tabela. */
export const CARTORIO: Theme = {
  id: "cartorio",
  nome: "Cartório (azul de formulário)",
  ...BASE,
  densidade: "compacta",
  paleta: {
    fundo: "#DCE4EC",
    fundoAlt: "#CFD9E3",
    fundoElevado: "#EDF2F7",
    destaque: "#1F3E6B",
    destaqueInk: "#FFFFFF",
    texto: "#15202E",
    textoSuave: "#414E5F",
    borda: "#A3B2C2",
    acentoSecundario: "#8A2F3B",
    acentoTerciario: "#5C6F86",
  },
  fontes: {
    ...FONTES_ACERVO,
    display: "var(--font-demo-source-sans), system-ui, sans-serif",
    serif: "var(--font-demo-source-sans), system-ui, sans-serif",
    decorativa: "var(--font-demo-source-sans), system-ui, sans-serif",
  },
  advocacia: {
    tom: "escura",
    abertura: "ficha",
    areas: "tabela",
    escritorio: "quadro",
    metodo: "colunas",
    artigos: "protocolo",
    duvidas: "colunas",
    contato: "tarja",
  },
};

export const ADVOCACIA_THEME_PRESETS: Theme[] = [ACERVO, GABINETE, BECA, CARTORIO];
export const ADVOCACIA_COMPOSICAO_PADRAO = COMPOSICAO_ACERVO;
