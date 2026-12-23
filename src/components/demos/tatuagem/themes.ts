import type { Theme, ThemeFontes } from "@/lib/demos/types";

/**
 * Presets das quatro identidades. A paleta aqui é o que o editor e a camada
 * decorativa leem; as cores de cada OBJETO (vidro, folha, frasco, madeira)
 * moram na folha da identidade, em `identidades/`.
 *
 * `destaque` é a única cor que o editor troca, e pode virar qualquer uma: só
 * pinta superfície que recebe `destaqueInk` por cima, nunca texto.
 */
const TITULO = "var(--font-ts-display)";

function fontes(alternativa: string, corpo: string): ThemeFontes {
  const display = `${TITULO}, ${alternativa}`;
  return { display, corpo, mono: corpo, serif: corpo, decorativa: display, citacao: display, destaque: corpo };
}

const COMUM = {
  intro: false,
  clique: "pressao",
  fundoEfeito: "nenhum",
  // fonte "" = a de título da identidade.
  heroTitulo: { fonte: "", escala: 1, espacamento: 0, alinhamento: "centro" },
  led: "desligado",
  ledEstilo: "barra",
  densidade: "confortavel",
} as const;

const VITRAL: Theme = {
  ...COMUM,
  id: "vitral",
  nome: "Vitral",
  hover: "brilho",
  paleta: {
    fundo: "#6e0f16",
    fundoAlt: "#8a161c",
    fundoElevado: "#4a0910",
    destaque: "#f2b33d",
    destaqueInk: "#2a0507",
    texto: "#fbe9d2",
    textoSuave: "#f0c9b0",
    borda: "#1b0608",
    acentoSecundario: "#1e5a6b",
    acentoTerciario: "#3e6b3a",
  },
  fontes: fontes("Georgia, serif", "var(--font-ts-corpo), system-ui, sans-serif"),
  raio: "0px",
  animacao: "marcante",
};

const DECALQUE: Theme = {
  ...COMUM,
  id: "decalque",
  nome: "Decalque",
  hover: "lift",
  paleta: {
    fundo: "#2a1166",
    fundoAlt: "#371a80",
    fundoElevado: "#1f0b4f",
    destaque: "#f2dc5d",
    destaqueInk: "#22104f",
    texto: "#f1ecfa",
    textoSuave: "#cfc2f2",
    borda: "#5b3bb0",
    acentoSecundario: "#d9cdf2",
    acentoTerciario: "#e79ab0",
  },
  fontes: fontes("Georgia, serif", "var(--font-demo-instrument-sans), system-ui, sans-serif"),
  raio: "2px",
  animacao: "marcante",
};

const BOTICA: Theme = {
  ...COMUM,
  id: "botica",
  nome: "Botica",
  hover: "zoom",
  paleta: {
    fundo: "#a8bd4b",
    fundoAlt: "#97ad3c",
    fundoElevado: "#f1ecc9",
    destaque: "#0f2a1c",
    destaqueInk: "#f1ecc9",
    texto: "#0f2a1c",
    textoSuave: "#1f3d2a",
    borda: "#0f2a1c",
    acentoSecundario: "#17492f",
    acentoTerciario: "#7a2a1a",
  },
  fontes: fontes("Georgia, serif", "var(--font-ts-corpo), Georgia, serif"),
  raio: "0px",
  animacao: "marcante",
};

const XILOGRAVURA: Theme = {
  ...COMUM,
  id: "xilogravura",
  nome: "Xilogravura",
  hover: "brilho",
  paleta: {
    fundo: "#d6d5c9",
    fundoAlt: "#c6c5b7",
    fundoElevado: "#e4e3d9",
    destaque: "#143f5c",
    destaqueInk: "#eeede4",
    texto: "#12100e",
    textoSuave: "#3a3732",
    borda: "#12100e",
    acentoSecundario: "#143f5c",
    acentoTerciario: "#6b675c",
  },
  fontes: fontes("Impact, sans-serif", "var(--font-ts-corpo), Georgia, serif"),
  raio: "0px",
  animacao: "marcante",
};

export const TATUAGEM_THEME_PRESETS: Theme[] = [VITRAL, DECALQUE, BOTICA, XILOGRAVURA];
export const TATUAGEM_THEME_DEFAULT: Theme = VITRAL;
