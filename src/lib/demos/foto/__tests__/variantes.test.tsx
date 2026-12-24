import { existsSync, readdirSync, statSync } from "node:fs";
import path from "node:path";

import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { describe, expect, it } from "vitest";

import { ImagemDemo } from "../ImagemDemo";
import { fotoParaFundo, srcSetDaFoto } from "../variantes";

const PUBLIC = path.join(process.cwd(), "public");
const pastas = readdirSync(path.join(PUBLIC, "demos")).filter((p) =>
  existsSync(path.join(PUBLIC, "demos", p, "foto")),
);
const fotos = pastas.flatMap((pasta) =>
  readdirSync(path.join(PUBLIC, "demos", pasta, "foto"))
    .filter((f) => f.endsWith(".webp"))
    .map((f) => `/demos/${pasta}/foto/${f}`),
);

describe("versões menores das fotos de exemplo", () => {
  it("todo endereço do srcSet existe em public/", () => {
    expect(fotos.length).toBeGreaterThan(80);
    for (const foto of fotos) {
      for (const candidato of srcSetDaFoto(foto)?.split(", ") ?? []) {
        const [arquivo, largura] = candidato.split(" ");
        expect(existsSync(path.join(PUBLIC, arquivo)), arquivo).toBe(true);
        expect(largura).toMatch(/^\d{3,4}w$/);
      }
    }
  });

  it("foto pesada sem versão menor reprova: rode `node scripts/variantes-foto.mjs`", () => {
    const semVersao = fotos.filter(
      (foto) => !srcSetDaFoto(foto) && statSync(path.join(PUBLIC, foto)).size > 100 * 1024,
    );
    expect(semVersao).toEqual([]);
  });

  it("versão menor é da MESMA foto: trocou o original, rode `node scripts/variantes-foto.mjs --tudo`", async () => {
    const diferentes: string[] = [];
    const cor = (arquivo: string) =>
      sharp(path.join(PUBLIC, arquivo)).resize(8, 8, { fit: "fill" }).flatten({ background: "#808080" }).raw().toBuffer();
    for (const foto of fotos) {
      const menor = srcSetDaFoto(foto)?.split(" ")[0];
      if (!menor || menor === foto) continue;
      const [a, b] = await Promise.all([cor(foto), cor(menor)]);
      const distancia = a.reduce((soma, v, i) => soma + Math.abs(v - b[i]), 0) / a.length;
      if (distancia > 6) diferentes.push(`${menor} (${distancia.toFixed(1)})`);
    }
    expect(diferentes).toEqual([]);
  }, 60_000);

  it("a menor versão que serve a um celular cabe em 230 KB (a foto de bairro mais densa)", () => {
    for (const foto of fotos) {
      const leve = fotoParaFundo(foto, 800);
      if (leve !== foto) expect(statSync(path.join(PUBLIC, leve)).size, leve).toBeLessThan(230 * 1024);
    }
  });
});

describe("ImagemDemo", () => {
  const html = (props: Partial<Parameters<typeof ImagemDemo>[0]> & { src: string }) =>
    renderToStaticMarkup(<ImagemDemo alt="" {...props} />);

  it("foto do lead (Storage) sai com o src puro, sem srcSet nem sizes", () => {
    const url = "https://storage.googleapis.com/b/leads/1/hero.jpg";
    expect(srcSetDaFoto(url)).toBeUndefined();
    expect(fotoParaFundo(url, 800)).toBe(url);
    const saida = html({ src: url, sizes: "50vw" });
    expect(saida).toContain(`src="${url}"`);
    expect(saida).not.toMatch(/srcset|sizes/i);
  });

  it("só o que é `eager` carrega antes da rolagem", () => {
    expect(html({ src: fotos[0] })).toContain('loading="lazy"');
    const abertura = html({ src: fotos[0], eager: true });
    expect(abertura).toContain('loading="eager"');
    expect(abertura).toContain('fetchPriority="high"');
  });
});
