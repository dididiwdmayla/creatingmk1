/**
 * COR DO SITE (`qa-visual.mjs --so=cor`): cada personalidade nas cores que mais
 * castigam a pintura, de página inteira, no celular e no computador.
 *
 * Dá duas coisas:
 *   - a FOLHA de cada personalidade (original e as quatro cores lado a lado, a
 *     página dobrada em tiras), que é o que se OLHA: cartão perdido no fundo,
 *     borda que sumiu, desenho com a cor velha, botão igual ao fundo;
 *   - o PORTÃO: todo texto da página, medido no navegador contra o fundo em que
 *     ele está, precisa manter 4,5:1 (3:1 no grande), ou o que a personalidade
 *     já tinha. É o que alcança o par de cores escrito na folha da skin, que o
 *     teste de paleta não vê. Texto sobre foto fica de fora: a foto não muda.
 *
 * `--skin=<id>` restringe a uma skin; `QA_COR_LARGURAS=390` a uma largura.
 */
import fs from "node:fs/promises";
import path from "node:path";

export const CORES_DA_PROVA = [
  { id: "original", hex: undefined },
  { id: "vermelho", hex: "#c8102e" },
  { id: "amarelo", hex: "#f7c600" },
  { id: "azul-escuro", hex: "#14284f" },
  { id: "preto", hex: "#000000" },
];
const LARGURAS = (process.env.QA_COR_LARGURAS ?? "390,1280").split(",").map(Number);
const ALTURA = { 390: 844, 1280: 800 };
/** Quanto da página cabe na folha: largura de cada tira e altura da dobra, em px. */
const TIRA = { 390: 150, 1280: 250 };
const DOBRA = 1150;
const PAGINAS_AO_MESMO_TEMPO = 5;
/** Arredondar para 8 bits por canal move o contraste na segunda casa. */
const FOLGA = 0.12;

/** Roda DENTRO da página: contraste de cada texto e de cada caixa com o que está atrás. */
function medirPares() {
  const ctx = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", {
    willReadFrequently: true,
  });
  const lidas = new Map();
  const rgba = (cor) => {
    if (!lidas.has(cor)) {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = cor;
      ctx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
      lidas.set(cor, [r, g, b, a / 255]);
    }
    return lidas.get(cor);
  };
  const sobre = ([r, g, b, a], f) => [r, g, b].map((v, i) => v * a + f[i] * (1 - a)).concat(1);
  const luz = (c) => {
    const [r, g, b] = c.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const razao = (a, b) => {
    const [x, y] = [luz(a), luz(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const CORES = /(?:rgba?|color|oklab|oklch|color-mix|hsla?)\((?:[^()]|\([^()]*\))*\)|#[0-9a-f]{3,8}/gi;
  /** As cores possíveis atrás do elemento; `null` = foto, não dá para julgar. */
  const atras = (el) => {
    const camadas = [];
    const caixaDele = el.getBoundingClientRect();
    const meio = (caixaDele.top + caixaDele.bottom) / 2;
    for (let e = el; e; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.backgroundImage !== "none" && s.backgroundClip !== "text") {
        if (/url\((?!["']?data:image\/svg)/.test(s.backgroundImage)) return null;
        // Só o degradê CHEIO é fundo: listra, costura e brilho têm parada
        // transparente e ficam por cima dele.
        const degrade = s.backgroundImage.split(/,(?=\s*(?:repeating-)?(?:linear|radial|conic)-gradient)/).at(-1);
        const paradas = /\burl\(|transparent/.test(degrade) ? [] : (degrade.match(CORES) ?? []).map(rgba);
        let cheias = paradas.length >= 2 && paradas.every((c) => c[3] > 0.95) ? paradas : [];
        // Degradê mais largo que a caixa: aparece a ponta em que ele está parado.
        if (cheias.length && parseFloat(s.backgroundSize) > 150)
          cheias = [parseFloat(s.backgroundPositionX) > 50 ? cheias.at(-1) : cheias[0]];
        // Degradê de cima para baixo: vale a cor na altura em que o elemento está.
        const posicoes = [...degrade.matchAll(/\)\s+([\d.]+)%/g)].map((m) => Number(m[1]) / 100);
        if (cheias.length === 2 && /^\s*linear-gradient\((?!-?[\d.]+deg|to )/.test(degrade)) {
          const c = e.getBoundingClientRect();
          const [de, ate] = posicoes.length === 2 ? posicoes : posicoes.length === 1 ? [0, posicoes[0]] : [0, 1];
          const t = Math.min(1, Math.max(0, ((meio - c.top) / c.height - de) / (ate - de)));
          cheias = [cheias[0].map((v, i) => v * (1 - t) + cheias[1][i] * t)];
        }
        if (cheias.length) return camadas.reduceRight((f, c) => f.map((x) => sobre(c, x)), cheias);
      }
      const cor = rgba(s.backgroundColor);
      if (cor[3] > 0) camadas.push(cor);
      if (cor[3] > 0.99) break;
    }
    const base = camadas.length && camadas.at(-1)[3] > 0.99 ? camadas.pop() : [255, 255, 255, 1];
    return [camadas.reduceRight((f, c) => sobre(c, f), base)];
  };

  return [...document.querySelectorAll("body *")].map((el) => {
    const s = getComputedStyle(el);
    const caixa = el.getBoundingClientRect();
    const rotulo = `${el.tagName.toLowerCase()}.${String(el.getAttribute("class") ?? "").split(/\s+/).slice(0, 2).join(".")}`;
    if (caixa.width < 2 || caixa.height < 2 || s.visibility === "hidden") return { rotulo };
    const medida = { rotulo };
    const letra = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").trim();
    const cor = rgba(el instanceof SVGElement ? s.fill : s.color);
    if (letra && cor[3] > 0.5 && !["STYLE", "SCRIPT", "TITLE", "OPTION"].includes(el.tagName.toUpperCase())) {
      const fundos = atras(el);
      const corpo = parseFloat(s.fontSize);
      if (fundos) {
        medida.texto = Math.min(...fundos.map((f) => razao(sobre(cor, f), f)));
        medida.grande = corpo >= 24 || (corpo >= 18.66 && Number(s.fontWeight) >= 700);
        medida.letra = letra.slice(0, 28);
      }
    }
    const fundo = rgba(s.backgroundColor);
    const pai = el.parentElement && atras(el.parentElement);
    if (pai && fundo[3] > 0.95) medida.caixa = Math.min(...pai.map((f) => razao(fundo, f)));
    if (pai && parseFloat(s.borderTopWidth) > 0 && s.borderTopStyle !== "none") {
      const borda = rgba(s.borderTopColor);
      if (borda[3] > 0.05) medida.borda = Math.min(...pai.map((f) => razao(sobre(borda, f), f)));
    }
    return medida;
  });
}

/** Roda DENTRO da página: monta tudo o que espera a rolagem, e o topo fixo sai em um lugar só. */
async function prepararPagina() {
  const raiz = document.documentElement;
  raiz.style.scrollBehavior = "auto";
  for (const el of document.querySelectorAll("header, header *, nav")) {
    const { position } = getComputedStyle(el);
    if (position === "sticky") el.style.position = "relative";
    if (position === "fixed") el.style.position = "absolute";
  }
  // Com a máquina cheia, a página ainda cresce depois do `load`: medida ali, a
  // captura parava na segunda tela. Espera a altura ficar parada.
  for (let parada = 0, altura = 0, vezes = 0; parada < 4 && vezes < 60; vezes++) {
    await new Promise((r) => setTimeout(r, 100));
    parada = raiz.scrollHeight === altura ? parada + 1 : 0;
    altura = raiz.scrollHeight;
  }
  const passo = innerHeight * 0.8;
  for (let y = 0, vezes = 0; y < raiz.scrollHeight && vezes < 60; y += passo, vezes++) {
    scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 30));
  }
  scrollTo(0, 0);
}

/** O que piorou em relação à personalidade original, elemento por elemento. */
function comparar(antes, depois) {
  const textos = [];
  const sumiram = [];
  depois.forEach((d, i) => {
    const a = antes[i];
    if (!a || a.rotulo !== d.rotulo) return;
    // Abaixo de 2 já no original: a medida não alcançou o fundo de verdade
    // (peça posicionada por cima de outra), e o número não quer dizer nada.
    if (d.texto && a.texto >= 2 && d.texto < Math.min(d.grande ? 3 : 4.5, a.texto) - FOLGA)
      textos.push(`${d.rotulo} "${d.letra}" ${a.texto.toFixed(2)}→${d.texto.toFixed(2)}`);
    for (const parte of ["caixa", "borda"])
      if (a[parte] > 1.12 && d[parte] < 1 + (a[parte] - 1) * 0.55 && d[parte] < 1.5)
        sumiram.push(`${parte} ${d.rotulo} ${a[parte].toFixed(2)}→${d[parte].toFixed(2)}`);
  });
  return { textos: [...new Set(textos)], sumiram: [...new Set(sumiram)] };
}

/** Página dobrada em tiras, original e cores lado a lado. */
async function folha(page, titulo, destino, largura, colunas) {
  const tira = TIRA[largura];
  // Uma regra por captura: a mesma imagem escrita em cada tira triplicava a memória.
  const regras = colunas.map(({ png }, c) => `.c${c}{background-image:url(data:image/png;base64,${png.toString("base64")})}`);
  const html = colunas
    .map(({ rotulo, altura }, c) => {
      const total = Math.round((altura * tira) / largura);
      const tiras = Array.from({ length: Math.ceil(total / DOBRA) }, (_, i) =>
        `<div class="c${c}" style="width:${tira}px;height:${DOBRA}px;background-repeat:no-repeat;background-position:0 ${-i * DOBRA}px;background-size:${tira}px ${total}px"></div>`);
      return `<figure style="margin:0"><figcaption>${rotulo}</figcaption><div style="display:flex;gap:3px">${tiras.join("")}</div></figure>`;
    })
    .join("");
  await page.setViewportSize({ width: 800, height: 600 });
  await page.setContent(
    `<!doctype html><meta charset="utf-8"><style>${regras.join("")}</style><body style="margin:0;background:#777;color:#fff;font:14px system-ui;width:max-content">
     <div style="padding:6px 10px;font-weight:600">${titulo}</div><div style="display:flex;gap:14px;padding:0 10px 10px">${html}</div></body>`,
  );
  await page.locator("body").screenshot({ path: destino });
}

export async function verificarCor({ browser, base, cookie, saida, marca, alvos, capturarPagina }) {
  const fila = alvos.flatMap((alvo) => LARGURAS.map((largura) => ({ ...alvo, largura })));
  const arquivos = [];
  const linhas = [];

  async function trabalhar() {
    for (let alvo = fila.shift(); alvo; alvo = fila.shift()) {
      // Contexto novo por alvo: as páginas inteiras em memória derrubavam o
      // navegador lá pela trigésima personalidade.
      const ctx = await browser.newContext({ deviceScaleFactor: 1, reducedMotion: "reduce" });
      await ctx.addCookies([cookie]);
      const page = await ctx.newPage();
      const mesa = await ctx.newPage();
      const { skinId, preset, id, largura } = alvo;
      const colunas = [];
      let antes;
      for (const { id: nome, hex } of CORES_DA_PROVA) {
        await page.setViewportSize({ width: largura, height: ALTURA[largura] ?? 800 });
        const q = new URLSearchParams({
          skin: skinId, preset, imagens: "foto", intro: "0", efeito: "nenhum", led: "desligado",
          avulsa: "1", identidade: "cheia", nome: "Casa Central", ...(hex && { site: hex.slice(1) }),
        });
        await page.goto(`${base}/interno/demo-qa?${q}`, { waitUntil: "load" });
        await page.evaluate(prepararPagina);
        const png = await capturarPagina(page, largura);
        const medidas = await page.evaluate(medirPares);
        antes ??= medidas;
        colunas.push({ rotulo: nome, png, altura: png.readUInt32BE(20) });
        const parecidas = (a, b) => Math.min(a, b) > Math.max(a, b) * 0.8;
        if (!parecidas(medidas.length, antes.length) || !parecidas(png.readUInt32BE(20), colunas[0].altura))
          throw new Error(`[cor] ${id} ${largura}px ${nome}: a página saiu cortada, a medida não vale`);
        if (hex) linhas.push({ id, largura, cor: nome, ...comparar(antes, medidas) });
      }
      const destino = path.join(saida, `_folha-cor-${id}-${largura}${marca}.png`);
      await folha(mesa, `${skinId} · ${preset} · ${largura}px`, destino, largura, colunas);
      arquivos.push(destino);
      console.log(`[cor] ${id} ${largura}px`);
      await ctx.close();
    }
  }
  await Promise.all(Array.from({ length: PAGINAS_AO_MESMO_TEMPO }, trabalhar));

  linhas.sort((a, b) => a.id.localeCompare(b.id) || a.largura - b.largura);
  const com = linhas.filter((l) => l.textos.length || l.sumiram.length);
  const tabela = [
    "# Cor do site: o que piorou em relação à personalidade original",
    "",
    "| Personalidade | Largura | Cor | Texto abaixo do mínimo | Caixa ou borda que sumiu |",
    "|---|---|---|---|---|",
    ...com.map((l) => `| ${l.id} | ${l.largura} | ${l.cor} | ${l.textos.join("<br>")} | ${l.sumiram.join("<br>")} |`),
    "",
    `${linhas.length} páginas medidas, ${com.length} com alguma linha acima.`,
  ].join("\n");
  const arquivo = path.join(saida, `cor${marca}.md`);
  await fs.writeFile(arquivo, `${tabela}\n`);
  console.log(tabela);
  arquivos.unshift(arquivo);
  const reprovadas = linhas.filter((l) => l.textos.length);
  if (reprovadas.length) throw new Error(`[cor] ${reprovadas.length} página(s) com texto abaixo do mínimo: ver ${arquivo}`);
  console.log("[cor] ok: todo texto continua legível em todas as cores da prova.");
  return arquivos;
}
