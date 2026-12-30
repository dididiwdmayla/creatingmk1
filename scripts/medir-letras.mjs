/**
 * Mede a largura REAL de cada letra das fontes de nome das barbearias, no
 * navegador, e grava `src/components/demos/barbearia3/letras.json` (em em). É a
 * régua que diz de que tamanho o nome cabe na tela (ver `regua.ts`).
 *
 *   node scripts/medir-letras.mjs      # só quando uma fonte de título mudar
 */
import fs from "node:fs/promises";
import path from "node:path";

import { chromium } from "playwright-core";

import { CHROMIUM, RAIZ } from "./qa-servidor.mjs";

/** desenho → [arquivo em src/app/demo/fonts/local, peso do nome] */
const FONTES = {
  couro: ["barbearia3/files/suez-one-latin-400-normal", 400],
  folhinha: ["barbearia3/files/caprasimo-latin-400-normal", 400],
  pente: ["barbearia3/files/smooch-sans-latin-900-normal", 900],
  degrade: ["barbearia3/files/gabarito-latin-wght-normal", 900],
  tabela: ["barbearia/files/schibsted-grotesk-latin-wght-normal", 900],
  fachada: ["barbearia/files/special-gothic-expanded-one-latin-400-normal", 400],
  cadeira: ["barbearia/files/alfa-slab-one-latin-400-normal", 400],
};
const LETRAS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 .,&'’-/!";

const arquivos = Object.fromEntries(
  await Promise.all(
    Object.entries(FONTES).map(async ([id, [arquivo, peso]]) => {
      const bytes = await fs.readFile(path.join(RAIZ, "src/app/demo/fonts/local", `${arquivo}.woff2`));
      return [id, [bytes.toString("base64"), peso]];
    }),
  ),
);
const navegador = await chromium.launch({ executablePath: CHROMIUM });
const pagina = await navegador.newPage();
const medidas = await pagina.evaluate(
  async ({ arquivos, LETRAS }) => {
    const pincel = document.createElement("canvas").getContext("2d");
    const saida = {};
    for (const [id, [bytes, peso]] of Object.entries(arquivos)) {
      const fonte = new FontFace(`medir-${id}`, `url(data:font/woff2;base64,${bytes})`, { weight: "100 900" });
      document.fonts.add(await fonte.load());
      pincel.font = `${peso} 1000px "medir-${id}"`;
      saida[id] = Object.fromEntries([...LETRAS].map((l) => [l, Math.round(pincel.measureText(l).width) / 1000]));
    }
    return saida;
  },
  { arquivos, LETRAS },
);
await navegador.close();
const destino = path.join(RAIZ, "src/components/demos/barbearia3/letras.json");
await fs.writeFile(destino, `{\n${Object.entries(medidas).map(([id, m]) => ` ${JSON.stringify(id)}: ${JSON.stringify(m)}`).join(",\n")}\n}\n`);
console.log(path.relative(RAIZ, destino));
