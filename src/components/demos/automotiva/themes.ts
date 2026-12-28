import type { AutomotivaComposicao, Theme, ThemeFontes } from "@/lib/demos/types";

/**
 * Paleta, tipografia e composição das variantes da `automotiva-reflexo`.
 * Contrastes medidos em __tests__/automotiva-contrato.test.tsx: texto, texto
 * suave e destaque passam 4,5:1 nas três superfícies de cada variante.
 *
 * As fontes vêm de `--font-ea-display`/`--font-ea-corpo`, definidas pela
 * variante ativa (ver ./fontes.ts). Sem família mono: preço e número usam a
 * mesma letra do título, com algarismo tabular.
 */
const fontes = (reserva: string): ThemeFontes => {
  const display = `var(--font-ea-display), ${reserva}`;
  const corpo = "var(--font-ea-corpo), system-ui, sans-serif";
  return { display, corpo, mono: display, serif: corpo, decorativa: display, citacao: corpo, destaque: corpo };
};

/** Sem intro, sem efeito de fundo e sem LED: a foto já é a assinatura. */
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

const COMPOSICAO_FAROL: AutomotivaComposicao = {
  arte: "farol",
  abertura: "palco",
  servicos: "lista",
  resultado: "cena",
  processo: "luz",
  duvidas: "lateral",
  contato: "letreiro",
};

/** Farol (escuro): estúdio apagado, só o que a luz toca. Branco de xenônio e âmbar de seta. */
export const FAROL: Theme = {
  id: "farol",
  nome: "Farol (preto e luz fria)",
  ...BASE,
  heroTitulo: { ...BASE.heroTitulo, alinhamento: "centro" },
  paleta: {
    fundo: "#08090B",
    fundoAlt: "#0D0F12",
    fundoElevado: "#14171B",
    destaque: "#E3ECFA",
    destaqueInk: "#0A0C10",
    texto: "#EFF2F5",
    textoSuave: "#9CA6B0",
    borda: "#272C32",
    acentoSecundario: "#FF9A3C",
    acentoTerciario: "#A8C4FF",
  },
  fontes: fontes("'Arial Black', Arial, sans-serif"),
  automotiva: COMPOSICAO_FAROL,
};

/** Prancha (claro): folha de desenho técnico, grafite e lápis vermelhão. */
export const PRANCHA: Theme = {
  id: "prancha",
  nome: "Prancha (papel técnico e vermelhão)",
  ...BASE,
  densidade: "compacta",
  paleta: {
    fundo: "#E4E7E5",
    fundoAlt: "#D9DEDB",
    fundoElevado: "#F5F6F4",
    destaque: "#A52E16",
    destaqueInk: "#FFFFFF",
    texto: "#15191C",
    textoSuave: "#454F54",
    borda: "#A9B2AF",
    acentoSecundario: "#2B3237",
    acentoTerciario: "#6B777C",
  },
  fontes: fontes("'Arial Narrow', Arial, sans-serif"),
  automotiva: {
    arte: "prancha",
    abertura: "prancheta",
    servicos: "tabela",
    resultado: "pranchas",
    processo: "quadro",
    duvidas: "aberta",
    contato: "carimbo",
  },
};

/** Faixa (claro): a página tem a cor do carro, e a faixa que passa por ele desce até o fim. */
export const FAIXA: Theme = {
  id: "faixa",
  nome: "Faixa (ocre, marfim e bordô)",
  ...BASE,
  paleta: {
    fundo: "#D9981F",
    fundoAlt: "#E9B94F",
    fundoElevado: "#F8F0DE",
    destaque: "#6E1626",
    destaqueInk: "#F8F0DE",
    texto: "#2A0E14",
    textoSuave: "#4C2028",
    borda: "#2A0E14",
    // A faixa pintada no carro da foto (ver CORES_DA_FAIXA em ./artes.ts).
    acentoSecundario: "#EBDEC1",
    acentoTerciario: "#7B232D",
  },
  fontes: fontes("'Arial Black', Impact, sans-serif"),
  automotiva: {
    arte: "faixa",
    abertura: "pista",
    servicos: "placas",
    resultado: "triptico",
    processo: "numeros",
    duvidas: "blocos",
    contato: "campo",
  },
};

/** Gota (escuro): cosmética de pintura, verde profundo e água. */
export const GOTA: Theme = {
  id: "gota",
  nome: "Gota (verde profundo e água)",
  ...BASE,
  raio: "24px",
  densidade: "arejada",
  paleta: {
    fundo: "#04211B",
    fundoAlt: "#062A23",
    fundoElevado: "#0A3A30",
    destaque: "#BFEBDD",
    destaqueInk: "#04211B",
    texto: "#EAFBF4",
    textoSuave: "#A9D0C3",
    borda: "#1C584A",
    acentoSecundario: "#7FD8BD",
    acentoTerciario: "#1D8A71",
  },
  fontes: fontes("Georgia, serif"),
  automotiva: {
    arte: "gota",
    abertura: "lente",
    servicos: "carta",
    resultado: "gotas",
    processo: "camadas",
    duvidas: "central",
    contato: "convite",
  },
};

export const AUTOMOTIVA_COMPOSICAO_PADRAO = COMPOSICAO_FAROL;
