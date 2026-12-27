/**
 * Os passos da ÁREA DO DONO (aba "Site" do painel): os dois celulares lado a
 * lado, um roteiro por skin. Roda por qa-apresentacao.mjs; ver o cabeçalho de lá.
 */
import path from "node:path";

export function criarPassosDoGestor(f) {
  const { celular, abrirSite, abrirSessao, tocarNoSite, agendar, exigir, emParalelo, conferirLayout, PASTA, ALVOS, idCheio } = f;
  const abrirAba = (page) => page.locator(".apx-abas button", { hasText: "Site" }).tap();

  /** A aba em 360 px, a miniatura, e o site aberto de dentro do painel. */
  async function abaSite(browser) {
    console.log("\n── A aba Site em 360 px ──");
    await emParalelo(ALVOS, async (alvo) => {
      const nome = `${alvo.skin}-${alvo.variante}`;
      const urls = await abrirSessao(idCheio(alvo));
      const { ctx, page } = await celular(browser, { deviceScaleFactor: 2, viewport: { width: 360, height: 740 } });
      const foto = async (passo) => {
        await page.waitForTimeout(500);
        const ruins = await page.evaluate(conferirLayout);
        exigir(ruins.length === 0, `${nome} ${passo} ${ruins.join(" | ")}`);
        await page.screenshot({ path: path.join(PASTA, `gestor-${nome}-${passo}.png`) });
      };
      try {
        await page.goto(urls.painel, { waitUntil: "load" });
        await abrirAba(page);
        await page.locator(".apx-vitrine").waitFor();
        await foto("1-aba");
        await page.locator(".apx-vitrine").tap();
        const site = page.frameLocator(".apx-olhar iframe");
        await site.locator("[data-demo-slot]").first().waitFor({ state: "attached" });
        exigir((await site.locator(".apx-folha").count()) === 0, `${nome}: o site aberto pelo painel só mostra`);
        await page.waitForTimeout(1200);
        await foto("2-como-o-cliente-ve");
        await page.locator(".apx-olhar .apx-volta").tap();
        await page.locator(".apx-olhar").waitFor({ state: "detached" });
      } catch (e) {
        await page.screenshot({ path: path.join(PASTA, `gestor-${nome}-ERRO.png`) }).catch(() => {});
        exigir(false, `${nome}: ${e.message.split("\n").slice(0, 3).join(" ")}`);
      } finally {
        await ctx.close();
      }
    });
  }

  /**
   * Uma foto feita no próprio navegador, com o centro marcado: dá para ver na
   * captura o que o recorte guardou. `ruido` a deixa do tamanho de uma foto
   * de celular (12 MB).
   */
  async function fazerFoto(page, { l, a, cor = "#1f7a5c", texto = "NOVA", ruido = false }) {
    const dados = await page.evaluate(
      async ([largura, altura, fundo, escrito, comRuido]) => {
        const tela = document.createElement("canvas");
        tela.width = largura;
        tela.height = altura;
        const p = tela.getContext("2d");
        const g = p.createLinearGradient(0, 0, largura, altura);
        g.addColorStop(0, fundo);
        g.addColorStop(1, "#f2c14e");
        p.fillStyle = g;
        p.fillRect(0, 0, largura, altura);
        if (comRuido) {
          const pedaco = p.createImageData(512, 512);
          for (let y = 0; y < altura; y += 512) {
            for (let x = 0; x < largura; x += 512) {
              for (let i = 0; i < pedaco.data.length; i += 4) {
                const v = Math.random() * 255;
                pedaco.data.set([v, v * 0.7 + 40, v * 0.5 + 60, 255], i);
              }
              p.putImageData(pedaco, x, y);
            }
          }
        }
        const m = Math.min(largura, altura);
        p.fillStyle = "#fff";
        p.beginPath();
        p.arc(largura / 2, altura / 2, m * 0.3, 0, 7);
        p.fill();
        p.fillStyle = "#111";
        p.font = `700 ${m * 0.16}px sans-serif`;
        p.textAlign = "center";
        p.textBaseline = "middle";
        p.fillText(escrito, largura / 2, altura / 2);
        const blob = await new Promise((r) => tela.toBlob(r, "image/jpeg", comRuido ? 0.96 : 0.9));
        return new Promise((r) => {
          const leitor = new FileReader();
          leitor.onload = () => r(leitor.result.split(",")[1]);
          leitor.readAsDataURL(blob);
        });
      },
      [l, a, cor, texto, ruido],
    );
    return { name: "foto.jpg", mimeType: "image/jpeg", buffer: Buffer.from(dados, "base64") };
  }

  /** Os dois celulares, com a foto que confere antes de fotografar. */
  async function dupla(browser, alvo, roteiro) {
    const nome = `${alvo.skin}-${alvo.variante}`;
    const urls = await abrirSessao(idCheio(alvo));
    const a = await celular(browser, { deviceScaleFactor: 2 });
    const b = await celular(browser, { deviceScaleFactor: 2 });
    const foto = async (page, passo, conferir = true) => {
      await page.waitForTimeout(500);
      const ruins = conferir ? await page.evaluate(conferirLayout) : [];
      exigir(ruins.length === 0, `${nome} ${passo} ${ruins.join(" | ")}`);
      await page.screenshot({ path: path.join(PASTA, `gestor-${nome}-${passo}.png`) });
    };
    try {
      await Promise.all([abrirSite(a.page, urls.cliente), b.page.goto(urls.painel, { waitUntil: "load" })]);
      await abrirAba(b.page);
      await b.page.locator(".apx-vitrine").waitFor();
      await roteiro({ a: a.page, b: b.page, foto, nome, urls, alvo, ctxB: b.ctx });
    } catch (e) {
      await a.page.screenshot({ path: path.join(PASTA, `gestor-${nome}-ERRO-a.png`) }).catch(() => {});
      await b.page.screenshot({ path: path.join(PASTA, `gestor-${nome}-ERRO-b.png`) }).catch(() => {});
      exigir(false, `${nome}: ${e.message.split("\n").slice(0, 3).join(" ")}`);
    } finally {
      await Promise.all([a.ctx.close(), b.ctx.close()]);
    }
  }

  /** Passa pela página inteira (o que entra ao aparecer já entrou) e volta ao alvo. */
  const irAte = (page, seletor) =>
    page.evaluate(async (qual) => {
      document.documentElement.style.scrollBehavior = "auto";
      for (let y = 0; y < document.body.scrollHeight; y += 500) {
        window.scrollTo(0, y);
        await new Promise((ok) => setTimeout(ok, 40));
      }
      const alvos = [...document.querySelectorAll(qual)].filter((e) => e.offsetWidth > 60);
      (alvos.at(-1) ?? document.querySelector(qual)).scrollIntoView({ block: "center" });
      await new Promise((ok) => setTimeout(ok, 1_000));
    }, seletor);

  /** Quadro a quadro: a imagem nunca fica vazia, a página não anda nem rola. */
  const vigiar = (page, seletor) =>
    page.evaluate((qual) => {
      const v = (window.__vigia = { cls: 0, vazia: 0, y: window.scrollY, destaque: false });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => (v.cls += e.value))).observe({ type: "layout-shift" });
      const passo = () => {
        const imgs = [...document.querySelectorAll(qual)];
        if (imgs.length === 0 || imgs.some((i) => i.offsetWidth > 60 && (!i.complete || !i.naturalWidth || getComputedStyle(i).visibility === "hidden"))) v.vazia += 1;
        if (imgs.some((i) => i.getAnimations().some((n) => (n.effect?.getKeyframes?.() ?? []).some((k) => /solid/.test(k.outline ?? k.outlineStyle ?? ""))))) v.destaque = true;
        requestAnimationFrame(passo);
      };
      passo();
    }, seletor);
  const oQueViu = (page) => page.evaluate(() => ({ ...window.__vigia, andou: Math.round(window.scrollY - window.__vigia.y) }));

  const imagemDo = (slot) => `img[data-demo-slot="imagens.${slot}"]`;
  const trocada = (page, slot, menos = "") =>
    page.waitForFunction(
      ([qual, antes]) => {
        const i = [...document.querySelectorAll(qual)];
        return i.length > 0 && i.every((x) => x.src.startsWith("blob:") && x.src !== antes && x.complete && x.naturalWidth > 0);
      },
      [imagemDo(slot), menos],
      { timeout: 12_000, polling: 30 },
    );

  /** Toca na miniatura `n`, escolhe o arquivo e devolve o quadro aberto. */
  async function escolher(b, n, arquivo, origem = 1) {
    await b.locator(".apx-miniatura").nth(n).tap();
    await b.locator(".apx-arquivo input").nth(origem).setInputFiles(arquivo);
    await b.locator(".apx-quadro canvas").waitFor();
  }
  const usar = (b) => b.locator(".apx-enquadrar .apx-botao").first().tap();

  /** Trocar a primeira foto da grade em toda skin: tempo, piscar, pular, desfazer. */
  async function fotos(browser) {
    console.log("\n── Trocar foto, nos dois celulares ──");
    await emParalelo(ALVOS, (alvo) =>
      dupla(browser, alvo, async ({ a, b, foto, nome }) => {
        const quantas = await b.locator(".apx-miniatura").count();
        if (alvo.skin === "lancheria-2") return exigir(quantas === 0, `${nome}: esconde "Fotos"`);
        exigir(quantas > 0, `${nome}: ${quantas} fotos na grade`);
        await foto(b, "3-grade");
        await b.locator(".apx-fotos").scrollIntoViewIfNeeded();
        const slot = PRIMEIRO_SLOT[alvo.skin];
        const img = imagemDo(slot);
        await irAte(a, img);
        await foto(a, "4-antes", false);
        const antes = await a.evaluate((q) => [...document.querySelectorAll(q)].map((i) => [i.getAttribute("src"), i.getAttribute("srcset"), i.offsetWidth, i.offsetHeight]), img);
        await vigiar(a, img);
        // Deitada em espaço em pé, e em pé em espaço deitado.
        const emPe = antes.at(-1)[2] < antes.at(-1)[3];
        await escolher(b, 0, await fazerFoto(b, emPe ? { l: 1600, a: 900 } : { l: 900, a: 1600 }));
        await foto(b, "5-enquadrar");
        await usar(b);
        const t = Date.now();
        await trocada(a, slot);
        const levou = Date.now() - t;
        await a.waitForTimeout(350);
        await a.screenshot({ path: path.join(PASTA, `gestor-${nome}-6-depois.png`) });
        const viu = await oQueViu(a);
        exigir(levou <= 3_000, `${nome}: a foto chegou em ${levou} ms`);
        exigir(viu.vazia === 0, `${nome}: sem piscar (${viu.vazia} quadros vazios)`);
        exigir(viu.andou === 0 && viu.cls <= 0.1, `${nome}: a página ficou parada (${viu.andou} px, ${viu.cls.toFixed(4)})`);
        exigir(viu.destaque, `${nome}: destaque na foto que mudou`);
        const caixas = await a.evaluate((q) => [...document.querySelectorAll(q)].map((i) => [i.offsetWidth, i.offsetHeight]), img);
        exigir(caixas.every(([l, al], i) => Math.abs(l - antes[i][2]) <= 1 && Math.abs(al - antes[i][3]) <= 1), `${nome}: a caixa da foto não mudou`);
        await foto(b, "7-grade-depois");
        await b.locator(".apx-miolo > .apx-botao[data-leve]").last().tap();
        await a.waitForFunction(
          ([q, orig]) => [...document.querySelectorAll(q)].every((i, n) => i.getAttribute("src") === orig[n][0] && i.getAttribute("srcset") === orig[n][1]),
          [img, antes],
          { timeout: 8_000 },
        );
        exigir(true, `${nome}: desfazer devolve a original`);
      }),
    );
  }

  /** O que quebra: 12 MB, HEIC, rede cortada, dois seguidos, recarregar, movimento reduzido, um só. */
  async function fotosDificeis(browser) {
    console.log("\n── Fotos: os casos que quebram ──");
    const alvo = ALVOS.find((x) => x.skin.startsWith("barbearia"));
    if (!alvo) return;
    const slot = PRIMEIRO_SLOT[alvo.skin];
    await dupla(browser, alvo, async ({ a, b, nome, ctxB, foto }) => {
      const pesada = await fazerFoto(b, { l: 4000, a: 3000, texto: "12 MB", ruido: true });
      const mb = pesada.buffer.length / 1_048_576;
      let t = Date.now();
      await escolher(b, 0, pesada, 0);
      const abriu = Date.now() - t;
      await usar(b);
      t = Date.now();
      await trocada(a, slot);
      exigir(true, `${nome}: foto de ${mb.toFixed(1)} MB abre em ${abriu} ms e chega em ${Date.now() - t} ms`);

      const heic = { name: "IMG_1.HEIC", mimeType: "image/heic", buffer: Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from("ftypheic0000mif1heic"), Buffer.alloc(4000)]) };
      await b.locator(".apx-miniatura").first().tap();
      await b.locator(".apx-arquivo input").nth(1).setInputFiles(heic);
      await b.locator(".apx-folha .apx-alerta", { hasText: "HEIC" }).waitFor();
      exigir(true, `${nome}: HEIC recusado com frase`);
      await foto(b, "8-heic");
      await b.locator(".apx-x").tap();
      await b.locator(".apx-folha").waitFor({ state: "detached" });

      // A rede cai com a foto no meio do caminho.
      const url = () => a.evaluate((q) => document.querySelector(q).src, imagemDo(slot));
      let antes = await url();
      await b.route("**/arquivo?*", async (rota) => { await new Promise((r) => setTimeout(r, 400)); await rota.abort("connectionreset"); });
      await escolher(b, 0, await fazerFoto(b, { l: 1200, a: 1200, cor: "#a11", texto: "REDE" }));
      await usar(b);
      await b.waitForTimeout(200);
      await ctxB.setOffline(true);
      await b.locator(".apx-miniatura", { hasText: "Tentar" }).waitFor();
      await foto(b, "9-sem-sinal");
      exigir((await url()) === antes, `${nome}: rede cortada no envio, o cliente segue com a foto de antes`);
      await b.unroute("**/arquivo?*");
      await ctxB.setOffline(false);
      await trocada(a, slot, antes);
      exigir(true, `${nome}: a rede volta e a foto vai sozinha`);

      // Dois seguidos: a primeira demora mais, e vale a segunda.
      antes = await url();
      let n = 0;
      await b.route("**/arquivo?*", async (rota) => { if ((n += 1) === 1) await new Promise((r) => setTimeout(r, 1500)); await rota.continue(); });
      await escolher(b, 0, await fazerFoto(b, { l: 1200, a: 1200, cor: "#118", texto: "UM" }));
      await usar(b);
      await b.locator(".apx-folha").waitFor({ state: "detached" });
      // A miniatura está "Enviando…": tocar nela troca outra vez.
      await escolher(b, 0, await fazerFoto(b, { l: 1200, a: 1200, cor: "#818", texto: "DOIS" }));
      await usar(b);
      await trocada(a, slot, antes);
      const segunda = await url();
      await a.waitForTimeout(3500);
      exigir((await url()) === segunda, `${nome}: dois envios seguidos, fica a segunda`);
      await irAte(a, imagemDo(slot));
      await foto(a, "10-dois-seguidos", false);
      await b.unroute("**/arquivo?*");

      // O cliente recarrega: a original não aparece no caminho.
      await a.addInitScript((q) => {
        window.__original = 0;
        const passo = () => {
          for (const i of document.querySelectorAll(q)) if (!i.src.startsWith("blob:") && getComputedStyle(i).visibility !== "hidden") window.__original += 1;
          requestAnimationFrame(passo);
        };
        requestAnimationFrame(passo);
      }, imagemDo(slot));
      await a.reload({ waitUntil: "load" });
      await trocada(a, slot);
      exigir((await a.evaluate(() => window.__original)) === 0, `${nome}: recarregar mantém a foto, sem mostrar a original`);
      await b.reload({ waitUntil: "load" });
      await abrirAba(b);
      await b.locator('.apx-miniatura[data-nova] img[src^="blob:"]').first().waitFor();
      exigir(true, `${nome}: o painel recarregado mostra a foto nova`);
    });

    // Um celular só: a foto não sai do aparelho.
    const { cliente } = await abrirSessao(idCheio(alvo));
    const { ctx, page } = await celular(browser, { deviceScaleFactor: 2, reducedMotion: "reduce" });
    try {
      const subiu = [];
      page.on("request", (r) => r.url().includes("/arquivo") && subiu.push(r.url()));
      await abrirSite(page, `${cliente}&um=1`);
      await page.waitForLoadState("networkidle");
      await tocarNoSite(page, ".apx-folha, .msg-tela");
      await abrirPainelDeUm(page);
      await abrirAba(page);
      await escolher(page, 0, await fazerFoto(page, { l: 1600, a: 1200, texto: "UM SÓ" }));
      await usar(page);
      await trocada(page, slot);
      exigir(subiu.length === 0, "um celular só: a foto fica no aparelho");
      await page.reload({ waitUntil: "load" });
      await trocada(page, slot);
      exigir(true, "um celular só: recarregar mantém a foto");
    } catch (e) {
      await page.screenshot({ path: path.join(PASTA, "gestor-um-ERRO.png") }).catch(() => {});
      exigir(false, `um celular só: ${e.message.split("\n").slice(0, 3).join(" ")}`);
    } finally {
      await ctx.close();
    }
  }

  /** Num celular só, o painel abre pelo aviso de que chegou algo. */
  async function abrirPainelDeUm(page) {
    if (await page.locator(".msg-tela").count()) {
      await page.locator(".msg-barra textarea").fill("oi");
      await page.locator(".msg-manda").tap();
    } else {
      await agendar(page);
    }
    await page.locator(".apx-aviso").tap();
  }

  return { abaSite, fotos, fotosDificeis };
}

/** A primeira foto da grade em cada skin (ver src/lib/simulacao/trabalhos.ts). */
const PRIMEIRO_SLOT = {
  "barbearia-editorial": "servicos",
  "barbearia2-sul": "galeria-1",
  "barbearia-brasileira": "servicos",
  "tatuagem-editorial": "portfolio-1",
  "tatuagem-pigmento-vivo": "portfolio-1",
  "lancheria-chapa-burger": "lanche-1",
  "imobiliaria-curada": "imovel-1",
  "multimarcas-vortice": "carro-1",
  "petshop-focinho-feliz": "galeria-1",
  "advocacia-acervo": "escritorio",
  "estetica-estudio-nove": "galeria-1",
  "automotiva-reflexo": "pintura",
};
