import { contrasteWcag } from "@/lib/demos/contraste";
import type { ThemePaleta } from "@/lib/demos/types";

/**
 * `degrade`: a página é o corte. Cada seção visível é uma passada da máquina,
 * da mais escura (`fundo`) à pele (`acentoTerciario`), e a tinta é a do tema
 * que tiver contraste ali. Vale para qualquer ordem e quantidade de seções.
 */
export interface NivelDoCorte {
  fundo: string;
  tinta: string;
}

const canais = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function entre(a: string, b: string, t: number): string {
  const [de, ate] = [canais(a), canais(b)];
  return `#${de.map((v, i) => Math.round(v + (ate[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
}

export function niveisDoCorte(
  paleta: Pick<ThemePaleta, "fundo" | "texto" | "acentoSecundario" | "acentoTerciario">,
  quantos: number,
): NivelDoCorte[] {
  return Array.from({ length: quantos }, (_, i) => {
    const t = quantos > 1 ? i / (quantos - 1) : 0;
    const fundo = entre(paleta.fundo, paleta.acentoTerciario, t);
    // No meio do caminho nem o creme nem o café bastam; preto ou branco puro sempre passa.
    const tinta = [paleta.texto, paleta.acentoSecundario, "#000000", "#ffffff"].find((cor) => contrasteWcag(cor, fundo) >= 4.5)!;
    return { fundo, tinta };
  });
}
