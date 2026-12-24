import type { Theme } from "@/lib/demos/types";

/**
 * Paleta e tipografia das variantes da `barbearia-editorial`. O desenho de
 * cada uma mora em ./desenhos/. Contrastes medidos em
 * src/lib/demos/__tests__/barbearia-contrato.test.tsx.
 *
 * `--font-be-display`/`--font-be-corpo` vêm do módulo da variante ativa
 * (./fontes.ts); só a dela é baixada.
 */
const BASE = {
  densidade: "confortavel",
  animacao: "sutil",
  intro: false,
  hover: "lift",
  clique: "nenhum",
  fundoEfeito: "nenhum",
  heroTitulo: { fonte: "", escala: 1, espacamento: 0, alinhamento: "esquerda" },
  led: "desligado",
  ledEstilo: "barra",
} as const;

function fontes(display: string, corpo: string): Theme["fontes"] {
  return { display, corpo, mono: corpo, serif: display, decorativa: display, citacao: display, destaque: display };
}

/** Cadeira (escuro): couro sangue de boi, níquel e porcelana. */
export const CADEIRA: Theme = {
  id: "cadeira",
  nome: "Cadeira (couro sangue de boi e níquel)",
  ...BASE,
  raio: "8px",
  paleta: {
    fundo: "#2c0a0e",
    fundoAlt: "#3d1016",
    fundoElevado: "#541820",
    destaque: "#d5dbde",
    destaqueInk: "#2c0a0e",
    texto: "#f6ebe4",
    textoSuave: "#dcb9b2",
    borda: "#74303a",
    acentoSecundario: "#f3efe6",
    acentoTerciario: "#8b979d",
  },
  fontes: fontes("var(--font-be-display), 'Rockwell', serif", "var(--font-demo-hanken), system-ui, sans-serif"),
  barbearia: { desenho: "cadeira" },
};

/** Fachada (escuro): verde-garrafa, letra branca e um botão da cor de lâmpada acesa. */
export const FACHADA: Theme = {
  id: "fachada",
  nome: "Fachada (verde-garrafa e branco)",
  ...BASE,
  raio: "2px",
  clique: "pressao",
  paleta: {
    fundo: "#12402f",
    fundoAlt: "#0d3325",
    fundoElevado: "#1b5540",
    destaque: "#ffdca8",
    destaqueInk: "#0d3325",
    texto: "#f4f8f1",
    textoSuave: "#c3d8cb",
    borda: "#3c7560",
    acentoSecundario: "#ffdca8",
    acentoTerciario: "#8fc4a6",
  },
  fontes: fontes("var(--font-be-display), 'Arial Black', sans-serif", "var(--font-demo-instrument-sans), system-ui, sans-serif"),
  barbearia: { desenho: "fachada" },
};

/** Tabela (claro): branco, régua preta e azul-claro. */
export const TABELA: Theme = {
  id: "tabela",
  nome: "Tabela (branco, preto e azul-claro)",
  ...BASE,
  raio: "0px",
  clique: "pressao",
  hover: "brilho",
  paleta: {
    fundo: "#ffffff",
    fundoAlt: "#eef2f5",
    fundoElevado: "#ffffff",
    destaque: "#11161b",
    destaqueInk: "#ffffff",
    texto: "#11161b",
    textoSuave: "#46525c",
    borda: "#11161b",
    acentoSecundario: "#a6d2f5",
    acentoTerciario: "#2c6da3",
  },
  fontes: fontes("var(--font-be-display), 'Arial Black', sans-serif", "var(--font-be-display), system-ui, sans-serif"),
  barbearia: { desenho: "tabela" },
};

/** Rolo (claro, tom médio): lona mostarda, jeans e algodão cru. */
export const ROLO: Theme = {
  id: "rolo",
  nome: "Rolo (lona mostarda e jeans)",
  ...BASE,
  raio: "4px",
  paleta: {
    fundo: "#d99b36",
    fundoAlt: "#e2ab4e",
    fundoElevado: "#f6e8c8",
    destaque: "#1c3252",
    destaqueInk: "#f8edd2",
    texto: "#1f1608",
    textoSuave: "#3f2c0c",
    borda: "#a56f1a",
    acentoSecundario: "#7f3518",
    acentoTerciario: "#f6e8c8",
  },
  fontes: fontes("var(--font-be-display), 'Courier New', serif", "var(--font-be-corpo), system-ui, sans-serif"),
  barbearia: { desenho: "rolo" },
};
