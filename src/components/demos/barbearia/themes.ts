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

/** Espelho (escuro): parede azul-petróleo, vapor claro e cobre. */
export const ESPELHO: Theme = {
  id: "espelho",
  nome: "Espelho (azul-petróleo e vapor)",
  ...BASE,
  raio: "24px",
  heroTitulo: { ...BASE.heroTitulo, alinhamento: "centro" },
  paleta: {
    fundo: "#12343f",
    fundoAlt: "#173e4b",
    fundoElevado: "#1e4a58",
    destaque: "#f0b48c",
    destaqueInk: "#12262d",
    texto: "#f0f6f5",
    textoSuave: "#bfd3d6",
    borda: "#3b6976",
    acentoSecundario: "#dfe9e8",
    acentoTerciario: "#c47a4a",
  },
  fontes: fontes("var(--font-be-display), 'Segoe Print', cursive", "var(--font-be-corpo), system-ui, sans-serif"),
  barbearia: { desenho: "espelho" },
};

/** Espuma (claro): branco de sabão e verde mentolado. */
export const ESPUMA: Theme = {
  id: "espuma",
  nome: "Espuma (branco e verde mentolado)",
  ...BASE,
  raio: "12px",
  paleta: {
    fundo: "#f1f5f1",
    fundoAlt: "#e2eae4",
    fundoElevado: "#ffffff",
    destaque: "#0b6148",
    destaqueInk: "#f6fbf7",
    texto: "#08301f",
    textoSuave: "#3c5c4e",
    borda: "#b9cbc0",
    acentoSecundario: "#a9dcc6",
    acentoTerciario: "#d9482b",
  },
  fontes: fontes("var(--font-be-display), 'Arial Black', sans-serif", "var(--font-demo-instrument-sans), system-ui, sans-serif"),
  barbearia: { desenho: "espuma" },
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
