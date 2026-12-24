#!/usr/bin/env node
/**
 * Gera as versões menores das fotos de exemplo das skins e o manifesto que
 * `src/lib/demos/foto/variantes.ts` lê.
 *
 * Rode sempre que uma foto de `public/demos/<pasta>/foto/` entrar ou mudar:
 *
 *   node scripts/variantes-foto.mjs            # só o que falta ou mudou
 *   node scripts/variantes-foto.mjs --tudo     # refaz tudo
 *
 * As larguras não são por skin: 480 cobre meia coluna de celular, 800 a
 * coluna inteira num aparelho de densidade 2 (o Android comum de 360–412
 * px), 1200 a coluna inteira em densidade 3 e a meia página do desktop. O
 * original continua sendo o teto — menos quando ele é pesado e mal passa da
 * maior versão (as fotos de bairro da imobiliária: 1000 px e 500 KB, contra
 * 800 px e 100 KB): aí ele sai da lista, marcado com 0 no manifesto. Uma
 * versão que não economize pelo menos 15% dos bytes da maior seguinte não é
 * gravada — só ocuparia o repositório.
 *
 * O `sharp` é o que já vem com o Next (dependência opcional dele), por isso
 * não está no package.json: isto roda na máquina de quem troca a foto,
 * nunca no build nem em produção.
 */
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEMOS = path.join(RAIZ, "public/demos");
const MANIFESTO = path.join(RAIZ, "src/lib/demos/foto/variantes.json");
const LARGURAS = [480, 800, 1200];
/** Só para original de 2400 ou mais: a foto que cobre a tela sem `srcSet` (lancheria-2). */
const CHEIA = 1600;
const QUALIDADE = 74;
const PESADO = 150 * 1024;
/** Foto de textura densa (copa de árvore, fachada): passou disto, aperta. */
const DENSA = 110 * 1024;
const QUALIDADE_DENSA = 56;
const tudo = process.argv.includes("--tudo");

const manifesto = {};
let gravadas = 0;
let bytes = 0;

for (const pasta of (await fs.readdir(DEMOS)).sort()) {
  const dir = path.join(DEMOS, pasta, "foto");
  const arquivos = await fs.readdir(dir).catch(() => []);
  const fotos = arquivos.filter((f) => f.endsWith(".webp")).sort();
  for (const foto of fotos) {
    const origem = path.join(dir, foto);
    const [{ width }, dados] = await Promise.all([sharp(origem).metadata(), fs.stat(origem)]);
    const menores = [];
    let teto = dados.size;
    const candidatas = width >= 2400 ? [...LARGURAS, CHEIA] : LARGURAS;
    for (const w of candidatas.filter((l) => l <= width * 0.85).reverse()) {
      const destino = path.join(dir, String(w), foto);
      const atual = await fs.stat(destino).catch(() => null);
      if (tudo || !atual || atual.mtimeMs < dados.mtimeMs) {
        const reduzir = (quality) =>
          sharp(origem)
            .resize({ width: w, kernel: "lanczos3" })
            .webp({ quality, effort: 6, smartSubsample: true })
            .toBuffer();
        let saida = await reduzir(QUALIDADE);
        if (saida.length > DENSA && w <= 800) saida = await reduzir(QUALIDADE_DENSA);
        if (saida.length > teto * 0.85) {
          await fs.rm(destino, { force: true });
          continue;
        }
        await fs.mkdir(path.dirname(destino), { recursive: true });
        await fs.writeFile(destino, saida);
        gravadas += 1;
      }
      const { size } = await fs.stat(destino);
      teto = size;
      bytes += size;
      menores.unshift(w);
    }
    if (menores.length === 0) continue;
    (manifesto[pasta] ??= {})[foto.slice(0, -".webp".length)] = [
      dados.size > PESADO && menores.at(-1) >= width * 0.8 ? 0 : width,
      ...menores,
    ];
  }
}

/**
 * As fotos do motor da lancheria-2 (`public/fixos`, `camadas`, `macro`,
 * `chapa`) têm o hash fixado em vendor/lancheria-rx/origem.json e o caminho
 * escrito dentro do pacote: não dá para trocar o arquivo nem o `src`. A
 * versão leve mora em `public/leves/` e o servidor a entrega no endereço
 * antigo (ver `rewrites` em next.config.ts). Largura = duas vezes e meia a
 * maior caixa em que cada pasta aparece.
 */
const LEVES = { fixos: 800, camadas: 1000, macro: 1000, chapa: 1600 };
for (const [pasta, w] of Object.entries(LEVES)) {
  const origem = path.join(RAIZ, "public", pasta);
  const destino = path.join(RAIZ, "public/leves", pasta);
  await fs.mkdir(destino, { recursive: true });
  for (const foto of (await fs.readdir(origem)).filter((f) => f.endsWith(".webp"))) {
    const saida = path.join(destino, foto);
    if (!tudo && (await fs.stat(saida).catch(() => null))) continue;
    await sharp(path.join(origem, foto))
      .resize({ width: w, kernel: "lanczos3" })
      .webp({ quality: 78, alphaQuality: 90, effort: 6, smartSubsample: true })
      .toFile(saida);
    gravadas += 1;
  }
}

const linhas = Object.entries(manifesto).map(
  ([pasta, slots]) =>
    `  ${JSON.stringify(pasta)}: {\n${Object.entries(slots)
      .map(([slot, l]) => `    ${JSON.stringify(slot)}: ${JSON.stringify(l).replaceAll(",", ", ")}`)
      .join(",\n")}\n  }`,
);
await fs.writeFile(MANIFESTO, `{\n${linhas.join(",\n")}\n}\n`);
console.log(`${gravadas} versões gravadas · ${(bytes / 1024 / 1024).toFixed(1)} MB em versões menores`);
