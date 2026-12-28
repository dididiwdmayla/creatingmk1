import type { AutomotivaComposicao, ImagensPadrao } from "@/lib/demos/types";

/**
 * As imagens padrão da skin: 16 fotos (`public/demos/automotiva/foto/`), uma
 * por variante e slot, e as 16 artes em SVG que valem no modo "gráfico". Cada
 * variante declara as suas em `imagensPadrao` (ver "Fotos por variante" em
 * ARCHITECTURE.md); a skin só desenha o que chega em `data.imagens`.
 */
export const SLOTS_AUTOMOTIVA = ["hero", "pintura", "roda", "interior"] as const;
export type SlotAutomotiva = (typeof SLOTS_AUTOMOTIVA)[number];
type Arte = AutomotivaComposicao["arte"];

type Medidas = Record<SlotAutomotiva, readonly [largura: number, altura: number]>;
const trio = (l: number, a: number) => ({ pintura: [l, a], roda: [l, a], interior: [l, a] }) as const;

export const ARTES: Record<Arte, Medidas> = {
  farol: { hero: [1600, 980], ...trio(1200, 900), interior: [900, 675] },
  prancha: { hero: [1584, 492], ...trio(1200, 900) },
  faixa: { hero: [780, 1470], ...trio(900, 1200) },
  gota: { hero: [1200, 1300], ...trio(1200, 900) },
};

export const FOTOS: Record<Arte, Medidas> = {
  farol: { hero: [1586, 992], ...trio(1448, 1086) },
  prancha: { hero: [2172, 724], ...trio(1448, 1086) },
  faixa: { hero: [1122, 1402], ...trio(1086, 1448) },
  gota: { hero: [1254, 1254], ...trio(1254, 1254) },
};

/**
 * Largura da caixa de cada foto, para o navegador baixar só o que mostra. A
 * `pintura` da Prancha e da Faixa declara menos que a caixa no celular: ela é
 * baixada junto com a abertura, e em tela 3x passava de 150 KB na chegada.
 */
export const LARGURAS: Record<Arte, Record<SlotAutomotiva, string>> = {
  farol: { hero: "(min-width: 900px) 1300px, 150vw", pintura: "(min-width: 900px) 66vw, 100vw", roda: "(min-width: 900px) 30vw, 50vw", interior: "(min-width: 900px) 30vw, 50vw" },
  prancha: { hero: "(min-width: 900px) 100vw, 118vw", pintura: "(min-width: 900px) 33vw, 80vw", roda: "(min-width: 900px) 33vw, 50vw", interior: "(min-width: 900px) 33vw, 50vw" },
  // No celular a caixa é estreita e a foto entra recortada dos lados.
  faixa: { hero: "(min-width: 900px) 43vw, 82vw", pintura: "(min-width: 900px) 32vw, 80vw", roda: "(min-width: 900px) 32vw, 50vw", interior: "(min-width: 900px) 32vw, 50vw" },
  gota: { hero: "(min-width: 900px) 60vw, 100vw", pintura: "(min-width: 900px) 40vw, 82vw", roda: "(min-width: 900px) 27vw, 50vw", interior: "(min-width: 900px) 23vw, 50vw" },
};

/** Que personalidade desenhou cada formato com foto: a largura declarada é a dele. Nas `SEM_DONA`, a da caixa mais parecida. */
export const DONA: Record<AutomotivaComposicao["abertura"] | AutomotivaComposicao["resultado"], Arte> = {
  palco: "farol", prancheta: "prancha", pista: "faixa", lente: "gota",
  bloco: "gota", vertical: "gota",
  cena: "farol", pranchas: "prancha", triptico: "faixa", gotas: "gota",
};

/** Aberturas só da composição: a foto de nenhuma personalidade foi fundida nelas. */
export const SEM_DONA: ReadonlySet<string> = new Set(["bloco", "vertical"]);

/** Proporção (largura / altura) da caixa de cada formato, no celular e no computador. */
const CAIXAS: Record<keyof typeof DONA, readonly [celular: number, computador: number]> = {
  palco: [4 / 3, 2.4], prancheta: [4 / 3, 21 / 9], pista: [4 / 3, 4 / 5], lente: [1.2, 0.8],
  bloco: [1.4, 0.8], vertical: [0.8, 1.6],
  cena: [4 / 3, 4 / 3], pranchas: [4 / 3, 4 / 3], triptico: [3 / 4, 3 / 4], gotas: [1, 1],
};

/**
 * `sizes` do formato em uso. Foto mais larga que a caixa é cortada dos lados e
 * precisa de mais pixels do que a caixa tem de largura.
 */
export function larguraDaFoto(arte: Arte, formato: keyof typeof DONA, slot: SlotAutomotiva, medidas: readonly [number, number]) {
  const declarada = LARGURAS[DONA[formato]][slot];
  if (DONA[formato] === arte && !SEM_DONA.has(formato)) return declarada;
  const [computador, celular] = declarada.replace("(min-width: 900px) ", "").split(", ");
  const estica = (largura: string, caixa: number) => {
    const fator = Math.round((medidas[0] / medidas[1] / caixa) * 100) / 100;
    return fator > 1.05 ? `calc(${largura} * ${fator})` : largura;
  };
  return `(min-width: 900px) ${estica(computador, CAIXAS[formato][1])}, ${estica(celular, CAIXAS[formato][0])}`;
}

const PASTA = "/demos/automotiva/";

/** De onde veio a imagem: a nossa foto, a nossa arte ou o arquivo do cliente. */
export const origemDaImagem = (src: string): "foto" | "arte" | "cliente" =>
  src.startsWith(`${PASTA}foto/`) ? "foto" : src.startsWith(PASTA) ? "arte" : "cliente";

/** A arte da `farol` mora na raiz da pasta; as outras três, em pasta própria. */
export const caminhoArte = (arte: Arte, slot: string) => `${PASTA}${arte === "farol" ? "" : `${arte}/`}${slot}.svg`;
export const caminhoFoto = (arte: Arte, slot: string) => `${PASTA}foto/${arte}-${slot}.webp`;

export const imagensPadraoDe = (arte: Arte): ImagensPadrao => ({
  foto: Object.fromEntries(SLOTS_AUTOMOTIVA.map((slot) => [slot, caminhoFoto(arte, slot)])),
  grafico: Object.fromEntries(SLOTS_AUTOMOTIVA.map((slot) => [slot, caminhoArte(arte, slot)])),
});

/** A faixa pintada no carro da `faixa`, medida na foto: marfim e filete bordô. */
export const CORES_DA_FAIXA = { marfim: "#ebdec1", filete: "#7b232d" } as const;
