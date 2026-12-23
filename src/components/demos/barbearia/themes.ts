import type { Theme } from "@/lib/demos/types";

/**
 * Paleta e tipografia das variantes da `barbearia-editorial`. O desenho de
 * cada uma mora em ./desenhos/. Contrastes conferidos em
 * __tests__/barbearia-contrato.test.tsx.
 *
 * `destaque` só pinta superfície (botão), sempre com `destaqueInk` por cima:
 * o operador pode trocá-lo por qualquer cor sem apagar texto nenhum.
 *
 * `--font-be-display`/`--font-be-corpo` vêm do módulo da variante ativa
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

function fontes(display: string, corpo: string): Theme["fontes"] {
  return { display, corpo, mono: corpo, serif: display, decorativa: display, citacao: display, destaque: corpo };
}

/** Couro (escuro): vermelho-café na parede, couro curtido na tira, lona crua no verso. */
export const COURO: Theme = {
  id: "couro",
  nome: "Couro (vermelho-café e couro curtido)",
  ...BASE,
  raio: "0.35rem",
  paleta: {
    fundo: "#2c120e",
    fundoAlt: "#3a1a14",
    fundoElevado: "#4b241b",
    destaque: "#f0b07a",
    destaqueInk: "#2c120e",
    texto: "#f7e8da",
    textoSuave: "#dcbca6",
    borda: "#6e3a2a",
    acentoSecundario: "#c67f47",
    acentoTerciario: "#d5cbb2",
  },
  fontes: fontes("var(--font-be-display), Georgia, serif", "var(--font-be-corpo), Georgia, serif"),
  barbearia: { desenho: "couro" },
};

/** Vapor (claro): névoa fria, chumbo e uma brasa no botão. */
export const VAPOR: Theme = {
  id: "vapor",
  nome: "Vapor (névoa e chumbo)",
  ...BASE,
  raio: "2rem",
  paleta: {
    fundo: "#dbe3e3",
    fundoAlt: "#cad5d5",
    fundoElevado: "#f3f7f6",
    destaque: "#9c3216",
    destaqueInk: "#fff5ee",
    texto: "#14262a",
    textoSuave: "#374c51",
    borda: "#a3b4b5",
    acentoSecundario: "#14262a",
    acentoTerciario: "#6f8587",
  },
  fontes: fontes("var(--font-be-display), 'Comic Sans MS', cursive", "var(--font-be-corpo), system-ui, sans-serif"),
  barbearia: { desenho: "vapor" },
};

/** Pente (escuro): azul de esterilizador, osso e um coral só no botão. */
export const PENTE: Theme = {
  id: "pente",
  nome: "Pente (azul de esterilizador e osso)",
  ...BASE,
  raio: "999px",
  paleta: {
    fundo: "#143a9c",
    fundoAlt: "#0f2c7a",
    fundoElevado: "#0f2c7a",
    destaque: "#ff9a76",
    destaqueInk: "#0e2363",
    texto: "#f5eedc",
    textoSuave: "#ced6f0",
    borda: "#5c79cc",
    acentoSecundario: "#f2ead6",
    acentoTerciario: "#0e2363",
  },
  fontes: fontes("var(--font-be-display), 'Arial Narrow', sans-serif", "var(--font-demo-archivo), system-ui, sans-serif"),
  barbearia: { desenho: "pente" },
};

/** Frasco (claro): loção verde contra a luz, papel e carmim. */
export const FRASCO: Theme = {
  id: "frasco",
  nome: "Frasco (loção verde e carmim)",
  ...BASE,
  raio: "0.9rem",
  heroTitulo: { ...BASE.heroTitulo, alinhamento: "centro" },
  paleta: {
    fundo: "#d6e4a0",
    fundoAlt: "#c6d984",
    fundoElevado: "#fbfbef",
    destaque: "#8e1b2e",
    destaqueInk: "#ffffff",
    texto: "#12301f",
    textoSuave: "#2b4830",
    borda: "#8fa85a",
    acentoSecundario: "#8db52f",
    acentoTerciario: "#17645f",
  },
  fontes: fontes("var(--font-be-display), Georgia, serif", "var(--font-demo-instrument-sans), system-ui, sans-serif"),
  barbearia: { desenho: "frasco" },
};
