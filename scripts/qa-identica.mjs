/**
 * "Demo existente não muda": o HTML fora do `<style>` e a captura da página
 * inteira são idênticos aos de OUTRA cópia do repo (a branch padrão), pixel a
 * pixel, em 390 e 1280 px, em toda skin e toda personalidade.
 *
 *   git worktree add ../base origin/<branch padrão>   (instalar e buildar lá)
 *   npx next build && node scripts/qa-identica.mjs --base=../base
 *
 * `--skin=` e `--preset=` recortam. `--comp=original` compara a página com a
 * composição ligada nos formatos de hoje. Diferença sai com a faixa da página
 * em que está; `--guardar=<pasta>` grava as duas capturas. `--completa` mede a
 * demo de um comércio (nome e telefone), que tem os botões que a vitrine não tem.
 */
import fs from "node:fs";
import path from "node:path";

import { chromium } from "playwright-core";

import { decodificarPng } from "./png.mjs";
import { CHROMIUM, subirServidor } from "./qa-servidor.mjs";

const opcao = (nome) => process.argv.find((a) => a.startsWith(`--${nome}=`))?.slice(nome.length + 3);
const RAIZ_BASE = path.resolve(opcao("base") ?? "../base-composicao");
const GUARDAR = opcao("guardar");
const LARGURAS = (opcao("larguras") ?? "390,1280").split(",").map(Number);
const PARALELO = 4;
/** `--porta=`: duas rodadas ao mesmo tempo, cada uma com o seu recorte de `--skin=`. */
const PORTA = Number(opcao("porta") ?? 3151);
const TENTATIVAS = 4;
/** Página comprida estoura o limite de textura do Chromium: a captura sai em faixas. */
const FAIXA = 3000;

/** `--completa`: a demo de um comércio, com nome e telefone. Sem ela, a vitrine: nela não há botão de agendar. */
const COMPLETA = process.argv.includes("--completa") ? { avulsa: "1", identidade: "cheia", nome: opcao("nome") ?? "Barbearia do Zeca" } : {};
const query = (extra) => new URLSearchParams({ intro: "0", efeito: "nenhum", led: "desligado", ...COMPLETA, ...extra });

/** O que o servidor mandou, sem folha de estilo, script nem nome de arquivo com hash. */
function semEstilo(html) {
  return html
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<link[^>]*>/g, "")
    .replace(/\/_next\/static\/[^"')\s]+/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
}

async function capturar(page) {
  // Percorre a página para carregar o que é preguiçoso, e volta ao topo.
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 25));
    }
    await document.fonts.ready;
    // `decode()` nunca responde numa imagem preguiçosa fora da tela: quem
    // espera é o `complete`, com teto.
    for (let i = 0; i < 40 && [...document.images].some((img) => img.currentSrc && !img.complete); i++)
      await new Promise((r) => setTimeout(r, 50));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(250);
  const { largura, altura } = await page.evaluate(() => ({
    largura: document.documentElement.clientWidth,
    altura: document.documentElement.scrollHeight,
  }));
  const faixas = [];
  for (let y = 0; y < altura; y += FAIXA) {
    faixas.push(
      await page.screenshot({
        fullPage: true,
        animations: "disabled",
        clip: { x: 0, y, width: largura, height: Math.min(FAIXA, altura - y) },
      }),
    );
  }
  return { altura, faixas };
}

function diferenca(a, b, y0) {
  const pa = decodificarPng(a);
  const pb = decodificarPng(b);
  if (pa.w !== pb.w || pa.h !== pb.h) return { pixels: Infinity, de: y0, ate: y0 + pa.h };
  let pixels = 0;
  let de = Infinity;
  let ate = 0;
  for (let y = 0; y < pa.h; y++)
    for (let x = 0; x < pa.w; x++) {
      const i = (y * pa.w + x) * pa.canais;
      if (pa.px[i] !== pb.px[i] || pa.px[i + 1] !== pb.px[i + 1] || pa.px[i + 2] !== pb.px[i + 2]) {
        pixels++;
        de = Math.min(de, y);
        ate = y;
      }
    }
  return { pixels, de: y0 + de, ate: y0 + ate };
}

const [antes, agora] = await Promise.all([
  subirServidor({ porta: PORTA, build: false, raiz: RAIZ_BASE }),
  subirServidor({ porta: PORTA + 1, build: false }),
]);
const browser = await chromium.launch({ executablePath: CHROMIUM });
const falhas = [];
const repetidas = [];
let iguais = 0;

try {
  const buscar = (app, extra) =>
    fetch(`${app.base}/interno/demo-qa?${query(extra)}`, {
      headers: { cookie: `${app.cookie.name}=${app.cookie.value}` },
      redirect: "manual",
    }).then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status} em ${query(extra)}`))));

  const { skins } = await fetch(`${agora.base}/interno/demo-qa/registro`, {
    headers: { cookie: `${agora.cookie.name}=${agora.cookie.value}` },
  }).then((r) => r.json());
  const tarefas = skins
    .filter((s) => !opcao("skin") || opcao("skin").split(",").includes(s.id))
    .flatMap((s) => s.personalidades.map((preset) => ({ skin: s.id, preset })))
    .filter((t) => !opcao("preset") || t.preset === opcao("preset"));
  console.log(`${tarefas.length} personalidades, ${LARGURAS.join(" e ")} px`);

  async function fotografar(app, skin, preset, width) {
    const ctx = await browser.newContext({
      viewport: { width, height: width < 700 ? 844 : 900 },
      reducedMotion: "reduce",
    });
    await ctx.addCookies([app.cookie]);
    const page = await ctx.newPage();
    page.setDefaultTimeout(20_000);
    const extra = app === agora && opcao("comp") ? { comp: opcao("comp") } : {};
    await page.goto(`${app.base}/interno/demo-qa?${query({ skin, preset, ...extra })}`, {
      waitUntil: "load",
    });
    const captura = await capturar(page);
    await ctx.close();
    return captura;
  }

  async function umaPersonalidade({ skin, preset }) {
    const nome = `${skin}/${preset}`;
    const [htmlA, htmlB] = await Promise.all([
      buscar(antes, { skin, preset }),
      buscar(agora, { skin, preset, ...(opcao("comp") && { comp: opcao("comp") }) }),
    ]);
    if (semEstilo(htmlA) !== semEstilo(htmlB)) {
      const [a, b] = [semEstilo(htmlA), semEstilo(htmlB)];
      let i = 0;
      while (a[i] === b[i]) i++;
      falhas.push(`${nome}: HTML difere em "${b.slice(Math.max(0, i - 60), i + 80)}"`);
    }
    for (const width of LARGURAS) {
      // Quadro de animação e foto que termina de decodificar tarde mudam de uma
      // captura para a outra do MESMO site: só é diferença a que se repete.
      let a, b, partes;
      let igual = false;
      for (let tentativa = 1; tentativa <= TENTATIVAS && !igual; tentativa++) {
        [a, b] = await Promise.all([antes, agora].map((app) => fotografar(app, skin, preset, width)));
        partes = a.faixas
          .map((faixa, i) =>
            b.faixas[i] && !faixa.equals(b.faixas[i])
              ? diferenca(faixa, b.faixas[i], i * FAIXA)
              : null,
          )
          .filter((d) => d && d.pixels > 0);
        igual = a.altura === b.altura && partes.length === 0;
        if (igual && tentativa > 1) repetidas.push(`${nome} em ${width} (${tentativa}ª captura)`);
      }
      if (igual) {
        iguais++;
        continue;
      }
      const total = partes.reduce((n, d) => n + d.pixels, 0);
      falhas.push(
        `${nome} em ${width}: altura ${a.altura} → ${b.altura}, ${total} pixels, faixa ${partes.map((d) => `${d.de}–${d.ate}`).join(", ")}`,
      );
      if (GUARDAR) {
        fs.mkdirSync(GUARDAR, { recursive: true });
        for (const [lado, captura] of [["antes", a], ["agora", b]])
          captura.faixas.forEach((f, i) =>
            fs.writeFileSync(path.join(GUARDAR, `${skin}-${preset}-${width}-${i}-${lado}.png`), f),
          );
      }
    }
  }

  const fila = [...tarefas];
  await Promise.all(
    Array.from({ length: PARALELO }, async () => {
      while (fila.length > 0) await umaPersonalidade(fila.shift());
    }),
  );
} finally {
  await browser.close();
  antes.encerrar();
  agora.encerrar();
}

if (repetidas.length) console.log(`Iguais ao repetir: ${repetidas.join(", ")}`);
for (const f of falhas) console.log(`✗ ${f}`);
console.log(`${iguais} capturas idênticas, ${falhas.length} diferenças.`);
process.exit(falhas.length ? 1 : 0);
