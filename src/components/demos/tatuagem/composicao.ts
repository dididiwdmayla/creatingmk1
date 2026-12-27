import { contrasteWcag, luminancia } from "@/lib/demos/contraste";
import { folhaNaCor } from "@/lib/demos/corSite";
import type { CorSiteDoTema, TatuagemComposicao } from "@/lib/demos/types";
import type { LimiteDeLuz } from "@/lib/demos/titulo/videoEmCanvas";

/** Com que tinta o nome é escrito e sobre qual superfície, em cada identidade. */
const NOME: Record<TatuagemComposicao["identidade"], { tinta: string; fundo: string }> = {
  vitral: { tinta: "#ffd98c", fundo: "#33060b" },
  decalque: { tinta: "#34108a", fundo: "#ece4fb" },
  botica: { tinta: "#0f2a1c", fundo: "#f1ecc9" },
  xilogravura: { tinta: "#dddccf", fundo: "#12100e" },
};

/** O par do nome, já na cor do site quando ela foi escolhida (a folha faz a mesma troca). */
export function nomeDe(identidade: TatuagemComposicao["identidade"], corSite?: CorSiteDoTema) {
  const { tinta, fundo } = NOME[identidade];
  return { tinta: folhaNaCor(tinta, corSite), fundo: folhaNaCor(fundo, corSite) };
}

const CONTRASTE_DO_NOME = 5.2;

function misturar(hex: string, alvo: 0 | 255, parte: number): string {
  const canal = (i: number) => {
    const c = parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
    return Math.round(c + (alvo - c) * parte)
      .toString(16)
      .padStart(2, "0");
  };
  return `#${canal(0)}${canal(1)}${canal(2)}`;
}

/**
 * Até onde o vídeo pode escurecer (ou clarear) dentro das letras: a tinta do
 * nome, levada na direção do fundo enquanto o contraste segura 4,5:1.
 */
export function limiteDeLuz(tinta: string, fundo: string): LimiteDeLuz {
  const clara = luminancia(tinta) > luminancia(fundo);
  let cor = tinta;
  for (let parte = 0; parte <= 1; parte += 0.02) {
    const tentativa = misturar(tinta, clara ? 0 : 255, parte);
    if (contrasteWcag(tentativa, fundo) < CONTRASTE_DO_NOME) break;
    cor = tentativa;
  }
  return { modo: clara ? "lighten" : "darken", cor };
}
