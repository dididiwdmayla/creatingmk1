import type { Theme } from "@/lib/demos/types";

/**
 * Paleta e tipografia das variantes da `estetica-estudio-nove`. O desenho de
 * cada uma mora em ./desenhos/. Contrastes medidos em
 * __tests__/estetica-contrato.test.tsx, inclusive nos tons derivados.
 *
 * `--font-es-display`/`--font-es-corpo` vêm do módulo da variante ativa
 * (./fontes.ts); só a dela é baixada.
 */
const BASE = {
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

function fontes(display: string, corpo: string, mono = corpo): Theme["fontes"] {
  return { display, corpo, mono, serif: display, decorativa: display, citacao: corpo, destaque: mono };
}

/** Dia (claro): papel pautado, tinta e âmbar. Valores do globals.css do material bruto, sem alterar. */
export const DIA: Theme = {
  id: "dia",
  nome: "Dia (papel pautado e âmbar)",
  ...BASE,
  raio: "0.5rem",
  paleta: {
    fundo: "#f3efe5",
    fundoAlt: "#eae4d7",
    fundoElevado: "#fffaf0",
    destaque: "#854b0a",
    destaqueInk: "#fff8eb",
    texto: "#25251f",
    textoSuave: "#5f5c54",
    borda: "#c9c0b0",
    acentoSecundario: "#ead8b9",
    acentoTerciario: "#68635b",
  },
  fontes: fontes(
    "var(--font-es-display), Arial, sans-serif",
    "var(--font-demo-instrument-sans), Arial, sans-serif",
    "var(--font-demo-plex-mono), 'Courier New', monospace",
  ),
  estetica: { desenho: "pauta" },
};

/** Leque (claro): rosa de esmalte, vinho e as cores do mostruário. */
export const LEQUE: Theme = {
  id: "leque",
  nome: "Leque (rosa de esmalte e vinho)",
  ...BASE,
  raio: "1.75rem",
  paleta: {
    fundo: "#f4bfcb",
    fundoAlt: "#f9d8df",
    fundoElevado: "#fff4f3",
    destaque: "#a00e3c",
    destaqueInk: "#fff4f3",
    texto: "#3b0a1e",
    textoSuave: "#642339",
    borda: "#d98a9e",
    acentoSecundario: "#f39a4a",
    acentoTerciario: "#1f5f5b",
  },
  fontes: fontes("var(--font-es-display), Georgia, serif", "var(--font-es-corpo), system-ui, sans-serif"),
  estetica: { desenho: "leque" },
};

/** Azulejo (claro, tom médio): verde-piscina, cobalto e o rejunte à vista. */
export const AZULEJO: Theme = {
  id: "azulejo",
  nome: "Azulejo (verde-piscina e cobalto)",
  ...BASE,
  raio: "0px",
  paleta: {
    fundo: "#8ccfbb",
    fundoAlt: "#a6dccb",
    fundoElevado: "#edf8f3",
    destaque: "#143a7b",
    destaqueInk: "#edf8f3",
    texto: "#07312b",
    textoSuave: "#1b4a42",
    borda: "#d9efe7",
    acentoSecundario: "#f5c23e",
    acentoTerciario: "#f0826a",
  },
  fontes: fontes("var(--font-es-display), 'Arial Black', sans-serif", "var(--font-es-corpo), system-ui, sans-serif"),
  estetica: { desenho: "azulejo" },
};

/** Toalha (escuro): azul-profundo, algodão e as listras tecidas. */
export const TOALHA: Theme = {
  id: "toalha",
  nome: "Toalha (azul-profundo e algodão)",
  ...BASE,
  raio: "0.75rem",
  densidade: "arejada",
  heroTitulo: { ...BASE.heroTitulo, alinhamento: "centro" },
  paleta: {
    fundo: "#14334d",
    fundoAlt: "#193d5b",
    fundoElevado: "#204766",
    destaque: "#f3b49b",
    destaqueInk: "#14334d",
    texto: "#eef3f1",
    textoSuave: "#c3d3da",
    borda: "#416683",
    acentoSecundario: "#94cad1",
    acentoTerciario: "#e3cf96",
  },
  fontes: fontes("var(--font-es-display), 'Gill Sans', sans-serif", "var(--font-demo-hanken), system-ui, sans-serif"),
  estetica: { desenho: "toalha" },
};
