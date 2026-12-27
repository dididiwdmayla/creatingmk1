import { describe, expect, it } from "vitest";

import { paraLch } from "../corSite";
import { coresDaFoto } from "../coresDaFoto";

/** Uma foto de mentira: faixas de cor com ruído, como a câmera entrega. */
function foto(faixas: Array<[hex: string, pixels: number]>, ruido = 6): Uint8ClampedArray {
  const total = faixas.reduce((soma, [, n]) => soma + n, 0);
  const dados = new Uint8ClampedArray(total * 4);
  let i = 0;
  let semente = 7;
  for (const [hex, n] of faixas) {
    const rgb = [1, 3, 5].map((c) => parseInt(hex.slice(c, c + 2), 16));
    for (let p = 0; p < n; p++, i += 4) {
      semente = (semente * 16807) % 2147483647;
      const luz = ((semente % 1000) / 1000 - 0.5) * 2 * ruido;
      rgb.forEach((v, c) => (dados[i + c] = v + luz));
      dados[i + 3] = 255;
    }
  }
  return dados;
}
const matiz = (hex: string) => (paraLch(hex)[2] * 180) / Math.PI;
const perto = (a: string, b: string) => Math.abs(((matiz(a) - matiz(b) + 540) % 360) - 180);

describe("coresDaFoto", () => {
  it("letreiro vermelho em parede branca: o vermelho vem primeiro e o branco não vem", () => {
    const cores = coresDaFoto(foto([["#f4f2ee", 9000], ["#c8102e", 1500], ["#222222", 700]]));
    expect(perto(cores[0], "#c8102e")).toBeLessThan(8);
    expect(cores.every((c) => paraLch(c)[1] > 0.04)).toBe(true);
  });

  it("duas cores do logo aparecem as duas", () => {
    const cores = coresDaFoto(foto([["#ffffff", 4000], ["#14284f", 2000], ["#f7c600", 1200]]));
    expect(cores).toHaveLength(2);
    expect(cores.some((c) => perto(c, "#14284f") < 10)).toBe(true);
    expect(cores.some((c) => perto(c, "#f7c600") < 10)).toBe(true);
  });

  it("logo preto e branco: sem cor de verdade, os neutros valem", () => {
    const cores = coresDaFoto(foto([["#ffffff", 5000], ["#111111", 2000]], 0));
    expect(cores).toContain("#111111");
  });

  it("nunca passa de cinco, e cor cheia não vira duas por causa da luz", () => {
    const arco = ["#c8102e", "#f26a1b", "#f7c600", "#2f9e44", "#1b6fd8", "#6a2fb5", "#ff4fb8"];
    expect(coresDaFoto(foto(arco.map((hex) => [hex, 800])))).toHaveLength(5);
    expect(coresDaFoto(foto([["#c8102e", 5000]], 14))).toHaveLength(1);
  });

  it("pixel transparente não conta; foto vazia não dá cor", () => {
    expect(coresDaFoto(new Uint8ClampedArray(400))).toEqual([]);
    expect(coresDaFoto([])).toEqual([]);
  });
});
