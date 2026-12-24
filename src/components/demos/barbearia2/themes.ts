import type { Theme } from "@/lib/demos/types";

/**
 * Paleta e tipografia das variantes da `barbearia2-sul`. O desenho de cada
 * uma mora em ./desenhos/. Contrastes conferidos em
 * __tests__/barbearia2-contrato.test.tsx.
 *
 * `destaque` só pinta superfície, sempre com `destaqueInk` por cima: o
 * operador pode trocá-lo por qualquer cor sem apagar texto nenhum.
 * `acentoSecundario` é a tinta dos blocos cheios e `acentoTerciario` o texto
 * em cima dela.
 *
 * `--font-bs-display` vem do módulo da variante ativa (./fontes.ts); só a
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

/** Parede (claro): cinza de concreto, tinta preta e um bloco vermelho. */
export const PAREDE: Theme = {
  id: "parede",
  nome: "Parede (concreto, preto e vermelho)",
  ...BASE,
  raio: "0px",
  paleta: {
    fundo: "#d9dad6",
    fundoAlt: "#c9cbc6",
    fundoElevado: "#ffffff",
    destaque: "#cc2418",
    destaqueInk: "#ffffff",
    texto: "#161718",
    textoSuave: "#3f4240",
    borda: "#a9aca6",
    acentoSecundario: "#161718",
    acentoTerciario: "#ffffff",
  },
  fontes: fontes("var(--font-bs-display), Impact, sans-serif", "var(--font-demo-archivo), system-ui, sans-serif"),
  barbearia2: { desenho: "parede" },
};

/** Risca (claro): laranja de ponta a ponta, preto e branco. */
export const RISCA: Theme = {
  id: "risca",
  nome: "Risca (laranja, preto e branco)",
  ...BASE,
  raio: "0px",
  paleta: {
    fundo: "#ff7a1f",
    fundoAlt: "#ffffff",
    fundoElevado: "#ffffff",
    destaque: "#17120e",
    destaqueInk: "#ffffff",
    texto: "#17120e",
    textoSuave: "#2e2118",
    borda: "#17120e",
    acentoSecundario: "#17120e",
    acentoTerciario: "#ffffff",
  },
  fontes: fontes("var(--font-bs-display), 'Arial Black', sans-serif", "var(--font-demo-hanken), system-ui, sans-serif"),
  barbearia2: { desenho: "risca" },
};

/** Lateral (escuro): verde-garrafa, branco quente e amarelo-manteiga. */
export const LATERAL: Theme = {
  id: "lateral",
  nome: "Lateral (verde-garrafa e manteiga)",
  ...BASE,
  raio: "0px",
  paleta: {
    fundo: "#143c2f",
    fundoAlt: "#0f3026",
    fundoElevado: "#1d4b3c",
    destaque: "#ffd766",
    destaqueInk: "#10261e",
    texto: "#f6f4ea",
    textoSuave: "#c6d6cc",
    borda: "#3d6b5a",
    acentoSecundario: "#ffd766",
    acentoTerciario: "#10261e",
  },
  fontes: fontes("var(--font-bs-display), Georgia, serif", "var(--font-demo-instrument-sans), system-ui, sans-serif"),
  barbearia2: { desenho: "lateral" },
};

/** Pedido (claro): verde-limão, folha branca e tinta quase preta. */
export const PEDIDO: Theme = {
  id: "pedido",
  nome: "Pedido (verde-limão, branco e preto)",
  ...BASE,
  raio: "0.875rem",
  paleta: {
    fundo: "#c9ed5f",
    fundoAlt: "#e8f6bd",
    fundoElevado: "#ffffff",
    destaque: "#14180d",
    destaqueInk: "#ffffff",
    texto: "#14180d",
    textoSuave: "#414a30",
    borda: "#c3cfa2",
    acentoSecundario: "#14180d",
    acentoTerciario: "#ffffff",
  },
  fontes: fontes("var(--font-bs-display), system-ui, sans-serif", "var(--font-bs-display), system-ui, sans-serif"),
  barbearia2: { desenho: "pedido" },
};
