/**
 * Mede a PROPORÇÃO (largura ÷ altura) de cada espaço de foto, na página real
 * em 390 px, por skin, variante e slot, e grava em
 * src/lib/simulacao/proporcoes.json. É com ela que a área do dono recorta a
 * foto que ele tira (ver src/lib/simulacao/trabalhos.ts). Slot que a variante
 * não mostra não aparece no arquivo, e por isso não é oferecido.
 *
 * Rode ao criar skin, variante ou slot, ou ao mudar a caixa de uma foto.
 *
 * Uso: node scripts/medir-proporcoes.mjs [--sem-build]
 */
import fs from "node:fs/promises";
import path from "node:path";

import { chromium } from "playwright-core";

import { VARIANTES_POR_SKIN } from "../src/lib/demos/capturas/variantes.mjs";
import { CHROMIUM, RAIZ, subirServidor } from "./qa-servidor.mjs";

const SAIDA = path.join(RAIZ, "src/lib/simulacao/proporcoes.json");

const servidor = await subirServidor({ build: !process.argv.includes("--sem-build") });
const browser = await chromium.launch({ executablePath: CHROMIUM });
const medidas = {};
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await ctx.addCookies([servidor.cookie]);
  const fila = Object.entries(VARIANTES_POR_SKIN).flatMap(([skin, variantes]) => variantes.map((v) => [skin, v]));
  for (const [skin, v] of fila) (medidas[skin] ??= {})[v] = {};
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      const page = await ctx.newPage();
      for (let alvo = fila.shift(); alvo; alvo = fila.shift()) {
        const [skin, variante] = alvo;
        await page.goto(`${servidor.base}/interno/demo-qa?skin=${skin}&preset=${variante}&intro=0&efeito=nenhum&led=desligado`, { waitUntil: "load" });
        medidas[skin][variante] = await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y);
            await new Promise((ok) => setTimeout(ok, 30));
          }
          // Como a página fica com a foto do dono: há skin que troca de moldura.
          document.querySelectorAll('img[data-demo-slot^="imagens."]').forEach((img) => img.setAttribute("data-ap-foto", ""));
          await new Promise((ok) => setTimeout(ok, 250));
          const maior = {};
          for (const img of document.querySelectorAll('img[data-demo-slot^="imagens."],[data-demo-slot^="imagens."] img')) {
            const slot = img.closest("[data-demo-slot]").dataset.demoSlot.slice("imagens.".length);
            // Tamanho de desenho, sem o que animação e rotação somam.
            const { offsetWidth: l, offsetHeight: a } = img;
            if (l < 40 || a < 40 || (maior[slot]?.area ?? 0) >= l * a) continue;
            maior[slot] = { area: l * a, razao: Math.round((l / a) * 100) / 100 };
          }
          return Object.fromEntries(Object.entries(maior).sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true })).map(([s, m]) => [s, m.razao]));
        });
      }
    }),
  );
} finally {
  await browser.close();
  servidor.encerrar();
}
const texto = Object.entries(medidas)
  .map(([skin, vs]) => `  ${JSON.stringify(skin)}: {\n${Object.entries(vs).map(([v, m]) => `    ${JSON.stringify(v)}: ${JSON.stringify(m)}`).join(",\n")}\n  }`)
  .join(",\n");
await fs.writeFile(SAIDA, `{\n${texto}\n}\n`);
console.log(`gravado em ${path.relative(RAIZ, SAIDA)}`);
process.exit(0);
