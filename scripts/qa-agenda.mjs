/**
 * CADA BOTÃO ABRE O QUE DIZ, na página pública: toda skin, toda personalidade,
 * nos três modos de "Como o cliente agenda", no celular. Toca em cada botão de
 * contato e confere o que abriu.
 *
 *   npx next build && node scripts/qa-agenda.mjs [--skin=a,b] [--modo=site]
 *
 * `--so=toques` (padrão, junto das outras), `--so=casos` (sem horário, fechado
 * hoje, meia-noite, um serviço, 14 serviços, sem WhatsApp, outro idioma…),
 * `--so=peso` (o que a página baixa antes e depois da folha). `--fotos` guarda
 * as capturas em qa-shots/agenda. A apresentação tem o laço dela
 * (scripts/qa-apresentacao.mjs).
 */
import fs from "node:fs";
import path from "node:path";

import { chromium } from "playwright-core";

import { CHROMIUM, SAIDA, subirServidor } from "./qa-servidor.mjs";

const opcao = (nome) => process.argv.find((a) => a.startsWith(`--${nome}=`))?.slice(nome.length + 3);
const tem = (nome) => process.argv.includes(`--${nome}`);
const PARTES = (opcao("so") ?? "toques,casos,peso").split(",");
const MODOS = (opcao("modo") ?? "site,ambos,whatsapp").split(",");
const PASTA = path.join(SAIDA, "agenda");
const PARALELO = 6;
fs.mkdirSync(PASTA, { recursive: true });

const falhas = [];
const exigir = (certo, texto) => {
  if (!certo) {
    falhas.push(texto);
    console.log(`✗ ${texto}`);
  }
};

const servidor = await subirServidor({ porta: Number(process.env.QA_PORTA ?? 3161), build: tem("build") });
const { base, cookie } = servidor;
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ["--no-sandbox"] });

const endereco = (extra) =>
  `${base}/interno/demo-qa?${new URLSearchParams({ intro: "0", efeito: "nenhum", led: "desligado", avulsa: "1", identidade: "cheia", ...extra })}`;

/** Um celular que anota para onde cada toque iria, sem sair da página. */
async function celular(opcoes = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
    timezoneId: "America/Sao_Paulo",
    ...opcoes,
  });
  await ctx.addCookies([cookie]);
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__toques = [];
    // Na captura: há cartão que segura a subida do toque. Link de contato nunca
    // sai daqui; quem o segurou de verdade é quem chamou `preventDefault` depois.
    const anotar = (e) => {
      const a = e.target.closest?.("a[href]");
      if (!a) return;
      const toque = { href: a.href, seguro: false };
      window.__toques.push(toque);
      if (!/^(https:\/\/wa\.me|tel:)/.test(a.href)) return;
      e.preventDefault();
      e.preventDefault = () => void (toque.seguro = true);
    };
    window.addEventListener("click", anotar, true);
    window.open = (u) => (window.__toques.push({ href: String(u), seguro: false }), null);
  });
  page.erros = [];
  page.on("pageerror", (e) => page.erros.push(e.message));
  return { ctx, page };
}

async function emParalelo(lista, fazer) {
  const fila = [...lista];
  await Promise.all(
    Array.from({ length: PARALELO }, async () => {
      for (let x = fila.shift(); x; x = fila.shift()) await fazer(x);
    }),
  );
}

const fechar = async (page) => {
  while (await page.locator(".apx-dialogo").count()) {
    await page.keyboard.press("Escape");
    await page.waitForTimeout(190);
  }
};

const { skins } = await (await fetch(`${base}/interno/demo-qa/registro`, { headers: { cookie: `${cookie.name}=${cookie.value}` } })).json();
const pedidas = opcao("skin")?.split(",");
const alvos = skins
  .filter((s) => !pedidas || pedidas.includes(s.id))
  .flatMap((s) => s.personalidades.map((p) => ({ skin: s.id, preset: p })));

/** Um toque em cada botão de contato da página. */
async function tocarTudo(alvo, modo) {
  const nome = `${alvo.skin}/${alvo.preset} ${modo}`;
  const { ctx, page } = await celular();
  try {
    await page.goto(endereco({ ...alvo, agenda: modo }), { waitUntil: "load" });
    await page.waitForFunction(() => document.querySelector('a[data-ag="agendar"]') === null || !!window.__radarAg);
    if (tem("fotos") && modo === "site") await page.screenshot({ path: path.join(PASTA, `${alvo.skin}-${alvo.preset}.png`), fullPage: true });
    const botoes = await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="https://wa.me"],a[data-ag]')].map((a, i) => {
        a.dataset.qa = String(i);
        const caixa = a.getBoundingClientRect();
        return {
          i,
          texto: (a.textContent || a.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40),
          classe: a.closest('[data-ag="zap"],[data-lancheria-app] #rodape a') ? "zap" : (a.dataset.ag ?? null),
          // Escondido por media query (o menu do computador) não se toca no celular.
          aparece: caixa.width > 0 && caixa.height > 0,
        };
      }),
    );
    if (modo === "site") {
      // O botão do WhatsApp some, e nada pode ficar no lugar dele.
      const sobras = await page.evaluate(() => {
        const cheio = (el) => [...el.querySelectorAll("img,svg,video,canvas,input,button,iframe")].some((x) => x.getClientRects().length) || el.innerText.trim() !== "";
        return [...document.querySelectorAll('[data-ag="zap"]')].flatMap((zap) => {
          let vazio = null;
          for (let e = zap.parentElement; e && e !== document.body && !cheio(e); e = e.parentElement) vazio = e;
          return vazio && vazio.getBoundingClientRect().height > 1 ? [`${vazio.tagName.toLowerCase()}.${vazio.className} (${Math.round(vazio.getBoundingClientRect().height)} px)`] : [];
        });
      });
      const dizem = await page.evaluate(() => document.body.innerText.split("\n").filter((l) => /whats/i.test(l)).slice(0, 3));
      exigir(dizem.length === 0, `${nome}: ainda fala em WhatsApp: ${dizem.join(" | ")}`);
      exigir(sobras.length === 0, `${nome}: sobrou caixa vazia: ${sobras.join(" | ")}`);
    }
    if (modo === "whatsapp") exigir(botoes.every((b) => b.classe === null || b.classe === "zap"), `${nome}: página como sempre foi, sem marca`);
    let abertas = 0;
    for (const b of botoes) {
      if (!b.aparece) continue;
      if (modo === "site") exigir(b.classe !== "zap", `${nome}: "${b.texto}" é do WhatsApp e continua à vista`);
      await page.evaluate((i) => {
        window.__toques = [];
        document.querySelector(`[data-qa="${i}"]`).click();
      }, b.i);
      if (b.classe === "agendar" && modo !== "whatsapp") {
        const abriu = await page.locator(".apx-folha").first().waitFor({ timeout: 6000 }).then(() => true, () => false);
        exigir(abriu, `${nome}: "${b.texto}" abre a folha do site`);
        if (!abriu) continue;
        abertas += 1;
        const texto = await page.locator(".apx-folha").first().innerText();
        exigir(!/Demonstração|Agendado|Enviado/.test(texto), `${nome}: a folha pública não finge (${texto.slice(0, 60)})`);
        await fechar(page);
      } else {
        const [toque] = await page.evaluate(() => window.__toques);
        exigir(toque && !toque.seguro && /^https:\/\/wa\.me/.test(toque.href), `${nome}: "${b.texto}" abre o WhatsApp`);
      }
    }
    exigir(page.erros.length === 0, `${nome}: erro na página: ${page.erros[0]}`);
    return { botoes: botoes.filter((b) => b.aparece).length, abertas };
  } catch (e) {
    exigir(false, `${nome}: ${e.message.split("\n")[0]}`);
    return { botoes: 0, abertas: 0 };
  } finally {
    await ctx.close();
  }
}

if (PARTES.includes("toques")) {
  const inicio = Date.now();
  const soma = Object.fromEntries(MODOS.map((m) => [m, { botoes: 0, abertas: 0 }]));
  await emParalelo(alvos.flatMap((a) => MODOS.map((m) => [a, m])), async ([a, m]) => {
    const r = await tocarTudo(a, m);
    soma[m].botoes += r.botoes;
    soma[m].abertas += r.abertas;
  });
  for (const [m, { botoes, abertas }] of Object.entries(soma)) console.log(`${m}: ${botoes} botões tocados, ${abertas} abriram a folha`);
  console.log(`${alvos.length} personalidades em ${Math.round((Date.now() - inicio) / 1000)} s`);
}

if (PARTES.includes("casos")) await (await import("./qa-agenda-casos.mjs")).casos({ celular, endereco, exigir, fechar, emParalelo, PASTA });
if (PARTES.includes("peso")) await (await import("./qa-agenda-casos.mjs")).peso({ celular, endereco, exigir });

await browser.close();
servidor.encerrar();
console.log(falhas.length === 0 ? "\nTudo certo." : `\n${falhas.length} falha(s).`);
process.exit(falhas.length === 0 ? 0 : 1);
