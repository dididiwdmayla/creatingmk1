#!/usr/bin/env node
/**
 * Laço de verificação do MODO APRESENTAÇÃO (ver a seção em ARCHITECTURE.md):
 * dois navegadores de verdade falando com o servidor de verdade.
 *
 *   --so=fluxo    agendar num celular, ver chegar no outro, responder e ver
 *                 voltar. PORTÃO: até 2 s em cada sentido, em toda rodada.
 *   --so=disputa  os dois escolhendo o mesmo horário no mesmo instante.
 *   --so=sinal    o painel perde a rede, age, e a ação segue quando ela volta.
 *   --so=um       um celular só, com a rede CORTADA depois do carregamento.
 *   --so=skins    a folha, a confirmação e o painel em toda skin, uma variante
 *                 clara e uma escura, em 390 px. PORTÃO: nada estoura a
 *                 largura, nenhum texto cortado. As imagens são para OLHAR.
 *   --so=inicio   do Radar: a aba "Simulação" salva, e o botão "Apresentar" da
 *                 ficha, de /demos e do editor leva aos dois celulares.
 *   --so=cls      deslocamento de layout ao carregar, abrir, escolher, agendar
 *                 e no painel. PORTÃO: 0,1 somando tudo, com UMA exceção: a
 *                 lista de serviços que se recolhe no toque (é o desenho, e
 *                 o Core Web Vital também não conta), medida à parte.
 *   --so=fps      quadros por segundo da rolagem da página com a camada
 *                 montada e da folha aberta, CPU 4×. PORTÃO: 45.
 *   --so=mensagens  o aplicativo de mensagens nos dois lados, claro e escuro,
 *                 360/390/430 px, com o teclado aberto. As imagens são para OLHAR.
 *   --so=tres     TRÊS celulares: conversar, agendar, pagar pelo QR e receber
 *                 o lembrete. PORTÕES: 90 s com pausa de gente em cada toque, e
 *                 "aprovado" nos dois celulares com até 1 s de diferença.
 *   --so=zap      WhatsApp de verdade com o aparelho simulado por requisições
 *                 reais. PORTÃO: da mensagem ao campo `responder` em até 1 s.
 *   --so=telas    a janela Apresentar nos dois canais, o plano B e o painel
 *                 da /config. As imagens são para OLHAR.
 *   --so=pagamento  pagamento e painel em toda skin, clara e escura.
 *   --so=pesada   conversa de 100 mensagens, CPU 4×. PORTÕES: 45 quadros por
 *                 segundo e deslocamento de layout até 0,1.
 *
 *   --so=pedido   lanchonete: cardápio, cozinha, pagamento e a pausa.
 *   --so=proposta multimarcas e imobiliária: lance, contraproposta, visita.
 *   --so=triagem  advocacia: três toques, a ficha e a conversa marcada.
 *   --so=agenda   barbearia, pet shop e estética: conversa, agenda, sinal, lembrete.
 *   --so=radar    os rótulos em /config, o resumo que os obedece e a ficha do lead.
 *   --so=siteUm   "Meu site" com um celular só, com a rede caindo no meio.
 *   --so=abaSite  a aba Site em 360 px e "Ver como o cliente vê".
 *   --so=fotos    o dono troca uma foto em toda skin. PORTÕES: 3 s, sem quadro
 *                 vazio, sem rolar, e o "Desfazer" devolve a original.
 *   --so=gestor   um roteiro por ramo na aba Site: item novo com foto, marca,
 *                 oferta, aviso, o que é só do ramo, a folha do cliente, o que
 *                 mudou, o resumo e "Desfazer tudo". As imagens são para OLHAR.
 *   --so=cara,caraUm  "A cara do seu site": as três miniaturas, a troca no outro
 *                 celular (e com um só), a volta à versão da demo. PORTÃO: 3 s,
 *                 e a seção à vista continua à vista.
 *   --so=fotosDificeis  12 MB, HEIC, rede cortada, dois envios, recarregar, um só.
 *   --so=site     "Meu site" em toda skin: muda no lugar, sem piscar nem rolar.
 *   --so=dono     o painel como produto: confirmação na hora e ao pagar, nome
 *                 completo, agenda, ficha, clientes, caixa e horário marcado
 *                 pelo dono, em toda skin clara e escura.
 *   --so=botoes   as 13 skins × 3 modos de "Como o cliente agenda": cada botão.
 *   --so=modos    dois celulares: marcar pelo site e pela conversa, a troca ao
 *                 vivo sem recarregar, e o "WhatsApp de verdade" em cada modo.
 *   --so=canais   site e conversa disputando o mesmo horário.
 *   --so=orcamento  automotiva e tatuagem: foto reduzida no aparelho, valor e horário.
 *
 * As demos dos passos antigos têm só o agendamento ligado; as dos novos
 * (`idCheio`) vêm com o padrão do nicho.
 *
 * ⚠️ PATCH TEMPORÁRIO, aplicado e revertido na MESMA sessão (nenhum caminho
 * de banco falso é commitado) — o mesmo de qa-cls.mjs: `RADAR_FAKE_DB` no
 * topo de `getDb()` e `src/lib/testing/qa-fake-db.ts`, aqui com
 * `runTransaction` que detecta conflito (a disputa depende disso). Cada
 * documento do JSON é `{ v: <versão>, d: <dados> }`.
 *
 * Uso: node scripts/qa-apresentacao.mjs [--so=a,b] [--sem-build] [--filtro=skin]
 */
import fs from "node:fs/promises";
import fsSync from "node:fs";
import path from "node:path";

import { chromium } from "playwright-core";

import { criarPassosDaAgenda } from "./qa-apresentacao-agenda.mjs";
import { criarPassosDoDono } from "./qa-apresentacao-dono.mjs";
import { criarPassosDosModulos } from "./qa-apresentacao-modulos.mjs";
import { criarPassosDoGestor } from "./qa-apresentacao-gestor.mjs";
import { criarPassosDosRamos } from "./qa-apresentacao-ramos.mjs";
import { CHROMIUM, SAIDA, subirServidor } from "./qa-servidor.mjs";

const args = process.argv.slice(2);
const opcao = (nome) => args.find((a) => a.startsWith(`--${nome}=`))?.split("=").slice(1).join("=");
const filtro = opcao("so")?.split(",");
const querido = (id) => !filtro || filtro.includes(id);
const BANCO = process.env.RADAR_FAKE_DB_FILE ?? `/tmp/radar-qa-apresentacao-${process.pid}.json`;
const PASTA = path.join(SAIDA, "apresentacao");
const CELULAR = { width: 390, height: 844 };

/** [skin, variante clara (ou de cor forte), variante escura]. */
const SKINS = [
  ["barbearia-editorial", "tabela", "cadeira"],
  ["barbearia2-sul", "parede", "lateral"],
  ["tatuagem-editorial", "xilogravura", "vitral"],
  ["tatuagem-pigmento-vivo", "aquarela", "meia-noite"],
  ["lancheria-chapa-burger", "balcao", "chapa"],
  ["imobiliaria-curada", "busca", "catalogo"],
  ["multimarcas-vortice", "vortice", "garagem"],
  ["petshop-focinho-feliz", "escolha", "olhar"],
  ["lancheria-2", "lancheria-diner", "lancheria-meia-noite"],
  ["advocacia-acervo", "acervo", "gabinete"],
  ["estetica-estudio-nove", "azulejo", "toalha"],
  ["automotiva-reflexo", "faixa", "farol"],
  ["barbearia-brasileira", "folhinha", "couro"],
].filter(([id]) => !opcao("filtro") || id.includes(opcao("filtro")));
const ALVOS = SKINS.flatMap(([skin, clara, escura]) => [
  { skin, variante: clara },
  { skin, variante: escura },
]);
const idDe = ({ skin, variante }) => `qa-${skin}-${variante}`;
/** A mesma demo com todos os módulos do nicho. */
const idCheio = (alvo) => `cheia-${idDe(alvo)}`;
const CHAVE_APARELHO = "qa-aparelho";

function semear() {
  const em = "2026-01-01T00:00:00.000Z";
  const banco = {
    "usuarios/qa": { id: "qa", nome: "QA", papel: "admin", ativo: true, sessao: 1, numeroApresentacao: "5544999990000", criadoEm: em, atualizadoEm: em },
  };
  ALVOS.forEach((alvo, i) => {
    const id = idDe(alvo);
    banco[`leads/${id}`] = {
      placeId: id,
      nome: "Casa Aurora",
      status: "novo",
      endereco: "Av. Brasil, 100 - Centro, Maringá - PR, 87013-000, Brasil",
      enriquecido: false,
      // Metade sem WhatsApp: é o caso em que os botões da skin sumiriam.
      ...(i % 2 === 0 && { telefoneIntl: "+55 44 98457-0105" }),
      criadoEm: em,
      atualizadoEm: em,
      demo: {
        skinId: alvo.skin,
        themeId: alvo.variante,
        dados: {},
        tema: { intro: false },
        simulacao: { modulos: ["agendamento"], pedirNome: false, ...(i % 4 === 0 && { profissionais: ["Marina", "Rafael"] }) },
        criadoEm: em,
        atualizadoEm: em,
      },
    };
    const demo = { ...banco[`leads/${id}`].demo };
    // O nome tem roteiro próprio (--so=dono); os outros medem outra coisa.
    demo.simulacao = {
      pedirNome: false,
      // Folga do dia só existe com equipe cadastrada.
      ...(alvo.skin.startsWith("barbearia") && i % 2 === 1 && { profissionais: ["Marina", "Rafael"] }),
    };
    banco[`leads/dono-${id}`] = { ...banco[`leads/${id}`], placeId: `dono-${id}`, demo: { ...demo, simulacao: { modulos: ["agendamento", "conversa", "pagamento", "tempo"] } } };
    banco[`leads/${idCheio(alvo)}`] = { ...banco[`leads/${id}`], placeId: idCheio(alvo), demo };
  });
  // A avulsa do mesmo laço: nome digitado, sem WhatsApp, sem lead.
  banco["demosAvulsas/qa-avulsa"] = {
    id: "qa-avulsa",
    demo: {
      skinId: "petshop-focinho-feliz",
      themeId: "escolha",
      dados: { nome: "Casa Avulsa" },
      simulacao: { modulos: ["agendamento"], pedirNome: false },
      tema: { intro: false },
      criadoEm: em,
      atualizadoEm: em,
    },
    criadoEm: em,
    atualizadoEm: em,
  };
  const comVersao = Object.fromEntries(Object.entries(banco).map(([k, d]) => [k, { v: 1, d }]));
  fsSync.writeFileSync(BANCO, JSON.stringify(comVersao));
}

const problemas = [];
const exigir = (ok, texto) => {
  console.log(`  ${ok ? "ok  " : "FALHA"} ${texto}`);
  if (!ok) problemas.push(texto);
};

let base;
let cookie;

async function abrirSessao(demoId, nova = true) {
  const res = await fetch(`${base}/api/apresentacoes`, {
    method: "POST",
    headers: { "Content-Type": "application/json", cookie: `${cookie.name}=${cookie.value}` },
    // Fuso em que agora são umas 9h: sempre há horário livre hoje.
    body: JSON.stringify({ demoId, avulsa: false, utcOffsetMinutes: fusoDaManha(), nova }),
  });
  if (!res.ok) throw new Error(`abrir ${demoId}: HTTP ${res.status} ${await res.text()}`);
  const { segredoCliente, segredoPainel } = await res.json();
  return {
    cliente: `${base}/demo/${demoId}?ap=${segredoCliente}`,
    painel: `${base}/demo/painel/${segredoPainel}`,
  };
}

function fusoDaManha() {
  const agora = new Date();
  const alvo = 9 * 60 - (agora.getUTCHours() * 60 + agora.getUTCMinutes());
  return Math.round((((alvo + 720) % 1440) + 1440) % 1440 - 720);
}

async function celular(browser, extra = {}) {
  const ctx = await browser.newContext({
    viewport: CELULAR,
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    ...extra,
  });
  const page = await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => problemas.push(`erro na página: ${e.message}`));
  return { ctx, page };
}

/** Abre o site e espera a camada estar pronta para receber toques. */
async function abrirSite(page, url) {
  await page.goto(url, { waitUntil: "load" });
  await page.waitForSelector(".apx-aquece", { state: "attached" });
}

/**
 * Toca no primeiro botão de contato que um dedo alcança. Há skin que guarda
 * links dentro de linha recolhida: existem, têm tamanho e estão cobertos.
 * Cada botão abre uma coisa: quem espera a conversa toca num de WhatsApp, quem
 * espera a folha toca num de agendar, e `abre` pede uma ferramenta pelo nome.
 */
async function tocarNoSite(page, espera = ".apx-folha", { zap = /^\.msg/.test(espera ?? ""), abre } = {}) {
  const indice = await page.evaluate(async ({ zap, abre }) => {
    document.documentElement.style.scrollBehavior = "auto";
    const links = [...document.querySelectorAll('a[href*="wa.me"]')];
    for (const [i, link] of links.entries()) {
      if (zap !== !!link.closest('[data-ag="zap"],[data-lancheria-app] #rodape')) continue;
      if (abre && link.dataset.agAbre !== abre) continue;
      link.scrollIntoView({ block: "center" });
      await new Promise((r) => setTimeout(r, 120));
      const r = link.getBoundingClientRect();
      const topo = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (r.width && topo && link.contains(topo)) return i;
    }
    return -1;
  }, { zap, abre });
  if (indice < 0 && abre) return false;
  // A lancheria-2 pede pelo carrinho: ali o único link é o do rodapé.
  if (indice < 0 && !zap) return tocarNoSite(page, espera, { zap: true });
  if (indice < 0) throw new Error("nenhum botão de contato ao alcance do dedo");
  await page.locator('a[href*="wa.me"]').nth(indice).tap();
  if (espera) await page.waitForSelector(espera);
  return true;
}

/** Três páginas por vez: não serve para `fps`, que precisa da máquina só para si. */
async function emParalelo(lista, fn, n = 3) {
  const fila = [...lista];
  await Promise.all(Array.from({ length: n }, async () => { while (fila.length) await fn(fila.shift()); }));
}

async function escolherServico(page) {
  if ((await page.locator(".apx-item[data-escolhido]").count()) === 0) {
    await page.locator(".apx-item").first().tap();
  }
}

/** Vai até a confirmação. Devolve o instante do toque em "Agendar". */
async function agendar(page, n = 0) {
  await escolherServico(page);
  await page.locator(".apx-hora").nth(n).tap();
  const t = Date.now();
  await page.locator(".apx-pe .apx-botao").tap();
  await page.waitForSelector(".apx-bilhete");
  return t;
}

/** Instante (relógio da máquina) em que a condição passa a valer na página. */
const quando = (page, condicao, arg) =>
  page.evaluate(
    ([fonte, a]) =>
      new Promise((resolve, reject) => {
        const vale = new Function("a", `return (${fonte})(a)`);
        const olhar = () => {
          if (!vale(a)) return false;
          obs.disconnect();
          resolve(Date.now());
          return true;
        };
        const obs = new MutationObserver(olhar);
        if (olhar()) return;
        obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
        setTimeout(() => reject(new Error("não aconteceu em 15 s")), 15_000);
      }),
    [condicao.toString(), arg],
  );

async function fluxo(browser) {
  console.log("\n── Dois celulares: ida e volta ──");
  const urls = await abrirSessao(idDe(ALVOS[0]));
  const a = await celular(browser);
  const b = await celular(browser);
  await Promise.all([abrirSite(a.page, urls.cliente), b.page.goto(urls.painel, { waitUntil: "load" })]);
  await b.page.waitForSelector(".apx-numeros");
  await quando(b.page, () => document.querySelector(".apx-conexao[data-on]"));
  const idas = [];
  const voltas = [];
  const RODADAS = 8;
  for (let i = 0; i < RODADAS; i += 1) {
    await tocarNoSite(a.page);
    // Fase sorteada: a consulta do outro pode estar em qualquer ponto do ciclo.
    await a.page.waitForTimeout(Math.random() * 1500);
    const chegou = quando(b.page, () => document.querySelectorAll(".apx-novo").length === 1);
    const t = await agendar(a.page);
    idas.push((await chegou) - t);

    await b.page.waitForTimeout(Math.random() * 1500);
    const voltou = quando(a.page, () => document.querySelector('.apx-status[data-s="confirmado"]'));
    const t2 = Date.now();
    await b.page.locator(".apx-novo .apx-botao").first().tap();
    voltas.push((await voltou) - t2);
    await a.page.locator(".apx-x").tap();
    await a.page.waitForSelector(".apx-folha", { state: "detached" });
  }
  console.log(`  cliente → painel: ${idas.join(", ")} ms`);
  console.log(`  painel → cliente: ${voltas.join(", ")} ms`);
  exigir(Math.max(...idas) <= 2000, `chega no painel em até 2 s (pior: ${Math.max(...idas)} ms)`);
  exigir(Math.max(...voltas) <= 2000, `volta ao cliente em até 2 s (pior: ${Math.max(...voltas)} ms)`);

  // Fora da folha, a resposta chega como aviso na página.
  await tocarNoSite(a.page);
  await agendar(a.page);
  await a.page.locator(".apx-x").tap();
  await a.page.waitForSelector(".apx-folha", { state: "detached" });
  await b.page.waitForSelector(".apx-novo");
  await b.page.locator(".apx-novo .apx-botao", { hasText: "Recusar" }).tap();
  await a.page.waitForSelector(".apx-aviso", { timeout: 4000 });
  exigir((await a.page.locator(".apx-aviso").innerText()).includes("recusado"), "recusado vira aviso no site");
  await a.page.screenshot({ path: path.join(PASTA, "aviso-no-site.png") });

  await a.ctx.close();
  await quando(b.page, () => !document.querySelector(".apx-conexao[data-on]")).catch(() => {});
  await b.ctx.close();
}

async function disputa(browser) {
  console.log("\n── Os dois no mesmo horário, no mesmo instante ──");
  const urls = await abrirSessao(idDe(ALVOS[2] ?? ALVOS[0]));
  const a = await celular(browser);
  const b = await celular(browser);
  await Promise.all([abrirSite(a.page, urls.cliente), abrirSite(b.page, urls.cliente)]);
  for (let i = 0; i < 4; i += 1) {
    for (const { page } of [a, b]) {
      await tocarNoSite(page);
      await escolherServico(page);
    }
    const hora = await a.page.locator(".apx-hora").first().innerText();
    await Promise.all([a, b].map(({ page }) => page.locator(".apx-hora", { hasText: hora }).first().tap()));
    await Promise.all([a, b].map(({ page }) => page.locator(".apx-pe .apx-botao").tap()));
    await Promise.all([a, b].map(({ page }) => page.waitForSelector(".apx-bilhete, .apx-alerta")));
    const ganhou = await Promise.all([a, b].map(({ page }) => page.locator(".apx-bilhete").count()));
    exigir(ganhou[0] + ganhou[1] === 1, `rodada ${i + 1}, ${hora}: um agenda, o outro não`);
    const perdeu = ganhou[0] ? b.page : a.page;
    const alerta = await perdeu.locator(".apx-alerta").innerText().catch(() => "");
    exigir(alerta.includes("acabou de ser preenchido"), `quem perdeu lê: "${alerta}"`);
    const livres = await perdeu.locator(".apx-hora").allInnerTexts();
    exigir(!livres.includes(hora), "o horário já saiu da tela de quem perdeu");
    if (i === 0) await perdeu.screenshot({ path: path.join(PASTA, "disputa.png") });
    for (const { page } of [a, b]) {
      await page.locator(".apx-x").tap();
      await page.waitForSelector(".apx-folha", { state: "detached" });
    }
  }
  // Ao vivo: b só olha a lista enquanto a agenda.
  await tocarNoSite(b.page);
  await tocarNoSite(a.page);
  const hora = await a.page.locator(".apx-hora").first().innerText();
  const sumiu = quando(b.page, (h) => ![...document.querySelectorAll(".apx-hora")].some((e) => e.textContent === h), hora);
  const t = await agendar(a.page);
  const ms = (await sumiu) - t;
  exigir(ms <= 2000, `horário ocupado some da tela do outro em ${ms} ms`);
  await a.ctx.close();
  await b.ctx.close();
}

async function sinal(browser) {
  console.log("\n── Painel sem sinal ──");
  const urls = await abrirSessao(idDe(ALVOS[3] ?? ALVOS[0]));
  const a = await celular(browser);
  const b = await celular(browser);
  await Promise.all([abrirSite(a.page, urls.cliente), b.page.goto(urls.painel, { waitUntil: "load" })]);
  await tocarNoSite(a.page);
  await agendar(a.page);
  await b.page.waitForSelector(".apx-novo");
  await b.ctx.setOffline(true);
  await b.page.waitForSelector(".apx-faixa", { timeout: 6000 });
  await b.page.locator(".apx-novo .apx-botao").first().tap();
  await b.page.waitForTimeout(800);
  const faixa = await b.page.locator(".apx-faixa").innerText();
  exigir(faixa.includes("Reconectando") && faixa.includes("guardadas"), `faixa: "${faixa}"`);
  await b.page.screenshot({ path: path.join(PASTA, "painel-sem-sinal.png") });
  exigir((await a.page.locator('.apx-status[data-s="aguardando"]').count()) === 1, "o cliente ainda aguarda");
  const voltou = quando(a.page, () => document.querySelector('.apx-status[data-s="confirmado"]'));
  const t = Date.now();
  await b.ctx.setOffline(false);
  const ms = (await voltou) - t;
  exigir(ms <= 4000, `rede de volta: a confirmação guardada chega em ${ms} ms`);
  exigir((await b.page.locator(".apx-faixa").count()) === 0, "a faixa some");
  await a.ctx.close();
  await b.ctx.close();
}

async function umCelular(browser) {
  console.log("\n── Um celular só, com a rede cortada ──");
  for (const alvo of [ALVOS[0], ALVOS[ALVOS.length - 1]]) {
    const { cliente } = await abrirSessao(idDe(alvo));
    const { ctx, page } = await celular(browser, { deviceScaleFactor: 2 });
    await abrirSite(page, `${cliente}&um=1`);
    await page.waitForLoadState("networkidle");
    await ctx.setOffline(true);
    const pedidos = [];
    page.on("request", (r) => pedidos.push(r.url()));
    // Fonte que a camada pedisse só agora cairia na de reserva.
    const fontes = [];
    page.on("requestfailed", (r) => r.url().includes(".woff2") && fontes.push(path.basename(r.url())));
    await tocarNoSite(page);
    await agendar(page);
    await page.waitForSelector(".apx-aviso");
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(PASTA, `um-${alvo.skin}-notificacao.png`) });
    await page.locator(".apx-aviso").tap();
    await page.waitForSelector(".apx-tela .apx-novo");
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(PASTA, `um-${alvo.skin}-painel.png`) });
    exigir(fontes.length === 0, `${alvo.skin}: nenhuma fonte faltou ${fontes.join(", ")}`);
    await page.locator(".apx-novo .apx-botao").first().tap();
    await page.locator(".apx-volta").tap();
    await page.waitForSelector(".apx-tela", { state: "detached" });
    exigir((await page.locator('.apx-status[data-s="confirmado"]').count()) === 1, `${alvo.skin}: confirmado de volta no site`);
    const daCamada = pedidos.filter((u) => u.includes("/api/"));
    exigir(daCamada.length === 0, `${alvo.skin}: nenhuma chamada ao servidor`);
    await ctx.close();
  }
}

/** O que está cortado ou estoura a largura dentro da camada. */
const conferirLayout = () => {
  const ruins = [];
  const largura = document.documentElement.clientWidth;
  for (const el of document.querySelectorAll(".apx *")) {
    if (el.closest(".apx-trilho, .apx-aquece, .apx-quadro") || !el.getClientRects().length) continue;
    const r = el.getBoundingClientRect();
    if (r.right > largura + 1 || r.left < -1) ruins.push(`estoura: ${el.className || el.tagName} ${Math.round(r.right)}`);
    if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX !== "visible" && !el.matches(".apx-resumo, .msg-previa")) {
      ruins.push(`cortado: ${el.className || el.tagName}`);
    }
  }
  for (const b of document.querySelectorAll(".apx button")) {
    const r = b.getBoundingClientRect();
    if (r.width && (r.height < 43.5 || r.width < 43.5)) ruins.push(`alvo pequeno: "${b.textContent}" ${Math.round(r.width)}×${Math.round(r.height)}`);
  }
  return [...new Set(ruins)];
};

async function inicio(browser) {
  console.log("\n── Do Radar ao celular: aba Simulação e botão Apresentar ──");
  // O lead do alvo NÃO tem faixas reais: é o caso em que a aba pergunta o horário.
  await Promise.all([
    inicioDe(browser, "lead", idDe(ALVOS[1] ?? ALVOS[0]), "/leads/"),
    inicioDe(browser, "avulsa", "qa-avulsa", "/demos-avulsas/"),
  ]);
}

async function inicioDe(browser, tipo, id, raizDoEditor) {
  const { ctx, page } = await celular(browser, { deviceScaleFactor: 2 });
  await ctx.addCookies([{ ...cookie, url: base }]);
  const foto = (nome) => page.screenshot({ path: path.join(PASTA, `inicio-${tipo}-${nome}.png`) });
  const cabe = async (onde, seletor) => {
    const sobra = await page.evaluate((s) => {
      const el = s ? document.querySelector(s) : document.documentElement;
      return el.scrollWidth - el.clientWidth;
    }, seletor);
    exigir(sobra <= 0, `${tipo}, ${onde}: nada estoura a largura (${sobra} px)`);
  };
  const editor = `${raizDoEditor}${id}${tipo === "lead" ? "/demo" : ""}/editar`;

  await page.goto(base + editor, { waitUntil: "load" });
  await page.getByRole("button", { name: "Editar", exact: true }).tap();
  await page.waitForTimeout(400);
  await cabe("abas do editor", 'nav[aria-label="Abas do editor"]');
  await page.getByRole("button", { name: "Simulação", exact: true }).tap();
  await page.waitForTimeout(300);
  await foto("aba");
  await page.locator("label", { hasText: "Duração do atendimento" }).locator("select").selectOption("45");
  for (const [i, nome] of ["Ana", "Beto"].entries()) {
    await page.getByRole("button", { name: "Adicionar profissional" }).tap();
    await page.getByLabel(`Profissional ${i + 1}`, { exact: true }).fill(nome);
  }
  await page.locator('input[type="time"]').last().fill("21:00");
  await foto("aba-preenchida");
  await cabe("aba Simulação");
  const salvo = page.waitForResponse((r) => r.request().method() === "PUT");
  await page.getByRole("button", { name: "Salvar", exact: true }).tap();
  exigir((await salvo).ok(), `${tipo}: a aba salva`);

  const enderecos = [];
  for (const [onde, url] of [["editor"], ...(tipo === "lead" ? [["ficha", `/leads/${id}`]] : []), ["demos", "/demos"]]) {
    if (url) await page.goto(base + url, { waitUntil: "load" });
    const linha = page.locator("li", { has: page.locator(`a[href*="${id}"]`) });
    const botao = (onde === "demos" ? linha : page).getByRole("button", { name: "Apresentar", exact: true }).first();
    await botao.scrollIntoViewIfNeeded();
    await foto(`${onde}-botao`);
    await botao.tap();
    await page.waitForSelector("dialog svg[role=img] path", { state: "attached" });
    await foto(onde);
    await cabe(`janela em ${onde}`, "dialog");
    enderecos.push({
      painel: await page.locator("dialog p.font-mono").innerText(),
      site: await page.getByRole("link", { name: "Abrir o site aqui" }).getAttribute("href"),
    });
  }
  exigir(new Set(enderecos.map((e) => e.painel)).size === 1, `${tipo}: todo botão leva à MESMA apresentação`);
  await page.locator("dialog").evaluate((d) => d.scrollTo(0, d.scrollHeight));
  await foto("janela-fim");

  const a = await celular(browser);
  const b = await celular(browser);
  await Promise.all([abrirSite(a.page, enderecos[0].site), b.page.goto(enderecos[0].painel, { waitUntil: "load" })]);
  await tocarNoSite(a.page);
  await escolherServico(a.page);
  const folha = await a.page.locator(".apx-corpo").innerText();
  exigir(folha.includes("Ana") && folha.includes("Beto"), `${tipo}: os profissionais da aba estão na folha`);
  await agendar(a.page);
  const chegou = await b.page.waitForSelector(".apx-novo", { timeout: 4000 }).catch(() => null);
  exigir(chegou, `${tipo}: agendado no site aparece no painel aberto pelo link da janela`);

  await page.getByRole("button", { name: "Encerrar apresentação" }).tap();
  await b.page.waitForFunction(() => !document.querySelector(".apx-novo"), null, { timeout: 8000 });
  await b.page.goto(enderecos[0].painel);
  exigir(!(await b.page.locator(".apx-painel").count()), `${tipo}: encerrada, o link do painel não vale mais`);
  await Promise.all([ctx.close(), a.ctx.close(), b.ctx.close()]);
}

async function skins(browser) {
  console.log("\n── Folha, confirmação e painel em todas as skins ──");
  const fila = [...ALVOS];
  const uma = async (alvo) => {
    const nome = `${alvo.skin}-${alvo.variante}`;
    const urls = await abrirSessao(idDe(alvo));
    const { ctx, page } = await celular(browser, { deviceScaleFactor: 2 });
    const foto = async (passo) => {
      await page.waitForTimeout(650);
      const ruins = await page.evaluate(conferirLayout);
      exigir(ruins.length === 0, `${nome} ${passo} ${ruins.join(" | ")}`);
      await page.screenshot({ path: path.join(PASTA, `${nome}-${passo}.png`) });
    };
    await abrirSite(page, urls.cliente);
    await tocarNoSite(page);
    await foto("1-folha");
    await escolherServico(page);
    await page.locator(".apx-hora").nth(1).tap();
    await foto("2-escolhido");
    await page.locator(".apx-pe .apx-botao").tap();
    await page.waitForSelector(".apx-bilhete");
    await foto("3-agendado");
    await page.goto(urls.painel, { waitUntil: "load" });
    await page.waitForSelector(".apx-novo");
    await foto("4-painel");
    await ctx.close();
  };
  // Três por vez: o servidor e as fontes aguentam, e cabe em um minuto.
  await Promise.all(
    [0, 1, 2].map(async () => {
      for (let alvo = fila.shift(); alvo; alvo = fila.shift()) {
        await uma(alvo).catch((e) => exigir(false, `${idDe(alvo)}: ${e.message.split("\n")[0]}`));
      }
    }),
  );
}

async function cls(browser) {
  console.log("\n── Deslocamento de layout com a camada ──");
  const vigiar = () => {
    window.__cls = [];
    window.__nomes = [];
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) {
        window.__cls.push({ v: e.value, toque: e.hadRecentInput });
        for (const { node } of e.sources ?? []) window.__nomes.push(node?.className || node?.nodeName || "?");
      }
    }).observe({ type: "layout-shift", buffered: true });
  };
  await emParalelo(
    ALVOS.filter((_, i) => i % 2 === 0),
    async (alvo) => {
      const urls = await abrirSessao(idDe(alvo));
      const { ctx, page } = await celular(browser);
      await page.addInitScript(vigiar);
      const partes = [];
      const fechar = async (fase, espera = 700) => {
        await page.waitForTimeout(espera);
        const { cls: soma, toque, nomes } = await page.evaluate(() => {
          const lista = window.__cls.splice(0);
          return {
            cls: lista.filter((e) => !e.toque).reduce((s, e) => s + e.v, 0),
            toque: lista.filter((e) => e.toque).reduce((s, e) => s + e.v, 0),
            nomes: [...new Set(window.__nomes.splice(0))].slice(0, 5),
          };
        });
        partes.push({ fase, soma, toque, nomes });
      };
      await abrirSite(page, urls.cliente);
      await fechar("carregar");
      await tocarNoSite(page);
      await fechar("abrir");
      await escolherServico(page);
      await fechar("escolher");
      await agendar(page);
      await fechar("agendar");
      await page.goto(urls.painel, { waitUntil: "load" });
      await fechar("painel");
      await ctx.close();
      // `hadRecentInput` ENTRA na conta: a folha abre por toque, e o desconto
      // do Core Web Vital esconderia justamente o que se quer medir.
      const recolher = partes.find((p) => p.fase === "escolher").toque;
      const total = partes.reduce((s, p) => s + p.soma + p.toque, 0) - recolher;
      const culpados = partes.flatMap((p) => (p.fase !== "escolher" && p.soma + p.toque > 0.01 ? [`${p.fase}: ${p.nomes.join(", ")}`] : []));
      exigir(
        total <= 0.1,
        `${idDe(alvo)}: ${total.toFixed(4)} · lista recolhendo no toque ${recolher.toFixed(4)}${culpados.length ? ` · ${culpados.join("; ")}` : ""}`,
      );
    },
  );
}

async function fps(browser) {
  console.log("\n── Quadros por segundo, CPU 4× ──");
  const mediana = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
  for (const alvo of ALVOS.filter((_, i) => i % 2 === 1)) {
    const urls = await abrirSessao(idDe(alvo));
    const { ctx, page } = await celular(browser, { deviceScaleFactor: 2 });
    const cdp = await ctx.newCDPSession(page);
    const rolar = (seletor) =>
      page.evaluate(
        (s) =>
          new Promise((resolve) => {
            document.documentElement.style.scrollBehavior = "auto";
            const el = s ? document.querySelector(s) : document.scrollingElement;
            const max = el.scrollHeight - el.clientHeight;
            let n = 0;
            let ini = 0;
            const passo = (t) => {
              if (!ini) ini = t;
              else n += 1;
              const dt = t - ini;
              // Vai e volta: folha curta também rola o tempo inteiro.
              const y = (dt * (s ? 0.9 : 1.8)) % (2 * max || 1);
              el.scrollTop = y < max ? y : 2 * max - y;
              if (dt < 800) requestAnimationFrame(passo);
              else resolve((n * 1000) / dt);
            };
            requestAnimationFrame(passo);
          }),
        seletor,
      );
    const medir = async (seletor) => {
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const r = [];
      for (let i = 0; i < 3; i += 1) r.push(await rolar(seletor));
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
      return mediana(r);
    };
    await abrirSite(page, urls.cliente);
    await page.waitForTimeout(500);
    const comCamada = await medir();
    await tocarNoSite(page);
    await page.waitForTimeout(400);
    const folha = await medir(".apx-corpo");
    // A demo comum só entra na comparação quando há o que comparar.
    let comum = "";
    if (comCamada < 55) {
      await page.goto(urls.cliente.split("?")[0], { waitUntil: "load" });
      await page.waitForTimeout(500);
      comum = `demo comum ${(await medir()).toFixed(1)} · `;
    }
    exigir(
      comCamada >= 45 && folha >= 45,
      `${idDe(alvo)}: ${comum}com a camada ${comCamada.toFixed(1)} · folha aberta ${folha.toFixed(1)}`,
    );
    await ctx.close();
  }
}

const FERRAMENTAS = {
  celular,
  abrirSite,
  abrirSessao,
  tocarNoSite,
  quando,
  exigir,
  emParalelo,
  conferirLayout,
  escolherServico,
  agendar,
  PASTA,
  ALVOS,
  idDe,
  idCheio,
  CHAVE_APARELHO,
  base: () => base,
  cookie: () => cookie,
};
const PASSOS = {
  fluxo,
  disputa,
  sinal,
  um: umCelular,
  inicio,
  skins,
  cls,
  fps,
  ...criarPassosDosModulos(FERRAMENTAS),
  ...criarPassosDosRamos(FERRAMENTAS),
  ...criarPassosDoDono(FERRAMENTAS),
  ...criarPassosDoGestor(FERRAMENTAS),
  ...criarPassosDaAgenda(FERRAMENTAS),
};

semear();
process.env.RADAR_FAKE_DB = "1";
process.env.RADAR_DEVICE_KEY = CHAVE_APARELHO;
process.env.RADAR_FAKE_DB_FILE = BANCO;
await fs.mkdir(PASTA, { recursive: true });
const servidor = await subirServidor({ build: !args.includes("--sem-build") });
({ base, cookie } = servidor);
const browser = await chromium.launch({ executablePath: CHROMIUM });
try {
  for (const [nome, passo] of Object.entries(PASSOS)) {
    if (!querido(nome)) continue;
    await passo(browser).catch((e) => exigir(false, `${nome}: ${e.message.split("\n")[0]}`));
  }
} finally {
  await browser.close();
  servidor.encerrar();
  fsSync.rmSync(BANCO, { force: true });
}
console.log(problemas.length ? `\n${problemas.length} PROBLEMA(S)\n- ${problemas.join("\n- ")}` : "\nTudo passou.");
process.exit(problemas.length ? 1 : 0);
