/**
 * Os passos da ÁREA DO DONO (aba "Site" do painel): os dois celulares lado a
 * lado, um roteiro por skin. Roda por qa-apresentacao.mjs; ver o cabeçalho de lá.
 */
import path from "node:path";

export function criarPassosDoGestor(f) {
  const { celular, abrirSite, abrirSessao, tocarNoSite, agendar, exigir, emParalelo, conferirLayout, PASTA, ALVOS, idCheio, idDe } = f;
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

  /** O arranjo que está na página: todos os atributos de composição da raiz, e a ordem das seções. */
  const arranjo = (page) =>
    page.evaluate(() => {
      const raiz = document.querySelector("[data-d-secao]").parentElement.closest("[data-cp]") ?? document.querySelector("[data-cp]");
      const attrs = raiz ? [...raiz.attributes].filter((x) => x.name.startsWith("data-") && x.name !== "data-visivel").map((x) => `${x.name}=${x.value}`).sort() : [];
      const formatos = [...document.querySelectorAll("[data-d-secao] [data-bs-f], [data-d-secao][data-bs-f]")].map((e) => e.getAttribute("data-bs-f"));
      return JSON.stringify([attrs, formatos, [...document.querySelectorAll("[data-d-secao]")].map((e) => e.dataset.dSecao)]);
    });
  const mudouDe = async (page, antes) => {
    const t = Date.now();
    while ((await arranjo(page)) === antes) {
      if (Date.now() - t > 8_000) throw new Error("o site não mudou em 8 s");
      await page.waitForTimeout(30);
    }
    return Date.now() - t;
  };
  const secaoNoMeio = (page) =>
    page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("[data-d-secao]")?.dataset.dSecao);
  /** As miniaturas prontas, com a página de verdade dentro e sem programa rodando. */
  const minasProntas = (page) =>
    page.waitForFunction(
      () => {
        const telas = [...document.querySelectorAll(".apx-cara-tela[data-pronta] iframe")];
        return telas.length === 3 && telas.every((t) => t.contentDocument?.querySelectorAll("[data-d-secao]").length >= 3);
      },
      undefined,
      { timeout: 15_000 },
    );
  const comComposicao = async () => {
    const r = await fetch(`${f.base()}/interno/demo-qa/registro`, { headers: { cookie: `${f.cookie().name}=${f.cookie().value}` } });
    const skins = (await r.json()).skins.filter((s) => s.composicao).map((s) => s.id);
    return [ALVOS.filter((a) => skins.includes(a.skin)), ALVOS.filter((a) => !skins.includes(a.skin))];
  };

  /** "A cara do seu site": o dono toca numa versão, e o outro celular muda na hora. */
  async function cara(browser) {
    console.log("\n── A cara do seu site ──");
    const [com, sem] = await comComposicao();
    await emParalelo(com, (alvo) =>
      dupla(browser, alvo, async ({ a, b, foto, nome }) => {
        await minasProntas(b);
        const versoes = b.locator(".apx-caras button");
        await foto(b, "cara-1-painel");
        const original = await arranjo(a);
        await irAte(a, '[data-d-secao="servicos"], [data-d-secao]:nth-of-type(3)');
        const antes = await secaoNoMeio(a);
        await versoes.nth(1).tap();
        const levou = await mudouDe(a, original);
        await a.waitForTimeout(600);
        const depois = await secaoNoMeio(a);
        exigir(levou <= 3_000, `${nome}: a versão 2 chegou ao outro celular em ${levou} ms`);
        exigir(antes === depois, `${nome}: a seção à vista continua à vista (${antes}, ${depois})`);
        exigir((await versoes.nth(1).getAttribute("aria-pressed")) === "true", `${nome}: a versão 2 está marcada no painel`);
        await foto(b, "cara-2-painel");
        await a.evaluate(() => window.scrollTo(0, 0));
        await foto(a, "cara-3-site", false);
        const segunda = await arranjo(a);
        await versoes.nth(2).tap();
        await mudouDe(a, segunda);
        await foto(a, "cara-4-site", false);
        const terceira = await arranjo(a);
        await a.reload({ waitUntil: "load" });
        exigir((await arranjo(a)) === terceira, `${nome}: recarregar mantém a versão 3`);
        await versoes.nth(0).tap();
        await mudouDe(a, terceira);
        exigir((await arranjo(a)) === original, `${nome}: voltar à versão 1 devolve o site como era`);
      }),
    );
    await emParalelo(sem.slice(0, 3), (alvo) =>
      dupla(browser, alvo, async ({ b, nome }) => {
        exigir((await b.locator(".apx-caras").count()) === 0, `${nome}: sem composição, sem o bloco`);
      }),
    );
  }

  /** O mesmo com um celular só: o painel está dentro do site. */
  async function caraUm(browser) {
    console.log("\n── A cara do seu site com um celular só ──");
    const [com] = await comComposicao();
    await emParalelo(com, async (alvo) => {
      const nome = `${alvo.skin}-${alvo.variante}`;
      // Só com agenda: o primeiro toque no site já leva ao aviso que abre o painel.
      const urls = await abrirSessao(idDe(alvo));
      const { ctx, page } = await celular(browser);
      try {
        await abrirSite(page, `${urls.cliente}&um=1`);
        const original = await arranjo(page);
        await tocarNoSite(page, ".apx-folha, .msg-tela");
        await abrirPainelDeUm(page);
        await abrirAba(page);
        await minasProntas(page);
        await page.locator(".apx-caras button").nth(1).tap();
        exigir((await mudouDe(page, original)) <= 3_000, `${nome}: um celular só, o site mudou atrás do painel`);
      } catch (e) {
        await page.screenshot({ path: path.join(PASTA, `gestor-${nome}-ERRO-um.png`) }).catch(() => {});
        exigir(false, `${nome}: ${e.message.split("\n").slice(0, 3).join(" ")}`);
      } finally {
        await ctx.close();
      }
    });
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
        await b.locator(".apx-miolo > .apx-pilha > .apx-botao[data-leve]").last().tap();
        await a.waitForFunction(
          ([q, orig]) => [...document.querySelectorAll(q)].every((i, n) => i.getAttribute("src") === orig[n][0] && i.getAttribute("srcset") === orig[n][1]),
          [img, antes],
          { timeout: 8_000 },
        );
        exigir(true, `${nome}: desfazer devolve a original`);
      }),
    );
  }

  /** Tudo o que o cliente lê e vê no site, sem a camada: serve para provar que o "Desfazer" devolve. */
  const retrato = (page) =>
    page.evaluate(() => {
      const texto = [];
      const anda = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (anda.nextNode()) {
        const pai = anda.currentNode.parentElement;
        if (!pai.closest("[data-apx],script,style,[aria-live]") && anda.currentNode.data.trim()) texto.push(anda.currentNode.data.trim());
      }
      const fotos = [...document.querySelectorAll('img[data-demo-slot^="imagens."]')].map((i) => `${i.dataset.demoSlot}|${i.getAttribute("src")}|${i.getAttribute("srcset")}`);
      return JSON.stringify([texto, fotos]);
    });

  /** Passa pela página inteira: o que entra em cena ao aparecer (preço que conta, foto preguiçosa) termina. */
  const percorrer = (page) =>
    page.evaluate(async () => {
      document.documentElement.style.scrollBehavior = "auto";
      for (let y = 0; y < document.body.scrollHeight; y += 400) {
        window.scrollTo(0, y);
        await new Promise((ok) => setTimeout(ok, 70));
      }
      await new Promise((ok) => setTimeout(ok, 1_200));
      window.scrollTo(0, 0);
    });

  /** O nome do item que o dono cria. */
  const NOVO = "Trabalho Novinho";

  /** Um roteiro por ramo: o que só aquele ramo faz, e o que todos fazem. */
  async function gestor(browser) {
    console.log("\n── A área do dono, ramo a ramo ──");
    await emParalelo(ALVOS, (alvo) =>
      dupla(browser, alvo, async ({ a, b, foto, nome }) => {
        const tem = (texto) => b.locator(".apx-miolo button", { hasText: texto }).count();
        const toque = (texto, onde = ".apx-miolo") => b.locator(`${onde} button`, { hasText: texto }).first().tap();
        await percorrer(a);
        const original = await retrato(a);

        // 1. O item novo, com foto quando a skin tem onde pôr.
        const slot = SLOT_DO_NOVO[alvo.skin];
        await b.locator(".apx-novo-item").tap();
        await foto(b, "n1-formulario");
        const form = b.locator(".apx-form-novo");
        const comFoto = (await form.locator(".apx-arquivo").count()) > 0;
        exigir(comFoto === !!slot, `${nome}: o formulário ${slot ? "pede" : "não pede"} foto`);
        const carro = alvo.skin.startsWith("automotiva");
        if (comFoto) {
          if (carro) await form.locator("button", { hasText: "Antes e depois" }).tap();
          for (const cor of carro ? ["#555", "#0a7"] : ["#7a3cc2"]) {
            await form.locator(".apx-arquivo input").nth(1).setInputFiles(await fazerFoto(b, { l: 1500, a: 1100, cor, texto: carro ? (cor === "#555" ? "SUJO" : "LIMPO") : "FOTO" }));
            await form.locator(".apx-enquadrar .apx-botao").first().tap();
            await b.waitForTimeout(400);
          }
          await form.locator(".apx-escolhida img").waitFor();
        }
        const campos = form.locator(".apx-campo");
        exigir((await campos.count()) + (comFoto ? 1 : 0) <= 3, `${nome}: três campos no máximo`);
        await campos.nth(0).fill(NOVO);
        const semPreco = ["petshop-focinho-feliz", "advocacia-acervo"].includes(alvo.skin);
        if ((await campos.count()) > 1) await campos.nth(1).fill(semPreco ? "O prazo mudou. Fale com a gente." : alvo.skin.startsWith("imob") ? "450000" : alvo.skin.startsWith("multi") ? "88900" : "65");
        if (await form.locator("button", { hasText: "Desenho disponível" }).count()) await form.locator("button", { hasText: "Desenho disponível" }).tap();
        await foto(b, "n2-preenchido");
        await a.evaluate(() => {
          window.__cls = 0;
          new PerformanceObserver((l) => l.getEntries().forEach((e) => (window.__cls += e.value))).observe({ type: "layout-shift" });
        });
        await form.locator("button[type=submit]").tap();
        const t = Date.now();
        await a.waitForFunction(
          ([texto, qual]) =>
            [...document.querySelectorAll("body *")].some((e) => !e.closest("[data-apx],script,style") && !e.children.length && e.textContent.trim().toLowerCase().startsWith(texto.toLowerCase())) &&
            (!qual || [...document.querySelectorAll(qual)].some((i) => i.src.startsWith("blob:"))),
          [NOVO, slot && imagemDo(slot)],
          { timeout: 12_000, polling: 30 },
        );
        const levou = Date.now() - t;
        exigir(levou <= 4_000, `${nome}: o item novo entrou em ${levou} ms`);
        await a.waitForTimeout(500);
        exigir((await a.evaluate(() => window.__cls)) <= 0.1, `${nome}: deslocamento ${(await a.evaluate(() => window.__cls)).toFixed(4)}`);
        await a.evaluate((texto) => {
          const e = [...document.querySelectorAll("body *")].find((x) => !x.closest("[data-apx],script,style") && !x.children.length && x.offsetWidth && x.textContent.trim().toLowerCase().startsWith(texto.toLowerCase()));
          e?.scrollIntoView({ block: "center" });
        }, NOVO);
        await foto(a, "n3-no-site", false);

        // 2. O primeiro item da casa: oferta e marca.
        const linhas = b.locator(".apx-miolo .apx-item");
        const daCasa = linhas.filter({ hasNotText: NOVO }).first();
        const nomeDaCasa = (await daCasa.locator("b").innerText()).split("\n")[0].trim();
        await daCasa.tap();
        const editar = b.locator(".apx-editar").last();
        const oferta = editar.locator("button", { hasText: /Promoção do dia|Condição da semana|Baixou o preço/ });
        if (await oferta.count()) {
          await oferta.first().tap();
          await editar.locator(".apx-campo").nth(1).fill("9");
          await foto(b, "o1-oferta");
          await editar.locator("button[type=submit]").tap();
          await a.locator("[data-ap-antes]").first().waitFor({ state: "attached", timeout: 6_000 });
          await a.locator("[data-ap-antes]").first().evaluate((e) => e.scrollIntoView({ block: "center" }));
          await foto(a, "o2-oferta-no-site", false);
          await daCasa.tap();
        }
        const marca = b.locator(".apx-editar button", { hasText: /Indisponível hoje|Acabou hoje|Marcar como vendido/ });
        if (await marca.count()) {
          await marca.first().tap();
          const marcado = a.locator("[data-ap-vendido],[data-ap-selo]");
          await a.waitForFunction(() => [...document.querySelectorAll("[data-ap-vendido],[data-ap-selo]")].some((e) => /Indispon|Acabou|Vendido/.test((e.dataset.apVendido ?? "") + (e.dataset.apSelo ?? ""))), undefined, { timeout: 6_000 }).catch(() => {});
          exigir((await marcado.count()) > 0, `${nome}: a marca apareceu no site`);
          if (await marcado.count()) {
            await a.evaluate(() => [...document.querySelectorAll("[data-ap-vendido],[data-ap-selo]")].find((e) => e.offsetWidth && /Indispon|Acabou|Vendido/.test((e.dataset.apVendido ?? "") + (e.dataset.apSelo ?? "")))?.scrollIntoView({ block: "center" }));
            await foto(a, "m1-marca-no-site", false);
          }
          await foto(b, "m2-marca-no-painel");
        }

        // 3. O aviso do ramo, e o que só ele tem.
        const pronto = b.locator(".apx-bloco-aviso .apx-trilho button").first();
        const aviso = (await pronto.innerText()).trim();
        await pronto.tap();
        await b.locator(".apx-bloco-aviso .apx-botao").tap();
        await a.locator(".apx-anuncio", { hasText: aviso }).waitFor({ timeout: 6_000 });
        if (await tem("Fechada")) await toque("Fechada");
        if (await tem("40 min")) await toque("40 min");
        if (await b.locator('[aria-label="Quem não atende hoje"]').count()) await toque("Rafael", '[aria-label="Quem não atende hoje"]');
        if (await tem("Mudar o horário de hoje")) {
          await toque("Mudar o horário de hoje");
          await b.locator(".apx-duas select").nth(0).selectOption("600");
          await b.locator(".apx-duas select").nth(1).selectOption("900");
          await foto(b, "h1-horario");
          await b.locator(".apx-editar button[type=submit]").first().tap();
          await a.locator(".apx-anuncio", { hasText: "10:00" }).waitFor({ timeout: 6_000 });
        }
        if (await tem("Aviso de prazo")) {
          await toque("Aviso de prazo");
          await b.locator(".apx-editar .apx-campo").nth(0).fill("Imposto de Renda");
          await b.locator(".apx-editar .apx-campo").nth(1).fill("2027-05-31");
          await foto(b, "h2-prazo");
          await b.locator(".apx-editar button[type=submit]").first().tap();
          await a.locator(".apx-anuncio", { hasText: "31 de maio" }).waitFor({ timeout: 6_000 });
        }
        await b.evaluate(() => window.scrollTo(0, 0));
        await foto(b, "p1-agora");
        await a.waitForTimeout(1_700);
        await a.evaluate(() => window.scrollTo(0, 0));
        await foto(a, "p2-faixa", false);
        if (await tem("Ficou pronto")) {
          await toque("Ficou pronto");
          await b.locator(".apx-folha .apx-arquivo input").nth(0).setInputFiles(await fazerFoto(b, { l: 1200, a: 1600, cor: "#c26a3c", texto: "PRONTO" }));
          await usar(b);
          await a.locator(".apx-aviso").waitFor({ timeout: 8_000 });
          await foto(a, "p3-ficou-pronto", false);
          await a.waitForTimeout(400);
          await a.locator(".apx-aviso").tap();
          await a.locator(".msg-tela").waitFor();
          await a.waitForTimeout(900);
          await foto(a, "p4-na-conversa", false);
          await a.locator(".msg-topo button").first().tap();
          await a.locator(".msg-tela").waitFor({ state: "detached" });
        }

        // 4. Na folha do cliente: o novo em primeiro, o marcado sem escolha.
        await tocarNoSite(a, ".apx-folha, .msg-tela");
        if (await a.locator(".apx-folha").count()) {
          // O botão ao lado de um serviço chega com ele escolhido, e a lista recolhida.
          const escolhido = a.locator(".apx-folha .apx-item[data-escolhido]:enabled");
          if (await escolhido.count()) await escolhido.first().tap();
          await foto(a, "f1-folha", false);
          const lista = (await a.locator(".apx-folha").innerText()).toLowerCase();
          const naLista = lista.indexOf(NOVO.toLowerCase());
          if (!semPreco) exigir(naLista >= 0, `${nome}: o novo está na folha do cliente`);
          const pos = lista.indexOf(nomeDaCasa.toLowerCase());
          if (naLista >= 0 && pos >= 0) exigir(naLista < pos, `${nome}: e em primeiro`);
        }

        // 5. O que mudou, o resumo e o desfazer.
        const mudancas = b.locator(".apx-mudancas li");
        exigir((await mudancas.count()) >= 2, `${nome}: ${await mudancas.count()} mudanças na lista`);
        await b.locator(".apx-mudancas").evaluate((e) => e.scrollIntoView({ block: "center" }));
        await foto(b, "z1-mudou");
        const quantas = await mudancas.count();
        await mudancas.last().locator("button").tap();
        await b.waitForFunction((q) => document.querySelectorAll(".apx-mudancas li").length === q - 1, quantas);
        exigir(true, `${nome}: "Voltar" desfaz uma só`);
        await b.locator(".apx-miolo > .apx-pilha > .apx-botao[data-leve]").last().tap();
        while (await a.locator(".apx-x, .msg-topo button").count()) {
          await a.locator(".apx-x, .msg-topo button").first().tap();
          await a.waitForTimeout(400);
        }
        await a.waitForFunction(() => !document.querySelector(".apx-anuncio,[data-ap-vendido],[data-ap-selo],[data-ap-antes]"), undefined, { timeout: 8_000 });
        await percorrer(a);
        const voltou = async () => (await retrato(a)) === original;
        for (let i = 0; i < 20 && !(await voltou()); i += 1) await a.waitForTimeout(250);
        if (!(await voltou())) {
          const [x, y] = [JSON.parse(original), JSON.parse(await retrato(a))];
          const dif = [0, 1].map((k) => `${x[k].filter((z) => !y[k].includes(z)).slice(0, 3)} => ${y[k].filter((z) => !x[k].includes(z)).slice(0, 3)}`);
          exigir(false, `${nome}: "Desfazer tudo" devolve o original (${dif.join(" ## ")})`);
        } else exigir(true, `${nome}: "Desfazer tudo" devolve o original`);
        await b.locator(".apx-abas button", { hasText: "Ajustes" }).tap();
        await b.locator(".apx button", { hasText: "Ver o que aconteceu" }).last().tap();
        await b.locator(".apx-do-dono").waitFor();
        await foto(b, "z2-resumo");
        console.log(`       ${nome}: ${await b.locator(".apx-do-dono").innerText()}`);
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
      const pesada = await fazerFoto(b, { l: 4800, a: 3600, texto: "12 MB", ruido: true });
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
      await page.locator(".apx-novo-item").tap();
      const form = page.locator(".apx-form-novo");
      await form.locator(".apx-arquivo input").nth(1).setInputFiles(await fazerFoto(page, { l: 1500, a: 1100, texto: "NOVO UM" }));
      await form.locator(".apx-enquadrar .apx-botao").first().tap();
      await form.locator(".apx-escolhida img").waitFor();
      await form.locator(".apx-campo").nth(0).fill(NOVO);
      await form.locator(".apx-campo").nth(1).fill("65");
      await form.locator("button[type=submit]").tap();
      const noSite = () =>
        page.waitForFunction(
          (texto) => [...document.querySelectorAll('[data-demo-slot="servicos.0.nome"]')].some((e) => e.textContent.includes(texto)),
          NOVO,
          { timeout: 8_000 },
        );
      await noSite();
      await page.reload({ waitUntil: "load" });
      await trocada(page, slot);
      exigir(true, "um celular só: recarregar mantém a foto");
      await noSite();
      exigir(subiu.length === 0, "um celular só: o item novo entra, com foto, e fica ao recarregar");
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

  return { abaSite, fotos, fotosDificeis, gestor, cara, caraUm };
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

/** O espaço em que entra a foto do item novo; sem ele, o formulário não pede foto. */
const SLOT_DO_NOVO = {
  ...PRIMEIRO_SLOT,
  "advocacia-acervo": undefined,
};
