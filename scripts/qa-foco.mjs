/**
 * O PONTO PRINCIPAL da foto (aba Imagens, `src/lib/demos/foto/foco.ts`) chega
 * a todo recorte de toda skin: em cada personalidade, a mesma foto entra em
 * pé e deitada em todos os espaços, com o assunto perto da beirada, e tem de
 * cair dentro da parte visível da caixa. A regra da skin não pode vencer a do
 * ponto, nem o recorte (`overflow`, círculo) deixar o assunto de fora.
 *
 *   npx next build && node scripts/qa-foco.mjs --sem-build [--skin=] [--raiz=]
 */
import path from "node:path";

import { chromium } from "playwright-core";

import { CHROMIUM, RAIZ, subirServidor } from "./qa-servidor.mjs";

const opcao = (nome) => process.argv.find((a) => a.startsWith(`--${nome}=`))?.slice(nome.length + 3);
const LARGURAS = [390, 1280];
const FOTOS = [
  { arquivo: "/demos/barbearia2/foto/equipe-2.webp", medida: "1200x1600", ponto: [30, 15] },
  { arquivo: "/demos/barbearia2/foto/equipe-2.webp", medida: "1200x1600", ponto: [70, 85] },
];

const app = await subirServidor({
  build: !process.argv.includes("--sem-build"),
  raiz: opcao("raiz") ? path.resolve(opcao("raiz")) : RAIZ,
});
const navegador = await chromium.launch({ executablePath: CHROMIUM });
const falhas = [];
let medidas = 0;
try {
  const { skins } = await fetch(`${app.base}/interno/demo-qa/registro`, {
    headers: { cookie: `${app.cookie.name}=${app.cookie.value}` },
  }).then((r) => r.json());
  const contexto = await navegador.newContext({ reducedMotion: "reduce" });
  await contexto.addCookies([app.cookie]);
  const page = await contexto.newPage();
  for (const skin of skins.filter((s) => !opcao("skin") || s.id === opcao("skin"))) {
    for (const preset of skin.personalidades)
      for (const width of LARGURAS)
        for (const { arquivo, medida, ponto } of FOTOS) {
          await page.setViewportSize({ width, height: 844 });
          const query = new URLSearchParams({
            skin: skin.id,
            preset,
            intro: "0",
            efeito: "nenhum",
            led: "desligado",
            fotos: skin.espacos.map((e) => `${e}:${arquivo}@${medida}@${ponto.join(",")}`).join(";"),
          });
          await page.goto(`${app.base}/interno/demo-qa?${query}`, { waitUntil: "domcontentloaded" });
          const lidas = await page.evaluate(
            ({ arquivo, medida, ponto }) => {
              const [largura, altura] = medida.split("x").map(Number);
              return [...document.images]
                .filter((img) => img.getAttribute("src") === location.origin + arquivo && img.offsetWidth > 24)
                .map((img) => {
                  const estilo = getComputedStyle(img);
                  const caixa = img.getBoundingClientRect();
                  if (estilo.objectFit !== "cover") return { slot: img.dataset.demoSlot, inteira: true };
                  const escala = Math.max(caixa.width / largura, caixa.height / altura);
                  const [px, py] = estilo.objectPosition.split(" ").map((v) => parseFloat(v) / 100);
                  const x = caixa.left + (caixa.width - largura * escala) * px + (ponto[0] / 100) * largura * escala;
                  const y = caixa.top + (caixa.height - altura * escala) * py + (ponto[1] / 100) * altura * escala;
                  // A parte visível: a interseção com tudo o que recorta em volta.
                  let corte = { l: caixa.left, t: caixa.top, r: caixa.right, b: caixa.bottom };
                  for (let el = img.parentElement; el && el !== document.body; el = el.parentElement) {
                    const e = getComputedStyle(el);
                    if (e.overflowX === "visible" && e.overflowY === "visible") continue;
                    if (e.overflowX === "auto" || e.overflowX === "scroll") break;
                    const r = el.getBoundingClientRect();
                    // Só quem enquadra a foto: a página inteira também esconde o que passa.
                    if (r.width > caixa.width * 1.5 || r.height > caixa.height * 1.5) break;
                    corte = { l: Math.max(corte.l, r.left), t: Math.max(corte.t, r.top), r: Math.min(corte.r, r.right), b: Math.min(corte.b, r.bottom) };
                  }
                  return {
                    slot: img.dataset.demoSlot,
                    caixa: `${Math.round(caixa.width)}x${Math.round(caixa.height)}`,
                    dentro: x > corte.l && x < corte.r && y > corte.t && y < corte.b,
                    posicao: estilo.objectPosition,
                  };
                });
            },
            { arquivo, medida, ponto },
          );
          medidas += lidas.length;
          for (const l of lidas)
            if (!l.inteira && !l.dentro)
              falhas.push(`${skin.id} · ${preset} · ${width} · ${l.slot} ${l.caixa}: ponto ${ponto} fora, object-position ${l.posicao}`);
        }
    console.log(`[foco] ${skin.id}: ok até aqui, ${medidas} recortes medidos`);
  }
} finally {
  await navegador.close();
  app.encerrar();
}
if (medidas === 0) falhas.push("nenhum recorte medido");
if (falhas.length > 0) {
  console.error(`\n[foco] ${falhas.length} de ${medidas} recortes perdem o ponto:\n  ${falhas.join("\n  ")}`);
  process.exit(1);
}
console.log(`[foco] ${medidas} recortes, todos com o ponto à vista`);
