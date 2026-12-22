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

export const ADVOCACIA_THEME_PRESETS: Theme[] = [ACERVO];
export const ADVOCACIA_COMPOSICAO_PADRAO = COMPOSICAO_ACERVO;
