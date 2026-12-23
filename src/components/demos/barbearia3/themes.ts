import type { Theme } from "@/lib/demos/types";

/**
 * Paleta e tipografia das variantes da `barbearia-brasileira`. O desenho de
 * cada uma mora em ./desenhos/. Contrastes conferidos em
 * __tests__/barbearia-contrato.test.tsx.
 *
 * `destaque` só pinta superfície (botão), sempre com `destaqueInk` por cima:
 * o operador pode trocá-lo por qualquer cor sem apagar texto nenhum.
 *
 * `--font-bb-display`/`--font-bb-corpo` vêm do módulo da variante ativa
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

/** Couro (claro): parede rosa de cal, couro preto e linha crua. */
export const COURO: Theme = {
  id: "couro",
  nome: "Couro (preto na parede rosa)",
  ...BASE,
  raio: "0.35rem",
  paleta: {
    fundo: "#eda99b",
    fundoAlt: "#f3c3b6",
    fundoElevado: "#fbe9e2",
    destaque: "#0f5a43",
    destaqueInk: "#ffffff",
    texto: "#2a1418",
    textoSuave: "#50292a",
    borda: "#c9786a",
    acentoSecundario: "#25272b",
    acentoTerciario: "#f6ead9",
  },
  fontes: fontes("var(--font-bb-display), Georgia, serif", "var(--font-bb-corpo), Georgia, serif"),
  barbearia3: { desenho: "couro" },
};

/** Folhinha (claro): parede verde-água, papel branco e o vermelho dos domingos. */
export const FOLHINHA: Theme = {
  id: "folhinha",
  nome: "Folhinha (verde-água, papel e vermelho)",
  ...BASE,
  raio: "0.3rem",
  heroTitulo: { ...BASE.heroTitulo, alinhamento: "centro" },
  paleta: {
    fundo: "#9ed2c2",
    fundoAlt: "#8cc6b5",
    fundoElevado: "#fffdf6",
    destaque: "#c4122d",
    destaqueInk: "#ffffff",
    texto: "#12302a",
    textoSuave: "#244840",
    borda: "#5f9f8f",
    acentoSecundario: "#c4122d",
    acentoTerciario: "#0f3d36",
  },
  fontes: fontes("var(--font-bb-display), 'Cooper Black', Georgia, serif", "var(--font-demo-hanken), system-ui, sans-serif"),
  barbearia3: { desenho: "folhinha" },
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
  fontes: fontes("var(--font-bb-display), 'Arial Narrow', sans-serif", "var(--font-demo-archivo), system-ui, sans-serif"),
  barbearia3: { desenho: "pente" },
};

/** Degradê (escuro): do cabelo preto à pele morena, uma passada por seção; limão só na capa e no botão. */
export const DEGRADE: Theme = {
  id: "degrade",
  nome: "Degradê (do cabelo preto à pele)",
  ...BASE,
  raio: "0px",
  paleta: {
    fundo: "#14100e",
    fundoAlt: "#241b17",
    fundoElevado: "#30241e",
    destaque: "#d3f24b",
    destaqueInk: "#17120f",
    texto: "#fff6ec",
    textoSuave: "#d9c4b4",
    borda: "#5a4437",
    // Tinta das passadas claras e a cor da última: ver ./niveis.ts.
    acentoSecundario: "#17100c",
    acentoTerciario: "#dda47c",
  },
  fontes: fontes("var(--font-bb-display), system-ui, sans-serif", "var(--font-bb-display), system-ui, sans-serif"),
  barbearia3: { desenho: "degrade" },
};
