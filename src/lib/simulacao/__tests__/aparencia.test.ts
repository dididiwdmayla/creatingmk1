import { describe, expect, it } from "vitest";

import { contrasteWcag, HEX_RE } from "@/lib/demos/contraste";
import { getTheme, SKINS } from "@/lib/demos/registry";
import { aplicarTema } from "@/lib/demos/tema";

import { aparenciaDoTema, opaca } from "../aparencia";

/** Toda skin × variante do registro — uma skin nova entra sozinha. */
const TEMAS = SKINS.flatMap((skin) =>
  skin.themePresets.map((t) => [`${skin.id} / ${t.id}`, getTheme(skin, t.id)] as const),
);

function conferir({ cores }: ReturnType<typeof aparenciaDoTema>) {
  const pares: [string, string, string, number][] = [
    ["texto", cores.texto, cores.fundo, 4.5],
    ["suave", cores.suave, cores.fundo, 4.5],
    ["acento", cores.acento, cores.fundo, 4.5],
    ["texto no cartão", cores.textoCartao, cores.cartao, 4.5],
    ["suave no cartão", cores.suaveCartao, cores.cartao, 4.5],
    ["acento no cartão", cores.acentoCartao, cores.cartao, 4.5],
    ["tinta do botão", cores.tinta, cores.destaque, 4.5],
    ["contorno do botão", cores.contorno, cores.fundo, 3],
  ];
  for (const [nome, cor, plano, minimo] of pares) {
    expect(contrasteWcag(cor, plano), `${nome}: ${cor} sobre ${plano}`).toBeGreaterThanOrEqual(minimo);
  }
  for (const cor of Object.values(cores).flat()) expect(cor).toMatch(HEX_RE);
}

describe("aparenciaDoTema", () => {
  it.each(TEMAS)("%s: todo texto da camada passa em AA", (_nome, theme) => {
    conferir(aparenciaDoTema(theme));
  });

  it("vale também para o destaque trocado à mão no editor, por pior que seja", () => {
    for (const [, theme] of TEMAS.filter(([, t]) => !t.lancheria)) {
      for (const destaque of ["#ffff00", "#000000", "#ffffff", "#808080", "#ff00ff"]) {
        conferir(aparenciaDoTema(aplicarTema(theme, { destaque })));
      }
    }
  });

  it("não mexe no que já passa: o destaque e o plano são os do tema", () => {
    const [, espuma] = TEMAS.find(([nome]) => nome === "barbearia-editorial / espuma")!;
    const { cores } = aparenciaDoTema(espuma);
    expect(cores.fundo).toBe("#f1f5f1");
    expect(cores.destaque).toBe("#0b6148");
    expect(cores.texto).toBe("#08301f");
  });

  it("resolve transparência sobre o plano, e cor que não entende cai na reserva", () => {
    expect(opaca("rgba(0, 0, 0, 0.5)", "#ffffff", "#123456")).toBe("#808080");
    expect(opaca("hsl(1 2% 3%)", "#ffffff", "#123456")).toBe("#123456");
    expect(opaca("#abc", "#ffffff", "#123456")).toBe("#aabbcc");
  });
});
