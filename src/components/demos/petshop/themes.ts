import type { Theme } from "@/lib/demos/types";

/**
 * Paleta e tipografia das variantes da skin de pet shop. O desenho de cada
 * uma mora em ./desenhos/. Contrastes conferidos em
 * __tests__/petshop-contrato.test.tsx.
 *
 * `destaque` só pinta superfície, sempre com `destaqueInk` por cima: o
 * operador pode trocá-lo por qualquer cor sem apagar texto nenhum.
 * `acentoSecundario` é o fundo dos blocos cheios e `acentoTerciario` o texto
 * em cima dele.
 *
 * `--font-pf-display` vem do módulo da variante ativa (./fontes.ts); só a
 * dela é baixada.
 */
const BASE = {
  densidade: "confortavel",
  animacao: "sutil",
  intro: false,
  hover: "brilho",
  clique: "pressao",
  fundoEfeito: "nenhum",
  heroTitulo: { fonte: "", escala: 1, espacamento: 0, alinhamento: "esquerda" },
  led: "desligado",
  ledEstilo: "barra",
} as const;

function fontes(display: string, corpo: string): Theme["fontes"] {
  return { display, corpo, mono: corpo, serif: display, decorativa: display, citacao: display, destaque: corpo };
}

/** Escolha (claro): amarelo-gema, marrom-chocolate e branco. */
export const ESCOLHA: Theme = {
  id: "escolha",
  nome: "Escolha (amarelo e chocolate)",
  ...BASE,
  raio: "0.875rem",
  paleta: {
    fundo: "#ffc933",
    fundoAlt: "#ffe7a6",
    fundoElevado: "#ffffff",
    destaque: "#3a1b0b",
    destaqueInk: "#ffffff",
    texto: "#2c1508",
    textoSuave: "#5b3a24",
    borda: "#e0c9a0",
    acentoSecundario: "#3a1b0b",
    acentoTerciario: "#fff4d6",
  },
  fontes: fontes("var(--font-pf-display), 'Arial Black', sans-serif", "var(--font-demo-hanken), system-ui, sans-serif"),
  petshop: { desenho: "escolha" },
};

/** Olhar (escuro): azul-cobalto, branco e pêssego. */
export const OLHAR: Theme = {
  id: "olhar",
  nome: "Olhar (azul-cobalto e pêssego)",
  ...BASE,
  raio: "0px",
  paleta: {
    fundo: "#1a35ad",
    fundoAlt: "#13288a",
    fundoElevado: "#2543c4",
    destaque: "#ffb98a",
    destaqueInk: "#14205c",
    texto: "#ffffff",
    textoSuave: "#d5dcff",
    borda: "#5d74dc",
    acentoSecundario: "#ffffff",
    acentoTerciario: "#14205c",
  },
  fontes: fontes("var(--font-pf-display), Georgia, serif", "var(--font-demo-instrument-sans), system-ui, sans-serif"),
  petshop: { desenho: "olhar" },
};

/** Visita (claro): branco e verde-folha. */
export const VISITA: Theme = {
  id: "visita",
  nome: "Visita (branco e verde-folha)",
  ...BASE,
  raio: "0.25rem",
  paleta: {
    fundo: "#ffffff",
    fundoAlt: "#e6f2e2",
    fundoElevado: "#ffffff",
    destaque: "#0b4a33",
    destaqueInk: "#ffffff",
    texto: "#12291c",
    textoSuave: "#46594d",
    borda: "#bdd3c0",
    acentoSecundario: "#0b4a33",
    acentoTerciario: "#ffffff",
  },
  fontes: fontes("var(--font-pf-display), Rockwell, Georgia, serif", "var(--font-demo-source-sans), system-ui, sans-serif"),
  petshop: { desenho: "visita" },
};

/** Tabela (claro): rosa-forte, vinho e branco. */
export const TABELA: Theme = {
  id: "tabela",
  nome: "Tabela (rosa-forte e vinho)",
  ...BASE,
  raio: "0px",
  paleta: {
    fundo: "#ff9db1",
    fundoAlt: "#ffc6d1",
    fundoElevado: "#ffffff",
    destaque: "#5e0b26",
    destaqueInk: "#ffffff",
    texto: "#480819",
    textoSuave: "#640f29",
    borda: "#480819",
    acentoSecundario: "#5e0b26",
    acentoTerciario: "#ffe3e9",
  },
  fontes: fontes("var(--font-pf-display), 'Arial Narrow', sans-serif", "var(--font-demo-archivo), system-ui, sans-serif"),
  petshop: { desenho: "tabela" },
};
