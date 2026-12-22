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
