#!/usr/bin/env node
/**
 * ACEITE DA COMPOSIÇÃO: doze comércios inventados do mesmo ramo, no mesmo
 * template e na MESMA personalidade, criados pelo caminho de verdade (a avulsa,
 * uma atrás da outra, com a memória de novidade entre elas) e lado a lado numa
 * folha: a abertura e as duas seções seguintes de cada um, em 390 px.
 *
 * Não reprova sozinho: a folha é para OLHAR como dono de comércio. Dois
 * parecem irmãos? Algum parece montado por acaso? Algum tem cara de template?
 *
 *   node scripts/aceite-composicao.mjs [--sem-build] [--skin=a,b] [--personalidade=x,y] [--inteiras]
 *   node scripts/aceite-composicao.mjs --rua        # a prova da rua: três da Barbearia Sul e três
 *                                                   # da Barbearia Brasileira, alternadas
 *
 * `QA_PORTA=<outra>` roda duas personalidades ao mesmo tempo, em dois processos.
 *
 * Precisa do patch temporário de banco falso, como qa-apresentacao.mjs.
 */
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";

import { chromium } from "playwright-core";
import sharp from "sharp";

import { CHROMIUM, RAIZ, SAIDA, subirServidor } from "./qa-servidor.mjs";

const args = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, "").split(/=(.*)/s)).map(([k, v]) => [k, v ?? "1"]));
const PASTA = path.join(SAIDA, "aceite");
const BANCO = process.env.RADAR_FAKE_DB_FILE ?? `/tmp/radar-aceite-${process.pid}.json`;

/** Recorte 3:2 de uma foto em pé: é a foto deitada que o comércio manda. Servido por este script. */
const deitada = (src) => `deitada:${src}`;
const f = (pasta, ...nomes) => nomes.map((n) => `/demos/${pasta}/foto/${n}.webp`);
/** Quantos serviços cada um dos doze tem, e que fotos mandou: nenhuma, só a da abertura, ou todas. */
const TAMANHOS = [5, 3, 9, 4, 12, 6, 3, 7, 14, 4, 8, 5];
const FOTOS = ["nenhuma", "todas", "abertura", "nenhuma", "todas", "abertura", "todas", "nenhuma", "abertura", "todas", "nenhuma", "abertura"];

const RAMOS = {
  "advocacia-acervo": {
    preset: "acervo",
    nomes: ["Prado Advocacia", "Lima & Sartori", "Helena Vidal", "Escritório Fontes Machado", "Barreto", "Nogueira e Paz Advogados", "Teles Cardoso", "Marta Ferraz Direito de Família", "Quintana", "Souza Brandão Advocacia", "Ivo Rezende", "Castro Leal"],
    // O template é por assunto: áreas, sem preço.
    servicos: [],
    // Fachada e sala: o que um escritório manda quando manda alguma foto.
    abertura: { hero: f("imobiliaria", "imovel-2", "imovel-5", "imovel-4") },
    resto: { escritorio: f("imobiliaria", "imovel-3", "imovel-4") },
  },
  "tatuagem-pigmento-vivo": {
    preset: "aquarela",
    nomes: ["Casa Índigo", "Lua Tattoo", "Ateliê Maré", "Studio Pétala", "Bruta Flor Tatuagem", "Nanquim", "Vera Tinta", "Estúdio Beija-Flor", "Oito", "Cora Tattoo Studio", "Traço Manso", "Pele Viva"],
    servicos: [],
    abertura: {},
    resto: Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`portfolio-${i + 1}`, f("tatuagem", `portfolio-${((i + 3) % 8) + 1}`)])),
  },
  "automotiva-reflexo": {
    preset: "faixa",
    nomes: ["Garagem Norte", "Brilho 41", "Cardan Estética Automotiva", "Polimento do Beto", "Vitrine", "Auto Spa Ipê", "Box 7", "Lustro Car", "Oficina da Pintura", "Reluz", "Detalhe & Cia", "Marginal Detail"],
    servicos: ["Lavagem detalhada", "Polimento técnico", "Vitrificação", "Higienização interna", "Cristalização de vidros", "Enceramento", "Revitalização de faróis", "Lavagem de motor", "Hidratação de couro", "Limpeza de rodas", "Proteção de plásticos", "Película", "Remoção de riscos", "Oxi-sanitização"],
    precos: [80, 600, 1200, 350, 180, 150, 120, 140, 260, 90, 110, 400, 220, 130],
    abertura: { hero: f("automotiva", "prancha-hero", "gota-hero", "farol-hero") },
    resto: { pintura: f("automotiva", "prancha-pintura", "gota-pintura"), interior: f("automotiva", "gota-interior", "farol-interior"), roda: f("automotiva", "farol-roda", "prancha-roda") },
  },
  "barbearia2-sul": {
    preset: "risca",
    nomes: ["Barbearia do Zeca", "Navalha 12", "Seu Antônio", "Corte Certo Barbearia", "Moura", "Barba & Prosa", "Studio Nogueira", "Ponta Grossa Barber", "Oito", "Barbearia Santa Rita", "Vila Rica", "Tesoura de Ouro"],
    servicos: ["Corte", "Barba", "Corte e barba", "Degradê", "Pezinho", "Sobrancelha", "Platinado", "Corte infantil", "Hidratação", "Selagem", "Barba com toalha quente", "Coloração", "Relaxamento", "Dia do noivo"],
    precos: [45, 35, 70, 50, 15, 20, 120, 40, 60, 90, 45, 80, 100, 250],
    abertura: { hero: [...f("barbearia", "hero"), ...f("barbearia3", "hero", "servicos", "casa"), ...f("barbearia", "servicos")] },
    resto: {
      "galeria-1": f("barbearia", "servicos", "agendamento-rapido"), "galeria-2": f("barbearia3", "servicos"), "galeria-3": f("barbearia3", "agendamento-rapido"),
      "equipe-1": f("barbearia", "equipe-1", "equipe-3"), "equipe-2": f("barbearia3", "equipe-2", "equipe-1"), casa: f("barbearia3", "casa"),
    },
  },
  "barbearia-brasileira": {
    preset: "couro",
    nomes: ["Barbearia do Zeca", "Zé", "Seu Antônio", "Corte Certo Barbearia", "Moura", "Barba & Prosa", "Studio Nogueira", "Ponta Grossa Barber", "Navalha 12", "Barbearia Santa Rita", "Vila Rica", "Tesoura de Ouro"],
    servicos: ["Corte", "Barba", "Corte e barba", "Degradê", "Pezinho", "Sobrancelha", "Platinado", "Corte infantil", "Hidratação", "Selagem", "Barba com toalha quente", "Coloração", "Relaxamento", "Dia do noivo"],
    precos: [45, 35, 70, 50, 15, 20, 120, 40, 60, 90, 45, 80, 100, 250],
    // Sete com foto, na ordem de FOTOS: em pé e deitada se alternam.
    abertura: { hero: [...f("barbearia", "hero"), deitada("/demos/barbearia3/foto/casa.webp"), deitada("/demos/barbearia/foto/servicos.webp"), ...f("barbearia2", "hero"), ...f("barbearia", "servicos"), ...f("barbearia3", "servicos"), deitada("/demos/barbearia/foto/hero.webp")] },
    resto: {
      "agendamento-rapido": f("barbearia", "agendamento-rapido"), servicos: [deitada("/demos/barbearia/foto/servicos.webp")], casa: [deitada("/demos/barbearia2/foto/casa.webp")],
      "equipe-1": f("barbearia", "equipe-1", "equipe-3"), "equipe-2": f("barbearia", "equipe-2"), "equipe-3": f("barbearia2", "equipe-2"),
    },
  },
};

/** A prova da rua: [skin, personalidade, qual dos doze], na ordem em que o vendedor entraria nas portas. */
const RUA = [["barbearia2-sul", "risca", 3], ["barbearia-brasileira", "folhinha", 5], ["barbearia2-sul", "lateral", 10], ["barbearia-brasileira", "couro", 0], ["barbearia2-sul", "parede", 6], ["barbearia-brasileira", "degrade", 9]];

const alvos = Object.entries(RAMOS).filter(([id]) => !args.skin || args.skin.split(",").includes(id));
const medidas = new Map(), recortes = new Map();
const recorteiro = http.createServer(async (req, res) => {
  const src = req.url;
  recortes.set(src, recortes.get(src) ?? sharp(path.join(RAIZ, "public", path.normalize(src))).resize(1500, 1000, { fit: "cover", position: "attention" }).webp().toBuffer());
  res.writeHead(200, { "Content-Type": "image/webp", "Access-Control-Allow-Origin": "*" }).end(await recortes.get(src));
});
await new Promise((ok) => recorteiro.listen(0, "127.0.0.1", ok));
/** Endereço de uma foto: a do repositório sai do servidor do Radar; a deitada, do recorteiro. */
const enderecoDaFoto = (src, base) => (src.startsWith("deitada:") ? `http://127.0.0.1:${recorteiro.address().port}${src.slice(8)}` : `${base}${src}`);
async function medida(src) {
  if (src.startsWith("deitada:")) return { largura: 1500, altura: 1000 };
  if (!medidas.has(src)) {
    const { width, height } = await sharp(path.join(RAIZ, "public", src)).metadata();
    medidas.set(src, { largura: width, altura: height });
  }
  return medidas.get(src);
}

async function comercio(skin, ramo, i, base) {
  const escolhidas = FOTOS[i] === "nenhuma" ? {} : { ...ramo.abertura, ...(FOTOS[i] === "todas" && ramo.resto) };
  const imagens = {}, imagensFoco = {};
  for (const [slot, opcoes] of Object.entries(escolhidas)) {
    const src = opcoes[i % opcoes.length];
    imagens[slot] = enderecoDaFoto(src, base);
    imagensFoco[slot] = await medida(src);
  }
  const servicos = ramo.servicos.slice(0, TAMANHOS[i]).map((nome, k) => ({
    nome,
    descricao: "",
    preco: "",
    // Um em cada quatro não divulga preço.
    ...(i % 4 !== 3 && { precoValor: ramo.precos[k] }),
  }));
  return {
    nome: ramo.nomes[i],
    pais: "Brasil",
    cidade: "Maringá",
    endereco: "Av. Brasil, 100",
    whatsapp: "44 90000-0000",
    skinId: skin,
    themeId: ramo.preset,
    dados: { ...(servicos.length > 0 && { servicos }), ...(Object.keys(imagens).length > 0 && { imagens, imagensFoco }) },
    tema: { intro: false },
  };
}

const em = "2026-01-01T00:00:00.000Z";
await fs.mkdir(PASTA, { recursive: true });
await fs.writeFile(BANCO, JSON.stringify({ "usuarios/qa": { v: 1, d: { id: "qa", nome: "QA", papel: "admin", ativo: true, sessao: 1, criadoEm: em, atualizadoEm: em } } }));
process.env.RADAR_FAKE_DB = "1";
process.env.RADAR_FAKE_DB_FILE = BANCO;
const servidor = await subirServidor({ build: !args["sem-build"] });
const { base, cookie } = servidor;
const navegador = await chromium.launch({ executablePath: CHROMIUM });
try {
  const folhas = args.rua
    ? [{ nome: "rua", itens: RUA.map(([skin, preset, i]) => ({ skin, ramo: { ...RAMOS[skin], preset }, i })) }]
    : alvos.flatMap(([skin, padrao]) => (args.personalidade?.split(",") ?? [padrao.preset]).map((preset) => ({
      nome: `${skin}${args.personalidade ? `-${preset}` : ""}`,
      itens: Array.from({ length: 12 }, (_, i) => ({ skin, ramo: { ...padrao, preset }, i })),
    })));
  for (const { nome: folha, itens } of folhas) {
    const demos = [];
    // Uma de cada vez: a segunda já nasce sabendo da primeira.
    for (const { skin, ramo, i } of itens) {
      const res = await fetch(`${base}/api/demos-avulsas`, {
        method: "POST",
        headers: { "Content-Type": "application/json", cookie: `${cookie.name}=${cookie.value}` },
        body: JSON.stringify(await comercio(skin, ramo, i, base)),
      });
      if (!res.ok) throw new Error(`${ramo.nomes[i]}: HTTP ${res.status} ${await res.text()}`);
      demos.push((await res.json()).avulsa);
    }
    const formatos = demos.map((d) => d.demo.composicao);
    const nomes = itens.map(({ ramo, i }) => ramo.nomes[i]);
    console.log(`\n── ${folha}`);
    formatos.forEach((c, i) => console.log(`${String(i + 1).padStart(2)} ${nomes[i].padEnd(32)} ${Object.values(c.formatos).join(" · ")} | ${Object.values(c.acabamento).join(" ")} | ${c.ordem.join(",")}`));

    const fila = demos.map((d, i) => ({ d, i }));
    const imagens = [];
    await Promise.all(Array.from({ length: 3 }, async () => {
      while (fila.length) {
        const { d, i } = fila.shift();
        const ctx = await navegador.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
        const page = await ctx.newPage();
        await page.goto(`${base}/demo/avulsa/${d.id}`, { waitUntil: "load" });
        await page.addStyleTag({ content: ".d-zap,[data-selo-visita]{display:none!important}" });
        const h = await page.evaluate(() => document.documentElement.scrollHeight);
        for (let y = 0; y < h; y += 700) { await page.evaluate((t) => scrollTo(0, t), y); await page.waitForTimeout(30); }
        await page.evaluate(() => {
          scrollTo(0, 0);
          // "sync": com a máquina cheia, a captura sai antes de a foto ser pintada.
          for (const foto of document.images) Object.assign(foto, { loading: "eager", decoding: "sync" });
        });
        await page.waitForFunction(() => [...document.images].every((f) => f.complete && f.naturalWidth > 0), null, { timeout: 15000 }).catch(() => console.log(`   ${nomes[i]}: foto que não carregou`));
        await page.evaluate(() => Promise.all([...document.images].map((f) => f.decode().catch(() => {}))));
        await page.waitForTimeout(250);
        const fim = await page.evaluate((quantas) => {
          const secoes = [...document.querySelectorAll("[data-d-secao]")];
          return (secoes[Math.min(quantas, secoes.length) - 1]).getBoundingClientRect().bottom + scrollY;
        }, args.inteiras ? 99 : 3);
        const png = await page.screenshot({ fullPage: true, animations: "disabled", clip: { x: 0, y: 0, width: 390, height: Math.min(fim, args.inteiras ? 9000 : 3000) } });
        imagens[i] = await sharp(png).resize(args.inteiras ? 260 : 390).toBuffer({ resolveWithObject: true });
        await ctx.close();
      }
    }));
    const cols = args.inteiras ? 12 : 6, vao = 16, topo = 34;
    const w = imagens[0].info.width;
    const partes = [];
    let y = vao;
    for (let l = 0; l < imagens.length; l += cols) {
      const linha = imagens.slice(l, l + cols);
      linha.forEach((img, c) => {
        const left = vao + c * (w + vao);
        const nome = `${l + c + 1}. ${nomes[l + c]}`.replace(/&/g, "&amp;");
        partes.push({ input: Buffer.from(`<svg width="${w}" height="${topo}"><text x="2" y="22" font-family="sans-serif" font-size="17" font-weight="700" fill="#fff">${nome}</text></svg>`), left, top: y });
        partes.push({ input: img.data, left, top: y + topo });
      });
      y += topo + Math.max(...linha.map((i) => i.info.height)) + vao;
    }
    const destino = path.join(PASTA, `${folha}${args.inteiras ? "-inteiras" : ""}.png`);
    await sharp({ create: { width: vao + cols * (w + vao), height: y, channels: 3, background: "#5f6368" } }).composite(partes).png({ compressionLevel: 9 }).toFile(destino);
    console.log(`   ${path.relative(RAIZ, destino)}`);
  }
} finally {
  await navegador.close();
  servidor.encerrar();
  recorteiro.close();
  await fs.rm(BANCO, { force: true });
}
