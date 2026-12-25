import type { Theme } from "@/lib/demos/types";

/**
 * Paleta e tipografia das variantes da `imobiliaria-curada`. O desenho de
 * cada uma mora em ./desenhos/. Contrastes conferidos em
 * lib/demos/__tests__/imobiliaria-contrato.test.tsx.
 *
 * `destaque` só pinta superfície, sempre com `destaqueInk` por cima: o
 * operador pode trocá-lo por qualquer cor sem apagar texto nenhum.
 * `acentoSecundario` é a tinta dos blocos cheios e `acentoTerciario` o texto
 * em cima dela.
 *
 * `--font-im-display` vem do módulo da variante ativa (./fontes.ts); só a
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
  raio: "0px",
} as const;

function fontes(display: string, corpo: string): Theme["fontes"] {
  return { display, corpo, mono: corpo, serif: display, decorativa: display, citacao: display, destaque: corpo };
}

/** Busca (claro): azul-céu, folha branca e vermelho-tomate. */
export const BUSCA: Theme = {
  id: "busca",
  nome: "Busca (azul-céu, branco e tomate)",
  ...BASE,
  raio: "6px",
  paleta: {
    fundo: "#c5e0f1",
    fundoAlt: "#b0d3ea",
    fundoElevado: "#ffffff",
    destaque: "#cf3616",
    destaqueInk: "#ffffff",
    texto: "#0e2432",
    textoSuave: "#33505f",
    borda: "#93bdd6",
    acentoSecundario: "#0e2432",
    acentoTerciario: "#ffffff",
  },
  fontes: fontes("var(--font-im-display), system-ui, sans-serif", "var(--font-demo-hanken), system-ui, sans-serif"),
  imobiliaria: { desenho: "busca" },
};

/** Catálogo (escuro): vinho, pêssego claro e branco-rosado. */
export const CATALOGO: Theme = {
  id: "catalogo",
  nome: "Catálogo (vinho e pêssego)",
  ...BASE,
  paleta: {
    fundo: "#431222",
    fundoAlt: "#54192d",
    fundoElevado: "#5f2036",
    destaque: "#ffc3a6",
    destaqueInk: "#3a0d1b",
    texto: "#fff4ee",
    textoSuave: "#ecc9c4",
    borda: "#8a4a5d",
    acentoSecundario: "#ffc3a6",
    acentoTerciario: "#3a0d1b",
  },
  fontes: fontes("var(--font-im-display), Georgia, serif", "var(--font-demo-instrument-sans), system-ui, sans-serif"),
  imobiliaria: { desenho: "catalogo" },
};

/** Preço (claro): amarelo, branco e tinta preta. */
export const PRECO: Theme = {
  id: "preco",
  nome: "Preço (amarelo, branco e preto)",
  ...BASE,
  paleta: {
    fundo: "#ffd21f",
    fundoAlt: "#f2c200",
    fundoElevado: "#ffffff",
    destaque: "#15140f",
    destaqueInk: "#ffd21f",
    texto: "#15140f",
    textoSuave: "#4a4210",
    borda: "#15140f",
    acentoSecundario: "#15140f",
    acentoTerciario: "#ffd21f",
  },
  fontes: fontes("var(--font-im-display), 'Arial Narrow', sans-serif", "var(--font-demo-archivo), Arial, sans-serif"),
  imobiliaria: { desenho: "preco" },
};

/** Lados (claro): verde de um lado, branco-verde do outro. */
export const LADOS: Theme = {
  id: "lados",
  nome: "Lados (verde e branco-verde)",
  ...BASE,
  heroTitulo: { ...BASE.heroTitulo, alinhamento: "centro" },
  paleta: {
    fundo: "#e9f3e2",
    fundoAlt: "#d3e6c8",
    fundoElevado: "#ffffff",
    destaque: "#0b5b39",
    destaqueInk: "#f3faee",
    texto: "#0a3a25",
    textoSuave: "#2d5a43",
    borda: "#0b5b39",
    acentoSecundario: "#0b5b39",
    acentoTerciario: "#f3faee",
  },
  fontes: fontes("var(--font-im-display), Georgia, serif", "var(--font-demo-source-sans), system-ui, sans-serif"),
  imobiliaria: { desenho: "lados" },
};
