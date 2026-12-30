/**
 * COMPOSIÇÃO DAS DEMOS: o portão que mede seção × formato × personalidade, cada
 * acabamento e páginas sorteadas pelo motor com dados difíceis. Vale para toda
 * skin que declara `composicao` no registro (lido de /interno/demo-qa/registro:
 * aqui não há lista à mão).
 *
 *   node scripts/qa-composicao.mjs                     # build + tudo
 *   node scripts/qa-composicao.mjs --sem-build --so=celulas --skin=advocacia-acervo
 *   node scripts/qa-composicao.mjs --so=sorteio --fatia=1/4
 *   node scripts/qa-composicao.mjs --so=folhas         # imagens para OLHAR
 *   node scripts/qa-composicao.mjs --so=alturas        # regrava alturas.json das skins
 *
 * Partes (`--so=a,b`):
 *   celulas      todo formato em toda personalidade, em 360, 390, 768 e 1280 px
 *   acabamento   todo valor que a personalidade aceita, em cima de todo formato;
 *                os pares entre dois eixos mudam de página em página
 *   sorteio      60 páginas do motor por personalidade (`--quantas=`), com nome
 *                de 40 e de 4 letras, identidade mínima, 3 e 14 serviços, sem
 *                preço, foto deitada em espaço em pé, site amarelo/vermelho/preto
 *   aberturas    a primeira tela de TODA skin, em 360×740, 390×844 e 412×915, com
 *                nomes de letreiro (`--nomes=30`: a lista comprida): nome inteiro,
 *                botão principal à vista e nenhum dos dois embaixo do WhatsApp.
 *                Reprova nas barbearias; nas outras, só lista. E, onde há
 *                composição, em 360×740: toda abertura em toda silhueta (canto,
 *                divisória, moldura), com nome de 40, 21 e 4 letras e foto própria
 *                em pé (grava a folha); e em 1280×800, o nome inteiro à vista
 *   movimento    fps e CLS da composição mais pesada de cada skin
 *   folhas       por seção: personalidades nas linhas, formatos nas colunas
 *                (`--cinza`: 120 px de largura e sem cor. Não dá para distinguir
 *                dois formatos? Então são o mesmo formato)
 *   alturas      altura de cada formato a 390 px (a regra de altura do motor)
 *
 * Reprova: texto cortado, coberto, riscado por linha decorativa ou com palavra
 * partida; contraste abaixo de 4,5 (3 em letra grande); sobra lateral; imagem
 * com caixa zero; toque menor que 44 px; botão principal fora da primeira tela
 * em 360×740 ou embaixo do WhatsApp; texto que sumiu ou apareceu em relação ao
 * original. O fundo do texto é lido do PIXEL, com a letra apagada: foto,
 * degradê e desenho entram na conta.
 *
 * `--agenda=site|ambos` mede as mesmas páginas com os horários à vista.
 * `--servidor=<json>` usa um servidor já de pé ({ base, cookie }), para iterar.
 */
import fs from "node:fs/promises";
import path from "node:path";

import { chromium } from "playwright-core";
import sharp from "sharp";

import { CHROMIUM, RAIZ, SAIDA, subirServidor } from "./qa-servidor.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split(/=(.*)/s);
    return [k, v ?? "1"];
  }),
);
const lista = (v) => v?.split(",").filter(Boolean);
const PARTES = lista(args.so) ?? ["celulas", "acabamento", "sorteio", "aberturas", "movimento"];
const LARGURAS = (lista(args.larguras) ?? ["360", "390", "768", "1280"]).map(Number);
const QUANTAS = Number(args.quantas ?? 60);
const [FATIA, FATIAS] = (args.fatia ?? "1/1").split("/").map(Number);
const PARALELO = Number(args.paralelo ?? 4);
const ALTURA_DA_TELA = { 360: 740, 390: 844, 768: 1024, 1280: 800 };
const PASTA = path.join(SAIDA, "composicao");

/* ── Dentro da página ─────────────────────────────────────────────────── */

/** Tudo que o quadro à vista tem de errado, e as linhas de texto para o contraste. */
function medirQuadro({ de, ate }) {
  const problemas = [];
  const linhas = [];
  const nomeDe = (el) => el.closest("[data-d-secao]")?.dataset.dSecao ?? (el.closest("footer") ? "rodapé" : "página");
  const visivel = (el) => {
    // Resposta de `<details>` fechado e menu recolhido têm caixa, mas não estão na tela.
    if (!el.checkVisibility()) return false;
    for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) < 0.05) return false;
      if (s.position === "absolute" && (s.clip !== "auto" || s.clipPath === "inset(50%)")) return false;
    }
    return true;
  };
  const geometria = (e) => e instanceof SVGGeometryElement;
  /** O elemento pinta neste ponto? (caixa transparente por cima não tapa nada) */
  const pinta = (e, x, y) => {
    const s = getComputedStyle(e);
    if (s.visibility === "hidden" || Number(s.opacity) < 0.05) return false;
    if (["IMG", "VIDEO", "CANVAS"].includes(e.tagName)) return true;
    if (geometria(e)) return s.fill !== "none" || s.stroke !== "none";
    if (e instanceof SVGElement) return false;
    const alfa = /rgba\(.*,\s*([\d.]+)\)|\/\s*([\d.]+)\)/.exec(s.backgroundColor);
    if (s.backgroundColor !== "transparent" && !(alfa && Number(alfa[1] ?? alfa[2]) < 0.1)) return true;
    if (s.backgroundImage.includes("url(")) return true;
    return [...e.childNodes].some((n) => {
      if (n.nodeType !== 3 || !n.textContent.trim()) return false;
      const r = document.createRange();
      r.selectNodeContents(n);
      return [...r.getClientRects()].some((c) => x > c.left && x < c.right && y > c.top + c.height * 0.2 && y < c.bottom - c.height * 0.2);
    });
  };

  const anda = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let no = anda.nextNode(); no; no = anda.nextNode()) {
    const el = no.parentElement;
    const texto = no.textContent.trim();
    if (!texto || !el || el.closest("style, script, noscript, title, .d-zap, nextjs-portal")) continue;
    const faixa = document.createRange();
    faixa.selectNodeContents(no);
    const rects = [...faixa.getClientRects()].filter((r) => r.width > 1 && r.height > 1);
    if (!rects.some((r) => (r.top + r.bottom) / 2 >= de && (r.top + r.bottom) / 2 < ate)) continue;
    if (!visivel(el)) continue;
    const enfeite = Boolean(el.closest("[aria-hidden=true]"));
    const s = getComputedStyle(el);
    let alfa = 1;
    for (let e = el; e; e = e.parentElement) alfa *= Number(getComputedStyle(e).opacity);

    if (rects.length > 1 && !enfeite) {
      for (const m of no.textContent.matchAll(/[\p{L}]{4,}/gu)) {
        if (/[@./\d-]/.test(no.textContent[m.index - 1] ?? "") || /[@./-]/.test(no.textContent[m.index + m[0].length] ?? "")) continue;
        const r = document.createRange();
        r.setStart(no, m.index);
        r.setEnd(no, m.index + m[0].length);
        const topos = new Set([...r.getClientRects()].filter((c) => c.width > 1).map((c) => Math.round(c.top)));
        if (topos.size > 1) problemas.push({ tipo: "palavra partida", secao: nomeDe(el), detalhe: m[0] });
      }
    }

    for (const r of rects) {
      const meio = (r.top + r.bottom) / 2;
      if (meio < de || meio >= ate) continue;
      // Texto em pé (writing-mode): a linha corre de cima a baixo, e a sobra da caixa da letra fica dos lados.
      const emPe = s.writingMode.startsWith("vertical");
      const [folgaX, folgaY] = emPe ? [r.width * 0.3, 2] : [2, r.height * 0.3];
      const colunas = Math.max(3, Math.min(90, Math.round((emPe ? r.height : r.width) / 5)));
      let fora = 0, tapado = 0, riscado = 0, total = 0, culpado = "";
      for (const fy of [0.38, 0.5, 0.64]) {
        for (let i = 0; i < colunas; i++) {
          const x = emPe ? r.left + r.width * fy : r.left + 1 + ((r.width - 2) * (i + 0.5)) / colunas;
          const y = emPe ? r.top + 1 + ((r.height - 2) * (i + 0.5)) / colunas : r.top + r.height * fy;
          total++;
          const pilha = x < 0 || x >= innerWidth || y < 0 || y >= innerHeight ? [] : document.elementsFromPoint(x, y);
          // Texto que passa da própria caixa acerta a caixa de um pai: conta como à vista.
          const k = pilha.findIndex((e) => e === el || el.contains(e));
          const pai = pilha.findIndex((e) => e.contains(el) && e !== document.body && e !== document.documentElement);
          const pos = k >= 0 ? k : pai;
          if (pos < 0) { fora++; continue; }
          const cima = pilha.slice(0, pos).find((e) => !e.contains(el) && pinta(e, x, y));
          if (cima) { tapado++; culpado = `${cima.tagName.toLowerCase()}.${String(cima.getAttribute("class") ?? "").split(" ")[0]}`; }
          else if (pilha.slice(pos).some((e) => geometria(e) && getComputedStyle(e).stroke !== "none" && getComputedStyle(e).fill === "none" && !e.closest("[data-qa-atras]"))) riscado++;
        }
      }
      const parte = { secao: nomeDe(el), detalhe: texto.slice(0, 40) };
      // Corte por um pai que esconde: a linha passa da caixa dele.
      let corte = false;
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const c = getComputedStyle(e);
        if (/auto|scroll/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1) break;
        if (c.overflowX === "visible" && c.overflowY === "visible") continue;
        const b = e.getBoundingClientRect();
        if (c.overflowX !== "visible" && (r.left < b.left - folgaX || r.right > b.right + folgaX)) corte = true;
        if (c.overflowY !== "visible" && (r.top < b.top - folgaY || r.bottom > b.bottom + folgaY)) corte = true;
      }
      const rola = (() => { for (let e = el; e && e !== document.body; e = e.parentElement) if (/auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1) return true; return false; })();
      if (!enfeite && !rola && (corte || r.left < -folgaX || r.right > innerWidth + folgaX || fora / total > 0.02)) problemas.push({ tipo: "texto cortado", ...parte });
      if (!enfeite && tapado / total > 0.012) problemas.push({ tipo: "texto coberto", ...parte, por: culpado });
      if (!enfeite && riscado / total > 0.03) problemas.push({ tipo: "linha cruza o texto", ...parte });
      const corpo = parseFloat(s.fontSize);
      if (!enfeite && !rola)
        linhas.push({ x: r.left, y: r.top, w: r.width, h: r.height, cor: el instanceof SVGElement ? s.fill : s.webkitTextFillColor || s.color, alfa, grande: corpo >= 24 || (corpo >= 18.66 && Number(s.fontWeight) >= 700), ...parte });
    }
  }
  return { problemas, linhas };
}

/** O que se mede de uma vez só: sobra lateral, imagem vazia, toque, textos e alturas. */
function medirPagina({ celular }) {
  const problemas = [];
  const nomeDe = (el) => el.closest("[data-d-secao]")?.dataset.dSecao ?? (el.closest("footer") ? "rodapé" : "página");
  const raiz = document.scrollingElement;
  if (raiz.scrollWidth > raiz.clientWidth + 1) problemas.push({ tipo: "sobra lateral", secao: "página", detalhe: `${raiz.scrollWidth - raiz.clientWidth}px` });
  const mostrado = (el) => { for (let e = el; e; e = e.parentElement) if (getComputedStyle(e).display === "none") return false; return true; };
  for (const img of document.querySelectorAll("[data-d-secao] img")) {
    const r = img.getBoundingClientRect();
    if (mostrado(img) && (r.width < 2 || r.height < 2)) problemas.push({ tipo: "imagem com caixa zero", secao: nomeDe(img), detalhe: img.dataset.demoSlot ?? img.className });
    if (mostrado(img) && img.complete && !img.naturalWidth) problemas.push({ tipo: "imagem quebrada", secao: nomeDe(img), detalhe: img.currentSrc.slice(-50) });
  }
  if (celular)
    for (const el of document.querySelectorAll("a[href], button, summary, input, [role=button]")) {
      if (el.closest(".d-zap, nextjs-portal") || !mostrado(el)) continue;
      const s = getComputedStyle(el);
      if (s.visibility === "hidden" || (el.closest("details:not([open])") && el.tagName !== "SUMMARY")) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      // A área de toque pode ser esticada por ::before/::after absoluto.
      const extra = ["::before", "::after"].map((p) => getComputedStyle(el, p)).filter((p) => p.content !== "none" && p.position === "absolute").map((p) => [parseFloat(p.width) || 0, parseFloat(p.height) || 0]);
      const w = Math.max(r.width, ...extra.map((e) => e[0])), h = Math.max(r.height, ...extra.map((e) => e[1]));
      if (h < 43.5 || w < 43.5) problemas.push({ tipo: "toque pequeno", secao: nomeDe(el), detalhe: `${(el.textContent.trim() || el.getAttribute("aria-label") || el.tagName).slice(0, 24)} ${Math.round(w)}×${Math.round(h)}` });
    }
  const textos = new Set();
  // Texto que a skin escondia de propósito (display: none): se a composição o mostra, não é texto novo.
  const guardados = new Set();
  const anda = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  // O nome do negócio conta inteiro: cada abertura o parte em linhas diferentes.
  const nome = [];
  for (let no = anda.nextNode(); no; no = anda.nextNode()) {
    const el = no.parentElement;
    const t = no.textContent.replace(/\s+/g, " ").trim().toLocaleLowerCase();
    if (!t || el.closest("style, script, noscript, [aria-hidden=true], .d-zap, nextjs-portal, nav, header")) continue;
    if (el.closest("h1") && mostrado(el)) nome.push(t);
    else (el.closest("details:not([open])") || mostrado(el) ? textos : guardados).add(t);
  }
  if (nome.length > 0) textos.add(nome.join(" "));
  const secoes = [...document.querySelectorAll("[data-d-secao]")].map((e) => {
    const r = e.getBoundingClientRect();
    return { id: e.dataset.dSecao, y: r.top + scrollY, h: r.height };
  });
  return { problemas, textos: [...textos], guardados: [...guardados], secoes, altura: raiz.scrollHeight };
}

/**
 * No alto da página: o botão principal cabe inteiro, o WhatsApp não cai em cima
 * dele nem do segundo, e o nome sai inteiro, sem corte nem palavra partida.
 */
function medirPrimeiraTela() {
  const achados = [];
  const hero = document.querySelector('[data-d-secao="hero"]') ?? document;
  const z = document.querySelector(".d-zap")?.getBoundingClientRect();
  const tapa = (r) => z && z.width && r.left < z.right && r.right > z.left && r.top < z.bottom && r.bottom > z.top;
  const botao = hero.querySelector('[data-demo-slot="secoes.hero.cta"]')?.getBoundingClientRect();
  if (botao?.width) {
    if (botao.bottom > innerHeight + 1 || botao.top < 0) achados.push({ tipo: "botão fora da primeira tela", secao: "hero", detalhe: `${Math.round(botao.bottom)} de ${innerHeight}` });
    if (tapa(botao)) achados.push({ tipo: "botão embaixo do WhatsApp", secao: "hero", detalhe: `${Math.round(botao.top)}–${Math.round(botao.bottom)}` });
  }
  const segundo = hero.querySelector('[data-demo-slot="secoes.hero.ctaSecundaria"]')?.getBoundingClientRect();
  if (segundo?.width && tapa(segundo)) achados.push({ tipo: "segundo botão embaixo do WhatsApp", secao: "hero", detalhe: `${Math.round(segundo.top)}–${Math.round(segundo.bottom)}` });

  // O nome, no h1 e onde a abertura o repete como enfeite (aí só a largura conta).
  const h1 = document.querySelector("h1");
  const limpo = (t) => t.replace(/\s+/g, " ").trim().toLocaleLowerCase();
  const nome = limpo(h1?.textContent ?? "");
  const anda = document.createTreeWalker(hero === document ? document.body : hero, NodeFilter.SHOW_TEXT);
  for (let no = anda.nextNode(); no; no = anda.nextNode()) {
    const el = no.parentElement;
    const texto = limpo(no.textContent);
    if (!texto || !nome.includes(texto) || el.closest("style, script, nav, header")) continue;
    const noTitulo = h1.contains(el);
    if (!noTitulo && !el.closest("[aria-hidden=true]")) continue;
    if (!el.checkVisibility() || el instanceof SVGElement && !el.getBoundingClientRect().width) continue;
    const faixa = document.createRange();
    faixa.selectNodeContents(no);
    const emPe = getComputedStyle(el).writingMode.startsWith("vertical");
    // Letra de SVG esticada por `textLength`: só a caixa do elemento sabe a largura final.
    for (const r of el instanceof SVGElement ? [el.getBoundingClientRect()] : faixa.getClientRects()) {
      if (r.width < 2) continue;
      // Em pé, os lados da linha são a sobra da caixa da letra, e não a letra.
      const lado = emPe ? r.width * 0.3 : 0;
      let sobra = Math.max(-r.left, r.right - innerWidth) - lado;
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const c = getComputedStyle(e), b = e.getBoundingClientRect();
        if (c.overflowX !== "visible") sobra = Math.max(sobra, b.left - r.left - lado, r.right - b.right - lado);
        if (emPe && c.overflowY !== "visible") sobra = Math.max(sobra, b.top - r.top, r.bottom - b.bottom);
      }
      if (sobra > 1) { achados.push({ tipo: noTitulo ? "nome cortado" : "nome repetido cortado", secao: "hero", detalhe: `${texto.slice(0, 24)} ${Math.round(sobra)}px` }); break; }
    }
    if (noTitulo && !(el instanceof SVGElement))
      for (const m of no.textContent.matchAll(/\S+/g)) {
        faixa.setStart(no, m.index);
        faixa.setEnd(no, m.index + m[0].length);
        const linhas = new Set([...faixa.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(emPe ? r.left : r.top)));
        if (linhas.size > 1) achados.push({ tipo: "nome com palavra partida", secao: "hero", detalhe: m[0] });
      }
  }
  return achados;
}

/** Tira do caminho o que persegue a rolagem e liga o toque em tudo (para `elementsFromPoint`). */
function prepararPagina() {
  const css = document.createElement("style");
  css.id = "qa-comp";
  css.textContent = `*{pointer-events:auto!important;scroll-behavior:auto!important} .d-zap,nextjs-portal{display:none!important}`;
  document.head.append(css);
  for (const el of document.querySelectorAll("body *")) {
    const s = getComputedStyle(el);
    if (s.position === "fixed") el.style.setProperty("visibility", "hidden", "important");
    if (s.position === "sticky" && el.getBoundingClientRect().height < 140) el.style.setProperty("position", "relative", "important");
  }
}

/* ── Contraste, no pixel ──────────────────────────────────────────────── */

const canal = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const luz = ([r, g, b]) => 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
const razao = (a, b) => {
  const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const FOLGA_CONTRASTE = 0.1; // arredondamento de 8 bits por canal

function contrasteDaLinha(l, img) {
  const razoes = [];
  const n = Math.max(6, Math.min(60, Math.round(l.w / 6)));
  for (const fy of [0.3, 0.5, 0.7])
    for (let i = 0; i < n; i++) {
      const x = Math.round(l.x + ((i + 0.5) * l.w) / n), y = Math.round(l.y + l.h * fy);
      if (x < 0 || y < 0 || x >= img.width || y >= img.height) continue;
      const o = (y * img.width + x) * img.channels;
      const fundo = [img.data[o], img.data[o + 1], img.data[o + 2]];
      const a = l.rgba[3] * l.alfa;
      razoes.push(razao(l.rgba.slice(0, 3).map((v, k) => v * a + fundo[k] * (1 - a)), fundo));
    }
  if (razoes.length === 0) return undefined;
  razoes.sort((a, b) => a - b);
  // Fio fino atrás da letra não derruba a linha: vale o décimo pior.
  return razoes[Math.floor(razoes.length * 0.1)];
}

/* ── Uma página, numa largura ─────────────────────────────────────────── */

async function assentar(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    const passo = innerHeight * 0.8;
    for (let y = 0; y < document.scrollingElement.scrollHeight; y += passo) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 30));
    }
    const limite = Date.now() + 5000;
    while (Date.now() < limite && [...document.images].some((i) => !i.complete && i.loading !== "lazy")) await new Promise((r) => setTimeout(r, 60));
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 120));
  });
}

async function medir(page, largura, original) {
  const achados = [];
  await page.setViewportSize({ width: largura, height: ALTURA_DA_TELA[largura] ?? 844 });
  await assentar(page);
  if (largura === 360) achados.push(...(await page.evaluate(medirPrimeiraTela)));
  const geral = await page.evaluate(medirPagina, { celular: largura < 900 });
  achados.push(...geral.problemas);
  if (original) {
    const agora = new Set(geral.textos), antes = new Set(original.textos), nosDados = new Set([...original.textos, ...original.guardados]);
    // Resumo montado de textos da página ("Direito Civil, Direito Trabalhista") não é texto à parte: vale o que ele cita.
    const cita = (t, onde) => onde.has(t) || t.split(", ").every((p) => onde.has(p));
    for (const t of antes) if (!cita(t, agora)) achados.push({ tipo: "texto sumiu", secao: "página", detalhe: t.slice(0, 50) });
    for (const t of agora) if (!cita(t, nosDados)) achados.push({ tipo: "texto a mais", secao: "página", detalhe: t.slice(0, 50) });
  }
  await page.evaluate(prepararPagina);
  const tela = ALTURA_DA_TELA[largura] ?? 844;
  const total = await page.evaluate(() => document.scrollingElement.scrollHeight);
  const passo = tela - 120;
  for (let y = 0; y < total; y += passo) {
    const topo = await page.evaluate((v) => (scrollTo(0, v), scrollY), Math.max(0, y - 60));
    // O que está entre as marcas é medido uma vez só, longe das beiradas da tela.
    const { problemas, linhas } = await page.evaluate(medirQuadro, { de: y - topo, ate: y - topo + passo });
    achados.push(...problemas);
    if (linhas.length === 0) continue;
    const apagar = await page.addStyleTag({ content: "*,*::before,*::after{-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}" });
    const { data, info } = await sharp(await page.screenshot({ animations: "disabled" })).raw().toBuffer({ resolveWithObject: true });
    await apagar.evaluate((e) => e.remove());
    const cores = await page.evaluate((cs) => {
      const c = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
      return cs.map((cor) => { c.clearRect(0, 0, 1, 1); c.fillStyle = cor; c.fillRect(0, 0, 1, 1); const [r, g, b, a] = c.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; });
    }, linhas.map((l) => l.cor));
    linhas.forEach((l, i) => {
      l.rgba = cores[i];
      const valor = contrasteDaLinha(l, { data, ...info });
      const minimo = l.grande ? 3 : 4.5;
      if (valor !== undefined && valor < minimo - FOLGA_CONTRASTE)
        achados.push({ tipo: "contraste", secao: l.secao, detalhe: `${l.detalhe} ${valor.toFixed(1)}` });
    });
  }
  const vistos = new Set();
  return {
    secoes: geral.secoes,
    altura: geral.altura,
    textos: geral.textos,
    achados: achados.filter((a) => {
      const chave = `${a.tipo}|${a.secao}|${a.detalhe}`;
      return !vistos.has(chave) && vistos.add(chave);
    }),
  };
}

/* ── Servidor, registro e fila ────────────────────────────────────────── */

const servidor = args.servidor
  ? { ...JSON.parse(await fs.readFile(args.servidor, "utf8")), encerrar() {} }
  : await subirServidor({ build: !args["sem-build"] });
const { base, cookie } = servidor;
const { skins } = await (
  await fetch(`${base}/interno/demo-qa/registro`, { headers: { cookie: `${cookie.name}=${cookie.value}` } })
).json();
const alvo = lista(args.skin);
const escolhidas = skins.filter((s) => !alvo || alvo.includes(s.id));
if (escolhidas.length === 0) throw new Error("nenhuma skin no filtro");
await fs.mkdir(PASTA, { recursive: true });

const navegador = await chromium.launch({ executablePath: CHROMIUM });
const endereco = (q) =>
  `${base}/interno/demo-qa?${new URLSearchParams({ intro: "0", efeito: "nenhum", led: "desligado", avulsa: "1", ...(args.agenda && { agenda: args.agenda, identidade: "cheia" }), ...q })}`;

/** Uma página que não responde em 90 s é aberta de novo uma vez; na segunda, a rodada para com o endereço dela. */
const LIMITE_DA_PAGINA = 90000;
async function comPagina(q, fn, opcoes = {}) {
  try {
    return await abrirPagina(q, fn, opcoes);
  } catch (e) {
    // Tempo esgotado numa captura é máquina cheia, não defeito da página: vale a segunda tentativa.
    if (!/sem resposta|TimeoutError/.test(String(e))) throw e;
    console.log(`  página sem resposta, tentando de novo: ${endereco(q)}`);
    return abrirPagina(q, fn, opcoes);
  }
}

async function abrirPagina(q, fn, opcoes) {
  const contexto = await navegador.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", ...opcoes });
  await contexto.addCookies([cookie]);
  const page = await contexto.newPage();
  page.setDefaultTimeout(45000);
  const erros = [];
  let relogio;
  page.on("pageerror", (e) => erros.push(String(e).slice(0, 160)));
  try {
    const r = await page.goto(endereco(q), { waitUntil: "load" });
    if (!r.ok()) throw new Error(`HTTP ${r.status()} em ${endereco(q)}`);
    if (page.url().includes("/login")) throw new Error("sessão recusada pelo servidor");
    return await Promise.race([
      fn(page, erros),
      new Promise((_, nao) => { relogio = setTimeout(() => nao(new Error(`sem resposta em ${endereco(q)}`)), LIMITE_DA_PAGINA); }),
    ]);
  } finally {
    clearTimeout(relogio);
    await contexto.close();
  }
}

async function fila(itens, fn, n = PARALELO) {
  const saida = new Array(itens.length);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, itens.length) }, async () => {
      while (i < itens.length) {
        const k = i++;
        saida[k] = await fn(itens[k], k);
      }
    }),
  );
  return saida;
}

const personalidades = (skin) => lista(args.preset) ?? skin.personalidades;
const existe = (f, p) => !f.de || f.de.includes(p);

/** Uma página mostra um formato de CADA seção: quatro páginas cobrem todas as células. */
function paginasDeCelulas(skin, p) {
  const secoes = Object.entries(skin.composicao.secoes).map(([id, s]) => [id, s.formatos.filter((f) => existe(f, p))]);
  const n = Math.max(...secoes.map(([, f]) => f.length));
  return Array.from({ length: n }, (_, k) => Object.fromEntries(secoes.map(([id, f]) => [id, f[k % f.length].id])));
}
const emComp = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(",");
const reprovado = (skin, p, secao, formato) =>
  skin.composicao.secoes[secao]?.formatos.find((f) => f.id === formato)?.reprovado?.[p];

/** Textos da página sem composição, com os mesmos dados (uma vez por conjunto). */
const guardados = new Map();
const textosDoOriginal = (q, largura) => {
  const chave = JSON.stringify([q, largura]);
  if (!guardados.has(chave))
    guardados.set(chave, comPagina(q, async (page) => {
      await page.setViewportSize({ width: largura, height: 844 });
      return page.evaluate(medirPagina, { celular: false });
    }));
  return guardados.get(chave);
};
/** O conjunto de textos se compara no computador: menu e enfeite do celular ficam de fora. */
const LARGURA_DOS_TEXTOS = 1280;

const relatorio = [];
const registrar = (parte, skin, onde, largura, achados) => {
  for (const a of achados) relatorio.push({ parte, skin: skin.id, onde, largura, ...a });
};

async function medirVarias(parte, skin, itens) {
  await fila(itens, async ({ q, onde, larguras, ignorar }) => {
    const original = await textosDoOriginal(Object.fromEntries(Object.entries(q).filter(([k]) => k !== "comp" && k !== "direcao")), LARGURA_DOS_TEXTOS);
    for (const [i, largura] of larguras.entries()) {
      await comPagina(q, async (page, erros) => {
        const r = await medir(page, largura, largura >= 900 || largura <= 390 ? original : undefined);
        const comp = await page.evaluate(() => document.querySelector("[data-qa-comp]")?.dataset.qaComp);
        registrar(parte, skin, `${onde}${comp ? ` ${comp}` : ""}`, largura, r.achados.filter((a) => !ignorar?.(a)));
        if (i === 0 && erros.length) registrar(parte, skin, onde, largura, erros.map((detalhe) => ({ tipo: "erro na página", secao: "página", detalhe })));
      });
    }
  });
}

/* ── Partes ───────────────────────────────────────────────────────────── */

const DADOS = { nome: "Moura e Prado", identidade: "cheia", depoimentos: "3" };

async function celulas(skin) {
  const itens = personalidades(skin).flatMap((p) =>
    paginasDeCelulas(skin, p).map((formatos) => ({
      q: { skin: skin.id, preset: p, comp: emComp(formatos), ...DADOS },
      onde: `${p} [${emComp(formatos)}]`,
      formatos,
      p,
      larguras: LARGURAS,
      ignorar: (a) => reprovado(skin, p, a.secao, formatos[a.secao]),
    })),
  );
  await medirVarias("celulas", skin, itens.filter((_, i) => i % FATIAS === FATIA - 1));
}

async function acabamento(skin) {
  const itens = personalidades(skin).flatMap((p) => {
    // Só o que a personalidade aceita: um valor reprovado nela tiraria a página inteira da conta.
    const eixos = Object.entries(skin.composicao.acabamento)
      .map(([e, v]) => [e, v.filter((x) => !x.reprovado?.[p])])
      .filter(([, v]) => v.length);
    const n = Math.max(...eixos.map(([, v]) => v.length));
    return paginasDeCelulas(skin, p).flatMap((formatos, j) =>
      Array.from({ length: n }, (_, k) => {
        // Cada página roda todos os valores, e o par entre dois eixos muda de uma página para outra.
        const valores = Object.fromEntries(eixos.map(([e, v], a) => [e, v[(k + j * a) % v.length].id]));
        return {
          q: { skin: skin.id, preset: p, comp: emComp({ ...formatos, ...valores }), ...DADOS },
          onde: `${p} [${emComp(valores)} | ${Object.values(formatos).join(" ")}]`,
          larguras: lista(args.larguras) ? LARGURAS : [360, 1280],
          ignorar: (a) => reprovado(skin, p, a.secao, formatos[a.secao]),
        };
      }),
    );
  });
  await medirVarias("acabamento", skin, itens.filter((_, i) => i % FATIAS === FATIA - 1));
}

const FOTO_DEITADA = "/demos/automotiva/foto/farol-hero.webp@1586x992";
const FOTO_EM_PE = "/demos/automotiva/foto/faixa-hero.webp@1122x1402";
/** Os dados que mais quebram página, um conjunto por sorteio, em rodízio. */
function dadosDoSorteio(skin, i) {
  const espacos = [...new Set(Object.values(skin.composicao.secoes).flatMap((s) => s.fotos ?? []))];
  const fotos = (foto, quais) => quais.map((s) => `${s}:${foto}`).join(";");
  return [
    { ...DADOS },
    { nome: "Oficina e Escritório Bartolomeu Vasconce", identidade: "cheia" }, // 40 letras
    { nome: "Lume", identidade: "cheia", servicos: "3" },
    { nome: "Moura e Prado", identidade: "minima", semPreco: "1" },
    { nome: "Casa Aurora", identidade: "cheia", servicos: "14" },
    { nome: "Bartolomeu", identidade: "cheia", site: "f7c600", fotos: fotos(FOTO_DEITADA, espacos) },
    { nome: "Nove e Meia", identidade: "cheia", site: "c8102e", servicos: "9", semPreco: "1" },
    { nome: "Ateliê Constantinopla", identidade: "minima", site: "000000", servicos: "3" },
    { nome: "Vila Rica", identidade: "cheia", fotos: fotos(FOTO_EM_PE, espacos.slice(0, 1)), servicos: "5" },
    { nome: "Oito", identidade: "minima", servicos: "14", semPreco: "1", site: "14284f" },
  ][i % 10];
}

async function sorteio(skin) {
  const itens = personalidades(skin).flatMap((p) =>
    Array.from({ length: QUANTAS }, (_, i) => ({
      q: { skin: skin.id, preset: p, comp: `sorteio:qa-${i}`, ...(i % 3 === 0 && { direcao: skin.composicao.direcoes.at(-1) }), ...dadosDoSorteio(skin, i) },
      onde: `${p} sorteio ${i}`,
      larguras: lista(args.larguras) ? LARGURAS : [360, [1280, 390, 1280, 768][i % 4]],
    })),
  );
  await medirVarias("sorteio", skin, itens.filter((_, i) => i % FATIAS === FATIA - 1));
}

/** As três telas em que se mede o alto da página. */
const TELAS = [[360, 740], [390, 844], [412, 915]];
const NOMES_COMUNS = ["Corte Certo", "WM Barber", "Mr. Beard", "Barbearia do Zeca", "Navalha 12", "Zé", "Dom Ramon Barbershop", "Oficina e Escritório Bartolomeu Vasconce"];
/** `--nomes=30`: o que se lê em letreiro de barbearia, do mais curto ao mais comprido. */
const NOMES_DE_LETREIRO = [
  ...NOMES_COMUNS, "JB", "Oito", "MAMMA", "Moura", "Bigode", "Dom Bigode", "El Patrón", "Vila Rica", "Seu Antônio", "Barba & Prosa", "Ponta Grossa Barber", "Studio Nogueira", "Tesoura de Ouro",
  "Barbearia Santa Rita", "BARBEARIA WMW", "Gentlemen's Cut", "MM Barbearia Masculina", "Corte Certo Barbearia", "Barbearia do Seu Antônio e Filhos", "Navalhinha", "Constantinopolitano", "Willmar Emmanuel Wommack", "Barbearia & Estética Guimarães Mendonça",
];
/** Barbearias: aqui o achado reprova. Nas outras a medida é nova e só lista (ver `soLista`). */
const COBRADAS = ["barbearia-editorial", "barbearia2-sul", "barbearia-brasileira"];

/** A abertura de hoje, sem composição, em toda skin: três telas, com nomes de letreiro. */
async function aberturaDeHoje(skin) {
  const nomes = args.nomes === "30" ? NOMES_DE_LETREIRO : NOMES_COMUNS;
  const itens = personalidades(skin).flatMap((p) => nomes.map((nome) => ({ p, nome })));
  // Uma aba por fio, sempre a mesma: fonte e foto vêm do cache, e cada nome custa só a página dele.
  const fios = Array.from({ length: Math.min(PARALELO, itens.length) }, async () => {
    const contexto = await navegador.newContext({ viewport: { width: 360, height: 740 }, reducedMotion: "reduce" });
    await contexto.addCookies([cookie]);
    const page = await contexto.newPage();
    page.setDefaultTimeout(45000);
    try {
      for (let item = itens.shift(); item; item = itens.shift()) {
        const { p, nome } = item;
        const q = { skin: skin.id, preset: p, ...DADOS, nome };
        const r = await page.goto(endereco(q), { waitUntil: "domcontentloaded" });
        if (!r.ok() || page.url().includes("/login")) throw new Error(`HTTP ${r.status()} em ${endereco(q)}`);
        for (const [width, height] of TELAS) {
          await page.setViewportSize({ width, height });
          // A letra do nome só pesa quando a fonte dela chegou.
          await page.evaluate(async () => { void document.body.offsetHeight; await document.fonts.ready; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });
          const achados = await page.evaluate(medirPrimeiraTela);
          registrar("aberturas", skin, `${p} [${nome}]`, width, COBRADAS.includes(skin.id) ? achados : achados.map((a) => ({ ...a, soLista: true })));
        }
      }
    } finally {
      await contexto.close();
    }
  });
  await Promise.all(fios);
}

/** Só a primeira tela, que é onde nome comprido empurra o botão para fora ou para baixo do WhatsApp. */
async function aberturas(skin) {
  await aberturaDeHoje(skin);
  if (!skin.composicao || args["so-hoje"]) return;
  const NOMES = ["Oficina e Escritório Bartolomeu Vasconce", "Ateliê Constantinopla", "Lume", "Nove e Meia"];
  const foto = skin.composicao.secoes.hero.fotos?.[0];
  const itens = personalidades(skin).flatMap((p) => {
    const aceitos = Object.entries(skin.composicao.acabamento)
      .map(([e, v]) => [e, v.filter((x) => !x.reprovado?.[p])])
      .filter(([, v]) => v.length);
    const voltas = Math.max(4, ...aceitos.map(([, v]) => v.length));
    return Array.from({ length: voltas }, (_, m) => NOMES.flatMap((nome, n) => skin.composicao.secoes.hero.formatos.filter((f) => existe(f, p)).map((f, i) => {
      // Canto e divisória mudam a silhueta da abertura: cada nome passa por todos os valores deles.
      const passo = { canto: m + n, divisoria: m + n, moldura: m, rotulo: i + n + m, botao: i + m };
      const valores = Object.fromEntries(aceitos.map(([e, v]) => [e, v[passo[e] % v.length].id]));
      return {
        p, f: f.id, n,
        q: { skin: skin.id, preset: p, comp: emComp({ hero: f.id, ...valores }), ...DADOS, nome, ...(foto && n === 3 && { fotos: `${foto}:${FOTO_EM_PE}` }) },
      };
    }))).flat();
  });
  const fotos = await fila(itens, ({ q }) =>
    comPagina(q, async (page) => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(150);
      const { problemas } = await page.evaluate(medirPagina, { celular: true });
      return {
        achados: [...(await page.evaluate(medirPrimeiraTela)), ...problemas.filter((a) => a.secao === "hero" || a.secao === "página")],
        img: (await page.screenshot({ animations: "disabled" })).toString("base64"),
      };
    }, { viewport: { width: 360, height: 740 } }),
  );
  itens.forEach(({ p, f, n }, i) => {
    if (!reprovado(skin, p, "hero", f)) registrar("aberturas", skin, `${p} ${itens[i].q.comp} [${NOMES[n]}]`, 360, fotos[i].achados);
  });
  // No computador, o nome inteiro cabe na primeira tela em toda silhueta.
  const largos = itens.filter(({ n }) => n === 0 || n === 3);
  const nomes = await fila(largos, ({ q }) =>
    comPagina(q, (page) => page.evaluate(async () => {
      await document.fonts.ready;
      const nome = document.querySelector("[data-d-secao] h1, .d-hero h1, h1").getBoundingClientRect();
      return nome.bottom > innerHeight + 1 ? [{ tipo: "nome fora da primeira tela", secao: "hero", detalhe: `${Math.round(nome.bottom)} de ${innerHeight}` }] : [];
    }), { viewport: { width: 1280, height: 800 } }),
  );
  largos.forEach(({ p, f, n, q }, i) => {
    if (!reprovado(skin, p, "hero", f)) registrar("aberturas", skin, `${p} ${q.comp} [${NOMES[n]}]`, 1280, nomes[i]);
  });
  const cols = skin.composicao.secoes.hero.formatos.length * NOMES.length;
  const page = await navegador.newPage({ viewport: { width: cols * 190 + 10, height: 600 } });
  await page.setContent(`<body style="margin:0;background:#777;font:600 11px sans-serif;color:#fff"><div style="display:grid;grid-template-columns:repeat(${cols},180px);gap:10px;padding:10px">${itens.map(({ p, f }, i) => `<div><div style="background:${fotos[i].achados.length ? "#b00" : "#000"};padding:3px">${p} · ${f}</div><img style="width:100%;display:block" src="data:image/png;base64,${fotos[i].img}"></div>`).join("")}</div>`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(PASTA, `${skin.id}-primeira-tela-360.png`), fullPage: true });
  await page.close();
}

/** fps e CLS na página mais pesada (tudo no maior peso), rolando do começo ao fim. */
async function movimento(skin) {
  for (const p of personalidades(skin)) {
    const pesados = Object.fromEntries(
      Object.entries(skin.composicao.secoes).map(([id, s]) => [id, s.formatos.filter((f) => existe(f, p) && !f.reprovado?.[p]).sort((a, b) => b.peso - a.peso)[0].id]),
    );
    const mede = (comp) =>
      comPagina({ skin: skin.id, preset: p, ...(comp && { comp }), ...DADOS }, async (page) => {
        await page.waitForTimeout(700);
        return page.evaluate(async () => {
          const total = document.scrollingElement.scrollHeight - innerHeight;
          const inicio = performance.now(), duracao = 3500;
          let quadros = 0;
          await new Promise((fim) => {
            const passo = (agora) => {
              quadros++;
              const t = (agora - inicio) / duracao;
              scrollTo(0, total * Math.min(1, t));
              if (t < 1) requestAnimationFrame(passo); else fim();
            };
            requestAnimationFrame(passo);
          });
          return { fps: (quadros * 1000) / (performance.now() - inicio), cls: window.__cls ?? 0 };
        });
      }, { reducedMotion: "no-preference", viewport: { width: 390, height: 844 } });
    const [original, composta] = [await mede(), await mede(emComp(pesados))];
    console.log(`  ${skin.id} · ${p}: fps ${composta.fps.toFixed(0)} (original ${original.fps.toFixed(0)}), CLS ${composta.cls.toFixed(3)} (original ${original.cls.toFixed(3)})`);
    const achados = [];
    // Sem GPU, a referência é o original na mesma máquina: abaixo de 45 só reprova se piorou.
    if (composta.fps < 45 && composta.fps < original.fps * 0.85) achados.push({ tipo: "fps", secao: "página", detalhe: `${composta.fps.toFixed(0)} contra ${original.fps.toFixed(0)}` });
    if (composta.cls >= 0.1) achados.push({ tipo: "CLS", secao: "página", detalhe: composta.cls.toFixed(3) });
    registrar("movimento", skin, `${p} [${emComp(pesados)}]`, 390, achados);
  }
}

/** Uma imagem por seção e largura: personalidades nas linhas, formatos nas colunas. */
async function folhas(skin) {
  const cap = lista(args.larguras) ? LARGURAS : args.cinza ? [390] : [390, 1280];
  const secoes = lista(args.secao) ?? Object.keys(skin.composicao.secoes);
  for (const largura of cap) {
    const itens = personalidades(skin).flatMap((p) => paginasDeCelulas(skin, p).map((formatos) => ({ p, formatos })));
    const fotos = await fila(itens, ({ p, formatos }) =>
      comPagina({ skin: skin.id, preset: p, comp: emComp(formatos) + (args.mais ? `,${args.mais}` : ""), ...DADOS }, async (page) => {
        await page.setViewportSize({ width: largura, height: ALTURA_DA_TELA[largura] ?? 844 });
        await assentar(page);
        await page.evaluate(prepararPagina);
        const r = {};
        for (const { id, y, h } of (await page.evaluate(medirPagina, { celular: false })).secoes)
          if (secoes.includes(id)) r[id] = (await page.screenshot({ fullPage: true, animations: "disabled", clip: { x: 0, y, width: largura, height: Math.max(1, Math.min(h, 2600)) } })).toString("base64");
        return r;
      }),
    );
    const escala = args.cinza ? 120 / largura : largura > 900 ? 0.3 : 0.5;
    await fila(secoes, async (secao) => {
      const cols = skin.composicao.secoes[secao].formatos.length;
      const celulas = itens.map(({ p, formatos }, i) => ({ p, f: formatos[secao], img: fotos[i][secao] })).filter((c, i, t) => t.findIndex((d) => d.p === c.p && d.f === c.f) === i);
      const w = Math.round(largura * escala);
      const page = await navegador.newPage({ viewport: { width: cols * (w + 10) + 10, height: 600 } });
      await page.setContent(`<body style="margin:0;background:#777;font:600 ${args.cinza ? 8 : 12}px sans-serif;color:#fff${args.cinza ? ";filter:grayscale(1)" : ""}"><div style="display:grid;grid-template-columns:repeat(${cols},${w}px);gap:10px;padding:10px;align-items:start">${celulas.map((c) => `<div><div style="background:#000;padding:3px">${c.p} · ${c.f}${reprovado(skin, c.p, secao, c.f) ? " · REPROVADO" : ""}</div>${c.img ? `<img style="width:100%;display:block" src="data:image/png;base64,${c.img}">` : "(não aparece)"}</div>`).join("")}</div>`);
      await page.waitForTimeout(150);
      const destino = path.join(PASTA, `${skin.id}-${secao}-${args.cinza ? "cinza" : largura}.png`);
      await page.screenshot({ path: destino, fullPage: true });
      await page.close();
    }, 2);
    console.log(`  ${skin.id}: ${secoes.length} folhas em ${largura} px → ${path.relative(RAIZ, PASTA)}/`);
  }
}

/** [altura fixa, altura por item] de cada formato, a 390 px, para a regra de altura. */
async function alturas(skin) {
  const medidas = {};
  const conta = [4, 10];
  await fila(personalidades(skin).flatMap((p) => paginasDeCelulas(skin, p).flatMap((f) => conta.map((n) => ({ p, f, n })))), async ({ p, f, n }) => {
    const { secoes } = await comPagina({ skin: skin.id, preset: p, comp: emComp(f), servicos: String(n), ...DADOS }, async (page) => {
      await assentar(page);
      return page.evaluate(medirPagina, { celular: false });
    });
    for (const { id, h } of secoes) if (f[id]) ((medidas[p] ??= {})[id] ??= {})[f[id]] = { ...medidas[p][id][f[id]], [n]: h };
  });
  const tabela = Object.fromEntries(skin.personalidades.map((p) => [p, Object.fromEntries(Object.entries(skin.composicao.secoes).map(([id, s]) => [id, Object.fromEntries(s.formatos.flatMap((f) => {
    const m = medidas[p]?.[id]?.[f.id];
    if (!m) return [];
    const porItem = s.lista === "servicos" ? (m[conta[1]] - m[conta[0]]) / (conta[1] - conta[0]) : 0;
    return [[f.id, [Math.round(m[conta[0]] - porItem * conta[0]), Math.round(porItem)]]];
  }))]))]));
  const pasta = { "advocacia-acervo": "advocacia", "tatuagem-pigmento-vivo": "tatuagem2", "automotiva-reflexo": "automotiva", "barbearia2-sul": "barbearia2", "barbearia-brasileira": "barbearia3" }[skin.id];
  const destino = path.join(RAIZ, "src/components/demos", pasta, "alturas.json");
  await fs.writeFile(destino, `${JSON.stringify(tabela, null, 1).replace(/\[\s+(-?\d+),\s+(-?\d+)\s+\]/g, "[$1, $2]")}\n`);
  console.log(`  ${path.relative(RAIZ, destino)}`);
}

/* ── Rodada ───────────────────────────────────────────────────────────── */

const FAZ = { celulas, acabamento, sorteio, aberturas, movimento, folhas, alturas };
try {
  for (const skin of escolhidas)
    for (const parte of PARTES) {
      if (!FAZ[parte]) throw new Error(`parte desconhecida: ${parte}`);
      // A primeira tela se mede em toda skin; o resto, só onde há composição.
      if (!skin.composicao && parte !== "aberturas") continue;
      const t = Date.now();
      await FAZ[parte](skin);
      console.log(`[composicao] ${skin.id} · ${parte}: ${relatorio.filter((r) => r.skin === skin.id && r.parte === parte).length} achado(s) em ${Math.round((Date.now() - t) / 1000)}s`);
    }
} finally {
  await navegador.close();
  servidor.encerrar();
}

if (relatorio.length > 0) {
  const grupos = new Map();
  for (const r of relatorio) {
    const chave = `${r.soLista ? "(só lista) " : ""}${r.skin} · ${r.parte} · ${r.tipo} · ${r.secao}${r.parte === "aberturas" ? ` · ${r.onde.split(" ")[0]} @${r.largura}` : ` · ${r.detalhe}${r.por ? ` (por ${r.por})` : ""}`}`;
    if (!grupos.has(chave)) grupos.set(chave, []);
    // Na primeira tela o número muda a cada nome: agrupa por personalidade e tela, e o número vai no exemplo.
    grupos.get(chave).push(r.parte === "aberturas" ? `${r.onde.split(" ").slice(1).join(" ")} ${r.detalhe}` : `${r.onde} @${r.largura}`);
  }
  for (const [chave, onde] of grupos) console.log(`  ✗ ${chave}\n      ${onde.slice(0, Number(args.exemplos ?? 3)).join("\n      ")}${onde.length > 3 ? `\n      … ${onde.length} no total` : ""}`);
  await fs.writeFile(path.join(PASTA, `relatorio-${process.pid}.json`), JSON.stringify(relatorio, null, 1));
  const reprovados = relatorio.filter((r) => !r.soLista).length;
  console.error(`[composicao] ${reprovados} achado(s) que reprovam, ${relatorio.length - reprovados} só listado(s), em ${grupos.size} grupo(s)`);
  if (reprovados > 0) process.exit(1);
}
console.log("[composicao] tudo passou");
