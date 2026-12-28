import { describe, expect, it } from "vitest";

import { aplicarPatch, montarDemoData } from "../../montar";
import { montarPatch } from "../../patch";
import { SKINS } from "../../registry";
import { validateLeadDemoInput } from "../../validate";
import { comFoco, cssDoFoco, posicaoDoFoco } from "../foco";

const URL_FOTO = "https://storage.example/lead/hero.webp?alt=media&token=a";
const medida = { largura: 1200, altura: 1600 };

/** Onde o ponto cai dentro da caixa (0 a 1), num recorte `cover`. */
function ondeCai(ponto: number, posicao: number, aperto: number): number {
  return (ponto / 100) * aperto - (posicao / 100) * (aperto - 1);
}

describe("posicaoDoFoco", () => {
  it("o assunto nunca sai do recorte, em nenhuma proporção de foto e de caixa", () => {
    for (const razao of [0.5, 0.56, 0.75, 1, 1.5, 1.78, 2.2])
      for (let x = 2; x <= 98; x += 4)
        for (let y = 2; y <= 98; y += 4) {
          const [px, py] = posicaoDoFoco({ largura: razao * 1000, altura: 1000, x, y })!.split(" ").map(parseFloat);
          for (const caixa of [0.5, 0.75, 1, 1.6, 2.4, 3.2, 6]) {
            const cai = [ondeCai(x, px, Math.max(1, razao / caixa)), ondeCai(y, py, Math.max(1, caixa / razao))];
            for (const c of cai) expect(c, `${razao} ${x},${y} em ${caixa}`).toBeGreaterThan(0);
            for (const c of cai) expect(c, `${razao} ${x},${y} em ${caixa}`).toBeLessThan(1);
          }
        }
  });

  it("traz para perto do meio quem está na beirada, e deixa o meio no meio", () => {
    expect(posicaoDoFoco({ ...medida, x: 50, y: 50 })).toBe("50% 50%");
    const y = parseFloat(posicaoDoFoco({ ...medida, x: 50, y: 25 })!.split(" ")[1]);
    expect(y).toBeLessThan(25);
    // Num recorte quadrado de foto em pé, o rosto a 25% do topo fica mais perto do meio.
    expect(ondeCai(25, y, 4 / 3)).toBeGreaterThan(ondeCai(25, 25, 4 / 3));
  });

  it("só a medida, sem ponto, não vira recorte", () => {
    expect(posicaoDoFoco(medida)).toBeUndefined();
  });
});

describe("cssDoFoco", () => {
  it("casa pelo endereço da foto enviada; a do template e a sem ponto ficam de fora", () => {
    const css = cssDoFoco({
      imagens: { hero: URL_FOTO, a: "/demos/x/foto/a.webp", b: "https://storage.example/b.webp" },
      imagensFoco: { hero: { ...medida, x: 50, y: 20 }, a: { ...medida, x: 1, y: 1 }, b: medida },
    });
    expect(css).toContain(`img[src="${URL_FOTO}"]{object-position:50%`);
    expect(css.match(/img\[/g)).toHaveLength(1);
    expect(cssDoFoco({ imagens: { hero: URL_FOTO } })).toBe("");
  });

  it("endereço não fecha a regra nem a etiqueta", () => {
    const css = cssDoFoco({
      imagens: { hero: `https://x/"]{}</style><script>` },
      imagensFoco: { hero: { ...medida, x: 10, y: 10 } },
    });
    expect(css).not.toContain("</style");
    expect(css).not.toContain(`"]{}`);
  });
});

describe("no conteúdo da demo", () => {
  it.each(SKINS.map((s) => [s.id, s] as const))("%s: vai e volta no patch, só com a foto junto", (_, skin) => {
    const espaco = Object.keys(skin.demoDataExemplo.imagens)[0];
    if (!espaco) return;
    const base = montarDemoData(skin.demoDataExemplo, undefined, undefined, skin.id);
    const foco = { ...medida, x: 40, y: 15 };
    const patch = montarPatch(base, { ...base, imagens: { ...base.imagens, [espaco]: URL_FOTO }, imagensFoco: { [espaco]: foco } }, skin);
    expect(patch.imagensFoco).toEqual({ [espaco]: foco });
    expect(aplicarPatch(base, patch).imagensFoco).toEqual({ [espaco]: foco });
    // Sem foto enviada no espaço, a medida não sobra.
    expect(montarPatch(base, { ...base, imagensFoco: { [espaco]: foco } }, skin).imagensFoco).toBeUndefined();
    expect(aplicarPatch(base, { imagensFoco: { [espaco]: foco } }).imagensFoco).toBeUndefined();
  });

  it("o PUT recusa ponto fora da foto ou pela metade", () => {
    const valida = (foco: object) => () =>
      validateLeadDemoInput({ skinId: SKINS[0].id, themeId: SKINS[0].themeDefault.id, dados: { imagensFoco: { hero: foco } } });
    expect(valida({ ...medida, x: 50, y: 0 })).not.toThrow();
    expect(valida(medida)).not.toThrow();
    for (const ruim of [{ ...medida, x: 50 }, { ...medida, x: 101, y: 0 }, { x: 5, y: 5 }, { ...medida, z: 1 }])
      expect(valida(ruim)).toThrow();
  });

  it("comFoco troca, tira e some quando esvazia", () => {
    expect(comFoco(undefined, "hero", medida)).toEqual({ hero: medida });
    expect(comFoco({ hero: medida }, "hero", undefined)).toBeUndefined();
  });
});
